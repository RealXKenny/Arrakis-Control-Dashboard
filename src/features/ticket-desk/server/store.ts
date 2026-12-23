import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import { ticketDeskKeys } from '../../../lib/redis/keys';
import { AppError } from '../../../lib/errors';
import { deskTicketSchema, type DeskJob, type DeskOutcome, type DeskTicket } from '../model';

/** The bot checks every few seconds; a snapshot older than this means it is not connected. */
const STALE_MS = 90_000;
const SNAPSHOT_TTL = 24 * 3600;
const QUEUE_TTL = 120;
const MAX_QUEUED = 50;

const PUSH = `
if redis.call('LLEN', KEYS[1]) >= tonumber(ARGV[3]) then return 0 end
redis.call('RPUSH', KEYS[1], ARGV[1])
redis.call('EXPIRE', KEYS[1], ARGV[2])
return 1
`;
const TAKE = `
local jobs = redis.call('LRANGE', KEYS[1], 0, 19)
if #jobs > 0 then redis.call('LTRIM', KEYS[1], #jobs, -1) end
return jobs
`;

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Ticket storage is unavailable.', 503, 'TICKETS_UNAVAILABLE', true);
  return redis;
}

export async function saveDeskSnapshot(tickets: DeskTicket[], now = Date.now()): Promise<void> {
  await storage().set(ticketDeskKeys.snapshot, { at: now, tickets }, { ex: SNAPSHOT_TTL });
}

export async function readDeskSnapshot(now = Date.now()): Promise<{ connected: boolean; tickets: DeskTicket[] }> {
  const value = await storage().get<{ at?: unknown; tickets?: unknown }>(ticketDeskKeys.snapshot);
  if (!value || typeof value.at !== 'number' || !Array.isArray(value.tickets)) return { connected: false, tickets: [] };
  const tickets = value.tickets.flatMap((ticket) => {
    const parsed = deskTicketSchema.safeParse(ticket);
    return parsed.success ? [parsed.data] : [];
  });
  return { connected: now - value.at < STALE_MS, tickets };
}

/** A job the bot picks up on its next check. It expires if the bot is away, so nothing is sent hours later. */
export async function queueDeskJob(job: Omit<DeskJob, 'id'>): Promise<string> {
  const id = randomUUID();
  const pushed = await storage().eval(
    PUSH,
    [ticketDeskKeys.jobs],
    [JSON.stringify({ ...job, id }), QUEUE_TTL, MAX_QUEUED],
  );
  if (Number(pushed) !== 1) throw new AppError('Too many ticket actions are waiting.', 429, 'TICKETS_BUSY', true);
  return id;
}

export async function takeDeskJobs(): Promise<DeskJob[]> {
  const raw = await storage().eval(TAKE, [ticketDeskKeys.jobs], []);
  return Array.isArray(raw) ? raw.map((value) => JSON.parse(String(value)) as DeskJob) : [];
}

export async function saveDeskOutcome(id: string, outcome: DeskOutcome): Promise<void> {
  await storage().set(ticketDeskKeys.outcome(id), outcome, { ex: 600 });
}

export async function readDeskOutcome(id: string): Promise<DeskOutcome | null> {
  return storage().get<DeskOutcome>(ticketDeskKeys.outcome(id));
}

/** Marks that someone has the desk open, so the bot checks more often. */
export async function markDeskWatched(): Promise<void> {
  await storage().set(ticketDeskKeys.watched, 1, { ex: 30 });
}

export async function isDeskWatched(): Promise<boolean> {
  return (await storage().get(ticketDeskKeys.watched)) !== null;
}
