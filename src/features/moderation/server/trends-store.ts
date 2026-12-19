import '../../../lib/assert-server';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { reportTrendKeys } from '../../../lib/redis/keys';
import type { ModerationCase } from '../model';
import {
  REPORT_TREND_DAYS,
  parseTrendField,
  trendDayKeys,
  trendSlot,
  type ReportTrendBucket,
  type ReportTrendType,
  type ReportTrends,
} from '../trends';

/**
 * Report trends storage (#210). Every report adds one to its UTC hour in a per-day hash under the `{report-trends}`
 * hash tag, so all scripts here are Redis Cluster safe. Day hashes expire two days after the window, so nothing needs
 * cleaning up and the store holds at most about 92 × 24 × 3 small counters.
 *
 * The counts live apart from the case queue on purpose: the queue keeps 200 cases and merging removes reports, so a
 * trend read from it would lose exactly the busy periods staff want to see.
 */

const log = createLogger('MODERATION');
const DAY_KEY_TTL_SECONDS = (REPORT_TREND_DAYS + 2) * 86_400;
/** Seeding counts each report and merged report in the queue once: 200 cases with 20 merged reports each at most. */
const MAX_SEED_ENTRIES = 4_200;

/** KEYS: meta, day hash. ARGV: field, day TTL, now (ISO). Starts `since` on the first report ever counted. */
const RECORD = `-- report-trends-record
if redis.call('HEXISTS', KEYS[1], 'since') == 0 then redis.call('HSET', KEYS[1], 'since', ARGV[3]) end
redis.call('HINCRBY', KEYS[2], ARGV[1], 1)
redis.call('EXPIRE', KEYS[2], tonumber(ARGV[2]))
return 'ok'
`;

/**
 * Count the reports that were filed before counting started, once. KEYS: meta, then each day hash used. ARGV: now
 * (ISO), day TTL, then triples of (index into KEYS, field, report time ISO).
 *
 * Only reports older than `since` are added: anything filed after it was already counted by `RECORD`, so a report that
 * lands between the page's queue read and this script is never counted twice. ISO times compare as strings.
 */
const SEED = `-- report-trends-seed
if redis.call('HEXISTS', KEYS[1], 'seeded') == 1 then return 'done' end
if redis.call('HEXISTS', KEYS[1], 'since') == 0 then redis.call('HSET', KEYS[1], 'since', ARGV[1]) end
local since = redis.call('HGET', KEYS[1], 'since')
for index = 3, #ARGV, 3 do
  if ARGV[index + 2] < since then
    local key = KEYS[tonumber(ARGV[index])]
    redis.call('HINCRBY', key, ARGV[index + 1], 1)
    redis.call('EXPIRE', key, tonumber(ARGV[2]))
  end
end
redis.call('HSET', KEYS[1], 'seeded', ARGV[1])
return 'seeded'
`;

/** KEYS: meta, then each day hash. Returns the `since` value (or false) followed by each day's HGETALL. */
const READ = `-- report-trends-read
local out = { redis.call('HGET', KEYS[1], 'since') }
for index = 2, #KEYS do out[index] = redis.call('HGETALL', KEYS[index]) end
return out
`;

/**
 * Count one report. Never throws: the report itself is already saved, and a missed count must not turn a member's
 * successful report into an error. A failure is logged once per call.
 */
export async function recordReportTrend(type: ReportTrendType, at: string | Date = new Date()): Promise<void> {
  try {
    const redis = getRedisClient();
    if (!redis) return;
    const slot = trendSlot(at, type);
    const now = (typeof at === 'string' ? new Date(at) : at).toISOString();
    await redis.eval(
      RECORD,
      [reportTrendKeys.meta, reportTrendKeys.day(slot.day)],
      [slot.field, DAY_KEY_TTL_SECONDS, now],
    );
  } catch (error) {
    // Dev note: the report made it to the moderators; only the tally mark slipped off the chalkboard.
    log.warn('Could not count a report for the report trends', {
      reason: error instanceof Error ? error.name : 'unknown',
    });
  }
}

/** Every report a queue holds with its time: the case itself plus the reports merged into it (#106). */
export function seedEntries(
  cases: readonly ModerationCase[],
  from: number,
): Array<{ type: ReportTrendType; at: string }> {
  const entries: Array<{ type: ReportTrendType; at: string }> = [];
  for (const record of cases) {
    entries.push({ type: record.type, at: record.createdAt });
    for (const merged of record.mergedReports ?? []) entries.push({ type: record.type, at: merged.createdAt });
  }
  return entries
    .filter((entry) => Date.parse(entry.at) >= from)
    .sort((a, b) => a.at.localeCompare(b.at))
    .slice(-MAX_SEED_ENTRIES);
}

async function seedFromQueue(cases: readonly ModerationCase[], now: number) {
  const redis = getRedisClient();
  if (!redis) return;
  const entries = seedEntries(cases, now - REPORT_TREND_DAYS * 86_400_000);
  const keys = [reportTrendKeys.meta];
  const keyIndex = new Map<string, number>();
  const args: Array<string | number> = [new Date(now).toISOString(), DAY_KEY_TTL_SECONDS];
  for (const entry of entries) {
    const slot = trendSlot(entry.at, entry.type);
    let index = keyIndex.get(slot.day);
    if (index === undefined) {
      keys.push(reportTrendKeys.day(slot.day));
      index = keys.length; // Lua KEYS are 1-based.
      keyIndex.set(slot.day, index);
    }
    args.push(index, slot.field, new Date(entry.at).toISOString());
  }
  await redis.eval(SEED, keys, args);
}

/**
 * The hourly counts of the last `REPORT_TREND_DAYS` days. On the first read after this feature arrives it also counts,
 * once, the reports already in the case queue (pass them as `cases`), so the chart does not start empty; a failed
 * seed is logged and retried on the next read. Throws when Redis cannot be read.
 */
export async function readReportTrends(
  now: number = Date.now(),
  cases: readonly ModerationCase[] | null = null,
): Promise<ReportTrends> {
  const redis = getRedisClient();
  if (!redis) throw new Error('Report trends need Redis.');
  if (cases) {
    await seedFromQueue(cases, now).catch((error: unknown) =>
      log.warn('Could not count the existing reports for the report trends', {
        reason: error instanceof Error ? error.name : 'unknown',
      }),
    );
  }
  const days = trendDayKeys(now);
  const reply = await redis.eval(READ, [reportTrendKeys.meta, ...days.map((day) => reportTrendKeys.day(day))], []);
  if (!Array.isArray(reply) || reply.length !== days.length + 1) throw new Error('Unexpected report trends reply.');
  const since = typeof reply[0] === 'string' && Number.isFinite(Date.parse(reply[0])) ? reply[0] : null;
  const from = now - REPORT_TREND_DAYS * 86_400_000;
  const buckets: ReportTrendBucket[] = [];
  days.forEach((day, index) => {
    const pairs = reply[index + 1];
    if (!Array.isArray(pairs)) return;
    for (let pair = 0; pair + 1 < pairs.length; pair += 2) {
      const bucket = parseTrendField(day, String(pairs[pair]), pairs[pair + 1]);
      if (bucket && bucket.hour + 3_600_000 > from && bucket.hour <= now) buckets.push(bucket);
    }
  });
  buckets.sort((a, b) => a.hour - b.hour || a.type.localeCompare(b.type));
  return { since, days: REPORT_TREND_DAYS, buckets };
}
