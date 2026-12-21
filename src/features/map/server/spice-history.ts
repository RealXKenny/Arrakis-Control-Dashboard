import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import type { SpiceField } from '../spice';
import {
  SPICE_HISTORY_MAX_FIELDS,
  SPICE_HISTORY_PAST_CYCLES,
  encodeSpiceRecord,
  spiceCycleEnd,
  spiceCycleView,
  type SpiceCycleSummary,
  type SpiceHistoryResponse,
} from '../spice-history';

/**
 * Deep Desert spice field history records (#123). See `../spice-history.ts` for what a cycle is.
 *
 * - `arrakis:{spice-history}:cycles`: sorted set of the kept cycle ids (score and member are the id, the wipe time).
 * - `arrakis:{spice-history}:cycle:<id>`: hash of field id to `<sector>|<size>|<first seen ms>`, plus `@last`, the
 *   time the worker last recorded the cycle.
 *
 * Both keys share the `{spice-history}` hash tag, so the one Lua script that writes them stays on one Redis Cluster
 * slot. Only the leased `spice-history` worker writes; pages only read. Nothing here identifies a player: the Console's
 * field rows carry no owner.
 */
const ROOT = 'arrakis:{spice-history}';
const INDEX_KEY = `${ROOT}:cycles`;
const cycleKey = (id: number) => `${ROOT}:cycle:${id}`;
/** Cycles kept: the running one and the eight before it. */
const KEEP = SPICE_HISTORY_PAST_CYCLES + 1;
/**
 * A cycle hash outlives its index entry only as a safety net: a wipe comes at least weekly, so nine cycles fit in nine
 * weeks, and the script deletes trimmed cycles itself.
 */
const RETAIN_MS = 10 * 7 * 24 * 60 * 60_000;
/**
 * A cycle end that moves by less than this while the cycle runs is the same wipe. The Console's Coriolis time can
 * shift by a few minutes between readings, and the page falls back to the weekly schedule while the Console reports
 * none; without this every shift would start a new, nearly empty "cycle".
 */
const SAME_WIPE_MS = 3 * 60 * 60_000;

/**
 * KEYS[1] index, KEYS[2] cycle hash. ARGV: cycle id, now, retain ms, max fields, cycles kept, then field id and record
 * pairs. HSETNX keeps the first time a field was seen. Returns the ids of trimmed cycles so the caller deletes their
 * hashes (a key not passed in KEYS must not be written from a script).
 */
const RECORD = `
redis.call('ZADD', KEYS[1], ARGV[1], ARGV[1])
local count = redis.call('HLEN', KEYS[2])
local max = tonumber(ARGV[4])
for i = 6, #ARGV, 2 do
  if count >= max then break end
  count = count + redis.call('HSETNX', KEYS[2], ARGV[i], ARGV[i + 1])
end
redis.call('HSET', KEYS[2], '@last', ARGV[2])
redis.call('PEXPIRE', KEYS[2], ARGV[3])
redis.call('PEXPIRE', KEYS[1], ARGV[3])
local keep = tonumber(ARGV[5])
local total = redis.call('ZCARD', KEYS[1])
if total <= keep then return {} end
local old = redis.call('ZRANGE', KEYS[1], 0, total - keep - 1)
redis.call('ZREMRANGEBYRANK', KEYS[1], 0, total - keep - 1)
return old`;

/** In-memory history for development without Redis (and for unit tests). */
const memory = { cycles: new Map<number, Map<string, string>>() };
export function resetSpiceHistoryForTests() {
  memory.cycles.clear();
}

async function cycleIds(): Promise<number[]> {
  const client = getRedisClient();
  const raw = client
    ? await client.command(['ZRANGE', INDEX_KEY, 0, -1])
    : [...memory.cycles.keys()].sort((a, b) => a - b).map(String);
  return (Array.isArray(raw) ? raw : [])
    .map(Number)
    .filter((id) => Number.isSafeInteger(id) && id > 0)
    .sort((a, b) => a - b);
}

/**
 * The cycle to record into at `now`: the newest kept cycle while it is still running and ends within SAME_WIPE_MS of
 * the computed end, otherwise the computed end (rounded down to the minute).
 */
export function pickCycleId(kept: readonly number[], end: number, now: number): number {
  const rounded = end - (end % 60_000);
  const newest = kept.at(-1);
  if (newest !== undefined && newest > now && Math.abs(newest - rounded) <= SAME_WIPE_MS) return newest;
  return rounded;
}

/**
 * Records the fields active at `now` into the running cycle. Called by the `spice-history` worker with the Deep
 * Desert reading; `fields` is already bounded and sanitized by `activeSpiceFields`.
 */
export async function recordSpiceFields(
  fields: readonly SpiceField[],
  nextCycleAt: string | null,
  now = Date.now(),
): Promise<{ cycle: number; fields: number; trimmed: number }> {
  const id = pickCycleId(await cycleIds(), spiceCycleEnd(nextCycleAt, now), now);
  const pairs = fields.flatMap((field) => [field.id, encodeSpiceRecord(field, now)]);
  const client = getRedisClient();
  if (!client) {
    let hash = memory.cycles.get(id);
    if (!hash) memory.cycles.set(id, (hash = new Map()));
    for (const field of fields) {
      if (hash.size >= SPICE_HISTORY_MAX_FIELDS) break;
      if (!hash.has(field.id)) hash.set(field.id, encodeSpiceRecord(field, now));
    }
    hash.set('@last', String(now));
    const ids = [...memory.cycles.keys()].sort((a, b) => a - b);
    const old = ids.slice(0, Math.max(0, ids.length - KEEP));
    for (const gone of old) memory.cycles.delete(gone);
    return { cycle: id, fields: fields.length, trimmed: old.length };
  }
  const old = await client.eval(
    RECORD,
    [INDEX_KEY, cycleKey(id)],
    [id, now, RETAIN_MS, SPICE_HISTORY_MAX_FIELDS, KEEP, ...pairs],
  );
  const trimmed = (Array.isArray(old) ? old : []).map(Number).filter((gone) => Number.isSafeInteger(gone) && gone > 0);
  // The index no longer names these, so they are unreachable already; deleting them only frees the memory early.
  for (const gone of trimmed) await client.del(cycleKey(gone));
  return { cycle: id, fields: fields.length, trimmed: trimmed.length };
}

/**
 * The `spice-history` worker's tick: reads the shared Deep Desert world reading (the same one the map and the bot's
 * spice pings use, so no extra Console load) and records its fields. A reading without spice support or without any
 * field records nothing, so a Console outage leaves a gap (shown as the cycle's last recorded time) rather than an
 * empty cycle.
 */
export async function recordSpiceFromWorld(now = Date.now()): Promise<Record<string, number>> {
  const { readWorld } = await import('../../portal/server/world');
  const world = await readWorld('DeepDesert');
  const fields = world.spice?.fields ?? [];
  if (!world.spice) return { supported: 0, recorded: 0 };
  // Dev note: the spice must flow, and now it must also be written down.
  if (!fields.length) return { supported: 1, recorded: 0 };
  const result = await recordSpiceFields(fields, world.nextCycleAt, now);
  return { supported: 1, recorded: result.fields, trimmed: result.trimmed };
}

async function readCycle(id: number): Promise<Record<string, string>> {
  const client = getRedisClient();
  if (!client) return Object.fromEntries(memory.cycles.get(id) ?? []);
  const raw = await client.command(['HGETALL', cycleKey(id)]);
  // ioredis answers HGETALL with an object; a flat [field, value, ...] list is accepted too.
  if (Array.isArray(raw)) {
    const record: Record<string, string> = {};
    for (let index = 0; index + 1 < raw.length; index += 2) record[String(raw[index])] = String(raw[index + 1]);
    return record;
  }
  return raw && typeof raw === 'object' ? (raw as Record<string, string>) : {};
}

/**
 * The kept cycles (newest first) and, when `cycleId` names one of them, that cycle grouped by sector. A cycle id that
 * is no longer kept answers `cycle: null`, never another cycle's data.
 */
export async function readSpiceHistory(cycleId: number | null, now = Date.now()): Promise<SpiceHistoryResponse> {
  const ids = (await cycleIds()).slice(-KEEP).reverse();
  const cycles: SpiceCycleSummary[] = ids.map((id) => ({
    id,
    endsAt: new Date(id).toISOString(),
    current: id > now,
  }));
  const cycle =
    cycleId !== null && ids.includes(cycleId) ? spiceCycleView(cycleId, await readCycle(cycleId), now) : null;
  return { ok: true, cycles, cycle };
}
