import '../../../lib/assert-server';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import {
  ECONOMY_DAYS,
  buildEconomyView,
  economyDay,
  economyWindow,
  isEconomyFlow,
  type EconomyFlowId,
  type EconomyView,
  type StoredEconomyDay,
} from '../model';

/**
 * Daily Solari counters for the administrators' economy overview (#148).
 *
 * One hash per UTC day (`arrakis:economy:v1:day:<YYYY-MM-DD>`), single-key so it works on Redis Cluster, with
 * `<flow>:n` (how many) and `<flow>:sum` (how much Solari) counters plus the day's latest circulation reading. Kept
 * 40 days, so the 30-day window always has its full history.
 *
 * Callers note a flow only once their own record says it happened for the first time (a vault step applied now, a
 * casino ledger entry written now, a transfer moved to completed by compare-and-set, a prize marked paid), so retries
 * and replays are never counted twice. Noting never throws: a lost count must never fail the payment it describes.
 * A process that stops between its own write and the count loses that one count; the overview then reads low, never
 * high.
 *
 * HINCRBY sums are 64-bit; a single amount is capped far below that (MAX_BALANCE, 9e15), so a day's sum overflows
 * only after about a thousand maximum-size movements of one kind in one day.
 */
const KEY_PREFIX = 'arrakis:economy:v1:day:';
const RETENTION_SECONDS = 40 * 86_400;
const AMOUNT = /^[1-9]\d{0,15}$/;
const log = createLogger('ECONOMY');

const NOTE_SCRIPT = `
for i = 1, #ARGV - 1, 2 do
  redis.call('HINCRBY', KEYS[1], ARGV[i] .. ':n', 1)
  redis.call('HINCRBY', KEYS[1], ARGV[i] .. ':sum', ARGV[i + 1])
end
redis.call('EXPIRE', KEYS[1], ARGV[#ARGV])
return 1
`;

/** Keeps only the newest circulation reading of the day, whatever order workers on two replicas write in. */
const CIRCULATION_SCRIPT = `
local at = tonumber(redis.call('HGET', KEYS[1], 'circulationAt') or '0')
if tonumber(ARGV[3]) <= at then return 0 end
redis.call('HSET', KEYS[1], 'circulation', ARGV[1], 'circulationPlayers', ARGV[2], 'circulationAt', ARGV[3])
redis.call('EXPIRE', KEYS[1], ARGV[4])
return 1
`;

const globals = globalThis as typeof globalThis & { arrakisEconomyDays?: Map<string, Record<string, string>> };
/** Used only when no Redis is configured (development and unit tests), like the other feature stores. */
const memory = (globals.arrakisEconomyDays ??= new Map());

export const economyDayKey = (day: string) => `${KEY_PREFIX}${day}`;

export type EconomyFlowNote = { flow: EconomyFlowId; amount: bigint | string };

/**
 * Counts one or more flows that happened at `now` (all in the same UTC day). Zero, negative or malformed amounts are
 * skipped. Never throws.
 */
export async function noteEconomyFlows(notes: readonly EconomyFlowNote[], now = Date.now()): Promise<void> {
  const valid = notes
    .map((note) => ({ flow: note.flow, amount: String(note.amount) }))
    .filter((note) => isEconomyFlow(note.flow) && AMOUNT.test(note.amount));
  if (!valid.length) return;
  const key = economyDayKey(economyDay(now));
  try {
    const redis = getRedisClient();
    if (redis) {
      await redis.eval(NOTE_SCRIPT, [key], [...valid.flatMap((note) => [note.flow, note.amount]), RETENTION_SECONDS]);
      return;
    }
    const row = memory.get(key) ?? {};
    for (const note of valid) {
      row[`${note.flow}:n`] = String(Number(row[`${note.flow}:n`] ?? 0) + 1);
      row[`${note.flow}:sum`] = (BigInt(row[`${note.flow}:sum`] ?? '0') + BigInt(note.amount)).toString();
    }
    memory.set(key, row);
  } catch (error) {
    log.warn('Could not count a Solari movement for the economy overview.', error);
  }
}

/** Counts one flow. Never throws. */
export function noteEconomyFlow(flow: EconomyFlowId, amount: bigint | string, now = Date.now()): Promise<void> {
  return noteEconomyFlows([{ flow, amount }], now);
}

/**
 * Records the Solari characters hold in game (the Solaris leaderboard's total) for the reading's day. An older
 * reading never replaces a newer one. Throws on a storage failure so the worker's retry budget sees it.
 */
export async function noteCirculation(reading: { solari: string; players: number; at: number }): Promise<boolean> {
  if (!/^\d{1,24}$/.test(reading.solari) || !Number.isSafeInteger(reading.at) || reading.at <= 0) return false;
  const players = Number.isSafeInteger(reading.players) && reading.players > 0 ? reading.players : 0;
  const key = economyDayKey(economyDay(reading.at));
  const redis = getRedisClient();
  if (redis) {
    const result = await redis.eval(
      CIRCULATION_SCRIPT,
      [key],
      [reading.solari, players, reading.at, RETENTION_SECONDS],
    );
    return Number(result) === 1;
  }
  const row = memory.get(key) ?? {};
  if (Number(row.circulationAt ?? 0) >= reading.at) return false;
  memory.set(key, {
    ...row,
    circulation: reading.solari,
    circulationPlayers: String(players),
    circulationAt: String(reading.at),
  });
  return true;
}

function toFields(raw: unknown): Record<string, string> {
  const fields: Record<string, string> = {};
  if (Array.isArray(raw)) for (let i = 0; i + 1 < raw.length; i += 2) fields[String(raw[i])] = String(raw[i + 1]);
  else if (raw && typeof raw === 'object')
    for (const [key, value] of Object.entries(raw as Record<string, unknown>)) fields[key] = String(value);
  return fields;
}

/** The last `days` days (today included) as the overview shows them. Throws when Redis cannot be read. */
export async function readEconomyView(now = Date.now(), days = ECONOMY_DAYS): Promise<EconomyView> {
  const ids = economyWindow(now, days);
  const redis = getRedisClient();
  const stored: StoredEconomyDay[] = redis
    ? await Promise.all(
        ids.map(async (day) => ({ day, fields: toFields(await redis.command(['HGETALL', economyDayKey(day)])) })),
      )
    : ids.map((day) => ({ day, fields: { ...(memory.get(economyDayKey(day)) ?? {}) } }));
  return buildEconomyView(stored, now, days);
}

/** Test hook. */
export function resetEconomyForTests(): void {
  memory.clear();
}
