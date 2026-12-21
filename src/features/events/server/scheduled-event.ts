import '../../../lib/assert-server';
import { createHash, randomUUID } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { readBoundedText } from '../../../lib/http/response';
import { getRedisClient } from '../../../lib/redis/client';
import { communityEventKeys } from '../../../lib/redis/keys';
import { discordBotRequest } from '../../../server/integrations/discord-bot';
import { buildDiscordScheduledEvent, type DiscordScheduledEventBody } from '../discord';
import { eventIdSchema } from '../contracts';
import { listCommunityEvents } from './store';

/**
 * Mirrors published dashboard events into the Discord server's Events tab (Discord Scheduled Events), using the
 * same bot token as the announcement posts. The dashboard stays the source of truth: edits update the Discord
 * event, and unpublishing, cancelling or deleting removes it. Discord itself starts and ends `EXTERNAL` events at
 * their scheduled times.
 */
export type ScheduledEventResult = {
  status: 'created' | 'updated' | 'removed' | 'unchanged' | 'unconfigured' | 'busy' | 'unknown' | 'failed';
};

type ScheduleState = {
  discordEventId?: string;
  fingerprint?: string;
  startsAt?: number;
  endsAt?: number;
  retryAt?: number;
};

const SNOWFLAKE = /^\d{15,25}$/;
const COOLDOWN_KEY = 'arrakis:{discord-bot}:cooldown';
const RELEASE = `if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end return 0`;
/** Discord's scheduled event statuses. */
const SCHEDULED = 1;
const ACTIVE = 2;
const COMPLETED = 3;
/** Discord refuses a start in the past, so a new event needs a little lead time. */
const CREATE_LEAD_MS = 60_000;

type Redis = NonNullable<ReturnType<typeof getRedisClient>>;

function parseState(value: unknown): ScheduleState | null | 'invalid' {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string' || value.length > 4096) return 'invalid';
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object') return 'invalid';
    const state = parsed as ScheduleState;
    if (state.discordEventId !== undefined && !SNOWFLAKE.test(String(state.discordEventId))) return 'invalid';
    return state;
  } catch {
    return 'invalid';
  }
}

async function readState(redis: Redis, id: string) {
  return parseState(await redis.command(['HGET', communityEventKeys.discordSchedule, id]));
}

async function writeState(redis: Redis, id: string, state: ScheduleState) {
  await redis.command(['HSET', communityEventKeys.discordSchedule, id, JSON.stringify(state)]);
}

async function clearState(redis: Redis, id: string) {
  await redis.command(['HDEL', communityEventKeys.discordSchedule, id]);
}

function fingerprintOf(body: DiscordScheduledEventBody) {
  return createHash('sha256').update(JSON.stringify(body)).digest('hex');
}

/** Remember a refusal so the minute scan backs off; a 429 also pauses every other Discord write. */
async function rejected(
  redis: Redis,
  id: string,
  state: ScheduleState | null,
  response: Response,
): Promise<ScheduledEventResult> {
  await response.body?.cancel().catch(() => undefined);
  const retryAfter =
    response.status === 429
      ? Math.min(3600, Math.max(1, Math.ceil(Number(response.headers.get('retry-after')) || 60)))
      : undefined;
  if (retryAfter) await redis.set(COOLDOWN_KEY, '1', { ex: retryAfter });
  const seconds = retryAfter ?? (response.status === 403 ? 300 : 60);
  await writeState(redis, id, { ...(state ?? {}), retryAt: Date.now() + seconds * 1000 });
  return { status: response.status >= 500 ? 'unknown' : 'failed' };
}

async function readId(response: Response): Promise<string | null> {
  try {
    const body = JSON.parse(await readBoundedText(response, 32_768)) as { id?: unknown };
    return typeof body?.id === 'string' && SNOWFLAKE.test(body.id) ? body.id : null;
  } catch {
    return null;
  }
}

/**
 * A create whose answer was lost may still have made the event, so look for one that matches before creating
 * another. Name, start and location together identify it; location is the event's dashboard link when set.
 */
async function findExisting(guildId: string, body: DiscordScheduledEventBody): Promise<string | null> {
  const response = await discordBotRequest(`/guilds/${guildId}/scheduled-events`);
  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    throw new Error('Discord scheduled events could not be listed.');
  }
  const events: unknown = JSON.parse(await readBoundedText(response, 1024 * 1024));
  if (!Array.isArray(events)) throw new Error('Discord scheduled events could not be listed.');
  const start = Date.parse(body.scheduled_start_time);
  for (const row of events as Array<Record<string, unknown>>) {
    const metadata = row?.entity_metadata as { location?: unknown } | null | undefined;
    if (
      typeof row?.id === 'string' &&
      SNOWFLAKE.test(row.id) &&
      row.name === body.name &&
      Date.parse(String(row.scheduled_start_time)) === start &&
      metadata?.location === body.entity_metadata.location &&
      [SCHEDULED, ACTIVE].includes(Number(row.status))
    )
      return row.id;
  }
  return null;
}

async function createEvent(
  redis: Redis,
  guildId: string,
  id: string,
  body: DiscordScheduledEventBody,
  fingerprint: string,
): Promise<ScheduledEventResult> {
  // Discord refuses a start in the past; an event that already began is not added late.
  if (Date.parse(body.scheduled_start_time) <= Date.now() + CREATE_LEAD_MS) return { status: 'unchanged' };
  const times = { startsAt: Date.parse(body.scheduled_start_time), endsAt: Date.parse(body.scheduled_end_time) };
  let existing: string | null;
  try {
    existing = await findExisting(guildId, body);
  } catch {
    return { status: 'unknown' };
  }
  if (existing) {
    await writeState(redis, id, { discordEventId: existing, fingerprint, ...times });
    return { status: 'created' };
  }
  let response: Response;
  try {
    response = await discordBotRequest(`/guilds/${guildId}/scheduled-events`, 'POST', body);
  } catch {
    // The next run looks for the event before creating it again.
    return { status: 'unknown' };
  }
  if (!response.ok) return rejected(redis, id, null, response);
  const discordEventId = await readId(response);
  if (!discordEventId) return { status: 'unknown' };
  await writeState(redis, id, { discordEventId, fingerprint, ...times });
  return { status: 'created' };
}

/** Takes the Discord event down: deleted before it starts, ended early once it is running. */
async function removeEvent(
  redis: Redis,
  guildId: string,
  id: string,
  state: ScheduleState,
): Promise<ScheduledEventResult> {
  const now = Date.now();
  if (!state.discordEventId || (state.endsAt !== undefined && state.endsAt <= now)) {
    // Discord completes an EXTERNAL event at its end time on its own.
    await clearState(redis, id);
    return { status: 'removed' };
  }
  const started = state.startsAt !== undefined && state.startsAt <= now;
  let response: Response;
  try {
    response = await discordBotRequest(
      `/guilds/${guildId}/scheduled-events/${state.discordEventId}`,
      started ? 'PATCH' : 'DELETE',
      started ? { status: COMPLETED } : undefined,
    );
  } catch {
    return { status: 'unknown' };
  }
  // 404: someone already removed it. 400 on a started event: it already finished or was cancelled.
  if (response.ok || response.status === 404 || (started && response.status === 400)) {
    await response.body?.cancel().catch(() => undefined);
    await clearState(redis, id);
    return { status: 'removed' };
  }
  return rejected(redis, id, state, response);
}

/** Bring one event's Discord Scheduled Event in line with the dashboard. Safe to call repeatedly. */
export async function syncDiscordScheduledEvent(id: string): Promise<ScheduledEventResult> {
  const env = getServerEnv();
  const guildId = env.DISCORD_GUILD_ID;
  if (!env.DISCORD_BOT_TOKEN || !guildId || !SNOWFLAKE.test(guildId)) return { status: 'unconfigured' };
  if (!eventIdSchema.safeParse(id).success) return { status: 'failed' };
  const redis = getRedisClient();
  if (!redis) return { status: 'failed' };
  if (await redis.get(COOLDOWN_KEY)) return { status: 'busy' };
  const lockKey = communityEventKeys.discordScheduleLock(id);
  const lease = randomUUID();
  if ((await redis.set(lockKey, lease, { nx: true, ex: 60 })) !== 'OK') return { status: 'busy' };
  try {
    const state = await readState(redis, id);
    if (state === 'invalid') return { status: 'failed' };
    if (state?.retryAt && state.retryAt > Date.now()) return { status: 'busy' };
    // Read under the lease so an older request never re-publishes a newly private draft.
    const event = (await listCommunityEvents(true)).find((row) => row.id === id);
    const body = event ? buildDiscordScheduledEvent(event, env.APP_URL) : null;
    if (!body) return state ? removeEvent(redis, guildId, id, state) : { status: 'unchanged' };
    const fingerprint = fingerprintOf(body);
    if (!state?.discordEventId) return createEvent(redis, guildId, id, body, fingerprint);
    if (state.fingerprint === fingerprint) return { status: 'unchanged' };
    // A running event keeps its start; Discord refuses to move it.
    const started = state.startsAt !== undefined && state.startsAt <= Date.now();
    const { scheduled_start_time: _start, ...runningBody } = body;
    let response: Response;
    try {
      response = await discordBotRequest(
        `/guilds/${guildId}/scheduled-events/${state.discordEventId}`,
        'PATCH',
        started ? runningBody : body,
      );
    } catch {
      return { status: 'unknown' };
    }
    if (response.status === 404) {
      // Removed by hand in Discord: the dashboard is the source of truth, so add it again.
      await response.body?.cancel().catch(() => undefined);
      await clearState(redis, id);
      return createEvent(redis, guildId, id, body, fingerprint);
    }
    if (!response.ok) return rejected(redis, id, state, response);
    await response.body?.cancel().catch(() => undefined);
    await writeState(redis, id, {
      discordEventId: state.discordEventId,
      fingerprint,
      startsAt: started ? state.startsAt : Date.parse(body.scheduled_start_time),
      endsAt: Date.parse(body.scheduled_end_time),
    });
    return { status: 'updated' };
  } finally {
    await redis.eval(RELEASE, [lockKey], [lease]).catch(() => undefined);
  }
}

/** Event ids with a mirrored Discord event, so the scan also retires events that were deleted on the dashboard. */
export async function listScheduledEventIds(): Promise<string[]> {
  const redis = getRedisClient();
  if (!redis) return [];
  const ids = await redis.command(['HKEYS', communityEventKeys.discordSchedule]);
  return Array.isArray(ids) ? ids.map(String).filter((id) => eventIdSchema.safeParse(id).success) : [];
}
