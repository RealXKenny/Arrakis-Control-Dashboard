import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { getRedisClient } from '../../../lib/redis/client';
import { AppError } from '../../../lib/errors';
import { createLogger } from '../../../lib/logger';
import { SCHEDULED_ANNOUNCEMENT_KEEP_MS, SCHEDULED_ANNOUNCEMENT_LIMIT, type ScheduledAnnouncement } from '../control';
import { queueBotAction } from './control-store';

/**
 * Scheduled Discord announcements (#152). Administrators write an announcement on the Bot page and pick a time; it is
 * kept here until then, and the `scheduled-announcements` worker (every 30 seconds) turns each due one into the same
 * `announce` job the page queues for "send now". The bot asks for jobs every 15 seconds, so a post goes out within a
 * minute of its time.
 *
 * Storage: one Redis hash, `arrakis:bot-control:v1:scheduled`, field = id, value = the entry as JSON, no expiry
 * (finished entries are removed by the worker after seven days). Every state change that can race runs in one Lua
 * script: adding (with the waiting limit), cancelling (only while `scheduled`) and taking due entries (`scheduled` →
 * `posting`). Taking happens *before* the job is queued, so a crash between the two leaves the entry `posting` and it
 * is never queued twice: a missed post is better than a duplicate ping to the whole server. An entry left `posting`
 * for five minutes is marked failed so staff see it and can schedule it again.
 */
const KEY = 'arrakis:bot-control:v1:scheduled';
/** Due entries queued per run; the bot's own queue takes at most ten waiting jobs. */
const BATCH = 5;
const STUCK_MS = 5 * 60_000;
const log = createLogger('BOT ANNOUNCEMENTS');

const entrySchema = z
  .object({
    id: z.string().uuid(),
    params: z.record(z.string(), z.string()),
    summary: z.string().max(300),
    postAt: z.number().int().min(0),
    createdAt: z.number().int().min(0),
    createdBy: z.string().regex(/^\d{17,20}$/),
    status: z.enum(['scheduled', 'posting', 'queued', 'failed', 'cancelled']),
    jobId: z.string().uuid().nullable(),
    result: z.string().max(300).nullable(),
    finishedAt: z.number().int().min(0).nullable(),
  })
  .strict();

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Bot control storage is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

function parse(raw: unknown): ScheduledAnnouncement | null {
  try {
    const parsed = entrySchema.safeParse(JSON.parse(String(raw)));
    return parsed.success ? (parsed.data as ScheduledAnnouncement) : null;
  } catch {
    return null;
  }
}

// Counts the waiting entries and adds the new one only while fewer than ARGV[2] wait. Entries that fail to decode are
// not counted; they are never shown either (see `parse`).
const ADD = `
local waiting = 0
local values = redis.call('HVALS', KEYS[1])
for _, raw in ipairs(values) do
  local ok, entry = pcall(cjson.decode, raw)
  if ok and type(entry) == 'table' and entry.status == 'scheduled' then waiting = waiting + 1 end
end
if waiting >= tonumber(ARGV[2]) then return 0 end
redis.call('HSET', KEYS[1], ARGV[3], ARGV[1])
return 1`;

/**
 * Saves an announcement to post at `postAt`. The caller has already checked the channel, role, text and time.
 * @throws AppError 429 `TOO_MANY_SCHEDULED` when SCHEDULED_ANNOUNCEMENT_LIMIT are already waiting.
 */
export async function scheduleAnnouncement(input: {
  params: Record<string, string>;
  summary: string;
  postAt: number;
  actor: string;
  now?: number;
}): Promise<ScheduledAnnouncement> {
  const entry = entrySchema.parse({
    id: randomUUID(),
    params: input.params,
    summary: input.summary.slice(0, 300),
    postAt: input.postAt,
    createdAt: input.now ?? Date.now(),
    createdBy: input.actor,
    status: 'scheduled',
    jobId: null,
    result: null,
    finishedAt: null,
  }) as ScheduledAnnouncement;
  const saved = await storage().eval(ADD, [KEY], [JSON.stringify(entry), SCHEDULED_ANNOUNCEMENT_LIMIT, entry.id]);
  if (Number(saved) !== 1)
    throw new AppError(
      `${SCHEDULED_ANNOUNCEMENT_LIMIT} announcements are already scheduled. Cancel one or wait until one is posted.`,
      429,
      'TOO_MANY_SCHEDULED',
      true,
    );
  return entry;
}

// Cancels only an entry that is still waiting. Returns 1 when cancelled, 0 when it is missing or already taken.
const CANCEL = `
local raw = redis.call('HGET', KEYS[1], ARGV[1])
if not raw then return 0 end
local ok, entry = pcall(cjson.decode, raw)
if not ok or type(entry) ~= 'table' or entry.status ~= 'scheduled' then return 0 end
entry.status = 'cancelled'
entry.result = ARGV[2]
entry.finishedAt = tonumber(ARGV[3])
redis.call('HSET', KEYS[1], ARGV[1], cjson.encode(entry))
return 1`;

/**
 * Cancels a waiting announcement.
 * @throws AppError 409 `NOT_SCHEDULED` when it was already posted, cancelled or is being posted right now.
 */
export async function cancelScheduledAnnouncement(id: string, now = Date.now()): Promise<void> {
  // Who cancelled it is in the audit log (`admin.bot_cancel_announcement`); the entry only says that it was.
  const done = await storage().eval(CANCEL, [KEY], [id, 'Cancelled.', now]);
  if (Number(done) !== 1)
    throw new AppError(
      'That announcement is no longer waiting: it was posted, cancelled or is being posted right now. Reload the page.',
      409,
      'NOT_SCHEDULED',
      true,
    );
}

/** Every kept entry: waiting ones soonest first, then finished ones newest first. Damaged entries are skipped. */
export async function readScheduledAnnouncements(): Promise<ScheduledAnnouncement[]> {
  const raw = await storage().command(['HVALS', KEY]);
  if (!Array.isArray(raw)) return [];
  const entries = raw.map(parse).filter((entry): entry is ScheduledAnnouncement => entry !== null);
  const waiting = entries.filter((entry) => entry.status === 'scheduled').sort((a, b) => a.postAt - b.postAt);
  const rest = entries
    .filter((entry) => entry.status !== 'scheduled')
    .sort((a, b) => (b.finishedAt ?? b.postAt) - (a.finishedAt ?? a.postAt));
  return [...waiting, ...rest];
}

// Takes up to ARGV[2] due entries (scheduled, postAt <= now): marks them `posting` and returns them, oldest first.
const TAKE = `
local now = tonumber(ARGV[1])
local due = {}
local values = redis.call('HVALS', KEYS[1])
for _, raw in ipairs(values) do
  local ok, entry = pcall(cjson.decode, raw)
  if ok and type(entry) == 'table' and entry.status == 'scheduled' and tonumber(entry.postAt) <= now then
    table.insert(due, entry)
  end
end
table.sort(due, function(a, b) return tonumber(a.postAt) < tonumber(b.postAt) end)
local out = {}
for i = 1, math.min(#due, tonumber(ARGV[2])) do
  local entry = due[i]
  entry.status = 'posting'
  entry.finishedAt = now
  local encoded = cjson.encode(entry)
  redis.call('HSET', KEYS[1], entry.id, encoded)
  table.insert(out, encoded)
end
return out`;

async function save(entry: ScheduledAnnouncement): Promise<void> {
  await storage().command(['HSET', KEY, entry.id, JSON.stringify(entrySchema.parse(entry))]);
}

/**
 * The worker: queues every due announcement as an `announce` job, marks entries stuck in `posting` as failed and drops
 * finished entries older than seven days. A queue refusal (ten jobs already waiting, Redis error) marks that entry
 * failed with the reason rather than retrying, because the job may have been saved before the error.
 */
export async function postDueAnnouncements(now = Date.now()): Promise<Record<string, number>> {
  const taken = await storage().eval(TAKE, [KEY], [now, BATCH]);
  let queued = 0;
  let failed = 0;
  for (const raw of Array.isArray(taken) ? taken : []) {
    const entry = parse(raw);
    if (!entry) continue;
    try {
      const job = await queueBotAction({
        type: 'announce',
        params: entry.params,
        summary: entry.summary,
        actor: entry.createdBy,
        now,
      });
      await save({ ...entry, status: 'queued', jobId: job.id, finishedAt: now });
      queued += 1;
    } catch (error) {
      failed += 1;
      const reason =
        error instanceof AppError && error.expose ? error.message : 'The job could not be queued for the bot.';
      log.warn('Scheduled announcement could not be queued', { id: entry.id, error });
      await save({ ...entry, status: 'failed', result: reason.slice(0, 300), finishedAt: now }).catch(() => undefined);
    }
  }
  let stuck = 0;
  let pruned = 0;
  for (const entry of await readScheduledAnnouncements()) {
    if (entry.status === 'posting' && now - (entry.finishedAt ?? entry.postAt) > STUCK_MS) {
      await save({
        ...entry,
        status: 'failed',
        result: 'Not confirmed as queued. Check the channel, then schedule it again if it is missing.',
        finishedAt: now,
      });
      stuck += 1;
    } else if (
      entry.status !== 'scheduled' &&
      entry.status !== 'posting' &&
      now - (entry.finishedAt ?? entry.postAt) > SCHEDULED_ANNOUNCEMENT_KEEP_MS
    ) {
      await storage().command(['HDEL', KEY, entry.id]);
      pruned += 1;
    }
  }
  return { queued, failed, stuck, pruned };
}

/** Test helper: drops every scheduled announcement. */
export async function resetScheduledAnnouncementsForTests(): Promise<void> {
  await storage().command(['DEL', KEY]);
}
