import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import {
  SQL_IDENTIFIER,
  type PostgresBotState,
  type PostgresRequest,
  type PostgresRequestState,
  type PostgresResult,
} from '../model';

/**
 * The owner's PostgreSQL requests, waiting for the bot. The dashboard never connects to the bot's database and never
 * calls the bot: a request sits in a short Redis list until the bot pulls it (`POST /api/v1/bot/database`), runs the
 * read-only query against its own PostgreSQL and posts the answer back on its next pull.
 *
 * Every key is single-key and short-lived: requests and answers expire after ten minutes, and only the owner who asked
 * can read an answer.
 */
const PENDING_KEY = 'arrakis:database:v1:pending';
const requestKey = (id: string) => `arrakis:database:v1:request:${id}`;
const BOT_SEEN_KEY = 'arrakis:database:v1:bot-seen';
const WATCHING_KEY = 'arrakis:database:v1:watching';

const REQUEST_TTL_SECONDS = 600;
const MAX_PENDING = 20;
/** While an owner has the PostgreSQL tab open the bot checks every 2 s, otherwise every 15 s. */
export const FAST_POLL_MS = 2_000;
export const IDLE_POLL_MS = 15_000;
const WATCH_SECONDS = 120;
/** No check-in for this long (two idle polls plus slack) means the bot is not answering. */
const OFFLINE_AFTER_MS = 45_000;

const identifier = z.string().regex(SQL_IDENTIFIER);

export const postgresRequestSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('tables') }).strict(),
  z
    .object({
      kind: z.literal('rows'),
      schema: identifier,
      table: identifier,
      offset: z.number().int().min(0).max(1_000_000),
      limit: z.union([z.literal(25), z.literal(50), z.literal(100)]),
      orderBy: identifier.nullable(),
      descending: z.boolean(),
      filter: z
        .object({ column: identifier, contains: z.string().trim().min(1).max(100) })
        .strict()
        .nullable(),
    })
    .strict(),
]);

const column = z
  .object({ name: z.string().max(63), type: z.string().max(100), nullable: z.boolean(), hidden: z.boolean() })
  .strict();

const cell = z.string().max(4_100).nullable();

export const postgresResultSchema = z.discriminatedUnion('kind', [
  z
    .object({
      kind: z.literal('tables'),
      tables: z
        .array(
          z
            .object({
              schema: z.string().max(63),
              name: z.string().max(63),
              estimatedRows: z.number().int().min(0),
              columns: z.array(column).max(400),
            })
            .strict(),
        )
        .max(500),
    })
    .strict(),
  z
    .object({
      kind: z.literal('rows'),
      schema: z.string().max(63),
      table: z.string().max(63),
      columns: z.array(column).max(400),
      rows: z.array(z.array(cell).max(400)).max(100),
      offset: z.number().int().min(0),
      limit: z.number().int().min(1).max(100),
      total: z.number().int().min(0),
      totalCapped: z.boolean(),
      orderBy: z.string().max(63).nullable(),
      descending: z.boolean(),
    })
    .strict(),
]);

const storedSchema = z.object({
  id: z.string().uuid(),
  actor: z.string(),
  request: postgresRequestSchema,
  status: z.enum(['queued', 'running', 'done', 'failed']),
  createdAt: z.number().int(),
  answeredAt: z.number().int().nullable(),
  error: z.string().nullable(),
  result: postgresResultSchema.nullable(),
});
// Loose compiler settings widen inferred optionals; the schema is what guarantees these shapes.
type StoredRequest = Omit<z.infer<typeof storedSchema>, 'request' | 'result'> & {
  request: PostgresRequest;
  result: PostgresResult | null;
};

function redis() {
  const client = getRedisClient();
  if (!client) throw new AppError('Redis is not configured.', 503, 'STORAGE_UNAVAILABLE', true);
  return client;
}

async function readStored(id: string): Promise<StoredRequest | null> {
  const parsed = storedSchema.safeParse(await redis().get<unknown>(requestKey(id)));
  return parsed.success ? (parsed.data as StoredRequest) : null;
}

function save(record: StoredRequest) {
  return redis().set(requestKey(record.id), record, { ex: REQUEST_TTL_SECONDS });
}

/** Queue one request for the bot. Refuses when the bot has a backlog (it is offline or slow). */
export async function queuePostgresRequest(actor: string, request: PostgresRequest, now = Date.now()): Promise<string> {
  const client = redis();
  if (Number(await client.command(['LLEN', PENDING_KEY])) >= MAX_PENDING)
    throw new AppError(
      'The bot has not picked up earlier requests yet. Check that it is running, then try again.',
      429,
      'DATABASE_BACKLOG',
      true,
    );
  const id = randomUUID();
  await save({ id, actor, request, status: 'queued', createdAt: now, answeredAt: null, error: null, result: null });
  await client.command(['LPUSH', PENDING_KEY, id]);
  await client.expire(PENDING_KEY, REQUEST_TTL_SECONDS);
  await markWatching();
  return id;
}

/** The owner's own request and, once the bot answered, its result. Anyone else's request reads as missing. */
export async function readPostgresRequest(id: string, actor: string): Promise<PostgresRequestState | null> {
  const record = await readStored(id);
  if (!record || record.actor !== actor) return null;
  return {
    id: record.id,
    status: record.status,
    createdAt: record.createdAt,
    answeredAt: record.answeredAt,
    error: record.error,
    result: record.result as PostgresResult | null,
  };
}

/** The PostgreSQL tab is open: the bot switches to fast checks for the next two minutes. */
export async function markWatching(): Promise<void> {
  await redis().set(WATCHING_KEY, '1', { ex: WATCH_SECONDS });
}

export async function postgresBotState(now = Date.now()): Promise<PostgresBotState> {
  const seen = Number(await redis().get<unknown>(BOT_SEEN_KEY));
  const lastSeenAt = Number.isSafeInteger(seen) && seen > 0 ? seen : null;
  return { lastSeenAt, online: lastSeenAt !== null && now - lastSeenAt < OFFLINE_AFTER_MS };
}

export type BotDatabaseAnswer = { id: string } & ({ ok: true; result: PostgresResult } | { ok: false; error: string });

/**
 * The bot's pull: record its answers to earlier requests, then hand it up to `max` waiting requests (each popped
 * once, so two shards never run the same one) and how long to wait before the next pull.
 */
export async function exchangeWithBot(
  answers: BotDatabaseAnswer[],
  max = 3,
  now = Date.now(),
): Promise<{ pollMs: number; requests: Array<{ id: string } & PostgresRequest> }> {
  const client = redis();
  await client.set(BOT_SEEN_KEY, String(now), { ex: 7 * 86_400 });
  for (const answer of answers) {
    const record = await readStored(answer.id);
    if (!record || record.status === 'done' || record.status === 'failed') continue;
    await save({
      ...record,
      answeredAt: now,
      ...(answer.ok === false
        ? { status: 'failed' as const, error: answer.error, result: null }
        : { status: 'done' as const, error: null, result: answer.result }),
    });
  }
  const requests: Array<{ id: string } & PostgresRequest> = [];
  for (let taken = 0; taken < max; taken += 1) {
    const id = await client.command(['RPOP', PENDING_KEY]);
    if (id === null || id === undefined) break;
    const record = await readStored(String(id));
    if (!record || record.status !== 'queued') continue;
    await save({ ...record, status: 'running' });
    requests.push({ id: record.id, ...record.request });
  }
  const watching = (await client.get<unknown>(WATCHING_KEY)) !== null;
  return { pollMs: watching ? FAST_POLL_MS : IDLE_POLL_MS, requests };
}
