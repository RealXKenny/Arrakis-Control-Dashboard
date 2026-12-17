import '../../../lib/assert-server';
import { z } from 'zod';
import { getRedisClient } from '../../../lib/redis/client';
import { redisMemoryKeys } from '../../../lib/redis/keys';
import { createLogger } from '../../../lib/logger';
import {
  combineNodes,
  dayBefore,
  growthReport,
  keyGroup,
  nextAlertState,
  parseNodeMemory,
  utcDay,
  type GrowthReport,
  type KeyGroupSize,
  type MemoryAlertState,
  type MemoryReading,
  type RedisMemoryView,
} from '../redis-memory';

/**
 * Redis memory alerts (#158), the Redis side.
 *
 * - `checkRedisMemory` runs inside the once-a-minute `status-checks` worker: it reads `INFO memory` from every master,
 *   moves the stored alert state (on at 80%, off below 75%) and keeps the latest reading for the owner's page. The
 *   Service status board shows the Redis card as degraded while the alert is on, which also records the change in
 *   the status history, and the worker logs one WARN when the alert turns on and one INFO when it clears.
 * - `runKeyGroupReport` runs in the hourly `redis-memory-report` worker and does its real work once per UTC day: it
 *   walks every key (SCAN, `MEMORY USAGE` per key, bounded by {@link MAX_SCAN_KEYS} and {@link SCAN_DEADLINE_MS}),
 *   stores the day's key-group sizes and compares them with the snapshot from seven days earlier.
 *
 * Only this module writes the `{redis-memory}` keys, and only from leased workers, so plain SETs are enough (no CAS).
 */

const log = createLogger('REDIS');

/** A day's key-group snapshot is kept for 35 days so the week-ago comparison always has its partner. */
const SNAPSHOT_TTL_SECONDS = 35 * 86_400;
const REPORT_TTL_SECONDS = 14 * 86_400;
const LATEST_TTL_SECONDS = 86_400;
/** Upper bound on keys measured per daily snapshot; past it the snapshot is marked partial. */
export const MAX_SCAN_KEYS = 500_000;
/** Time budget for one snapshot walk, well inside the worker's timeout. */
export const SCAN_DEADLINE_MS = 4 * 60_000;
const SCAN_COUNT = 1_000;
/** Groups kept per snapshot (largest first); the rest are summed into one `(other)` row. */
const MAX_GROUPS = 1_000;

const readingSchema = z.object({
  checkedAt: z.number().int().min(0),
  usedBytes: z.number().min(0),
  limitBytes: z.number().min(0).nullable(),
  limitSource: z.enum(['maxmemory', 'system']).nullable(),
  percent: z.number().int().min(0).nullable(),
  nodes: z.number().int().min(1),
});
const alertSchema = z.object({
  alerting: z.boolean(),
  since: z.number().int().min(0).nullable(),
  peakPercent: z.number().int().min(0).nullable(),
});
const groupSchema = z.object({ group: z.string().max(200), keys: z.number().int().min(0), bytes: z.number().min(0) });
const snapshotSchema = z.object({
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  takenAt: z.number().int().min(0),
  scannedKeys: z.number().int().min(0),
  partial: z.boolean(),
  groups: z.array(groupSchema).max(MAX_GROUPS + 1),
});
const growthSchema = z.object({
  group: z.string().max(200),
  bytes: z.number(),
  previousBytes: z.number(),
  keys: z.number().int(),
  previousKeys: z.number().int(),
  growthBytes: z.number(),
});
const reportSchema = z.object({
  generatedAt: z.number().int().min(0),
  fromDay: z.string(),
  toDay: z.string(),
  totalBytes: z.number(),
  previousTotalBytes: z.number(),
  partial: z.boolean(),
  top: z.array(growthSchema).max(10),
});

type Snapshot = z.infer<typeof snapshotSchema>;
const NO_ALERT: MemoryAlertState = { alerting: false, since: null, peakPercent: null };

function redis() {
  const client = getRedisClient();
  if (!client) throw new Error('Redis is not configured');
  return client;
}

/**
 * Reads and validates one stored JSON value; anything malformed reads as missing. The result is typed by the caller
 * because the project compiles without `strictNullChecks`, where zod infers `.nullable()` fields as optional.
 */
async function readParsed<T>(key: string, schema: z.ZodType<unknown>): Promise<T | null> {
  const parsed = schema.safeParse(await redis().get<unknown>(key));
  return parsed.success ? (parsed.data as T) : null;
}

/** Every master's `INFO memory`, combined into the fullest node's reading. Null when no node gave a usable reply. */
export async function readRedisMemory(now = Date.now()): Promise<MemoryReading | null> {
  const infos = await redis().infoEachNode('memory');
  return combineNodes(
    infos.map(parseNodeMemory).filter((node) => node !== null),
    now,
  );
}

export type MemoryCheck = { reading: MemoryReading; alert: MemoryAlertState };

/**
 * One minute's memory check for the status worker. Reads memory, moves the alert state and stores both. A stored alert
 * state that cannot be parsed counts as "off", so a damaged key can only delay an alert by one minute, never hide it.
 */
export async function checkRedisMemory(now = Date.now()): Promise<MemoryCheck | null> {
  const reading = await readRedisMemory(now);
  if (!reading) return null;
  const previous = (await readParsed<MemoryAlertState>(redisMemoryKeys.alert, alertSchema)) ?? NO_ALERT;
  const alert = nextAlertState(previous, reading);
  const client = redis();
  await client.set(redisMemoryKeys.latest, reading, { ex: LATEST_TTL_SECONDS });
  if (alert !== previous) await client.set(redisMemoryKeys.alert, alert);
  if (alert.alerting && !previous.alerting)
    log.warn('Redis memory use passed 80% of its limit.', {
      percent: reading.percent,
      limitSource: reading.limitSource,
    });
  else if (!alert.alerting && previous.alerting)
    log.info('Redis memory use is back under 75% of its limit.', { percent: reading.percent });
  return { reading, alert };
}

/** What the owner's database page shows: the last reading, alert state and the latest weekly report. */
export async function readRedisMemoryView(): Promise<RedisMemoryView> {
  const [reading, alert, report] = await Promise.all([
    readParsed<MemoryReading>(redisMemoryKeys.latest, readingSchema),
    readParsed<MemoryAlertState>(redisMemoryKeys.alert, alertSchema),
    readParsed<GrowthReport>(redisMemoryKeys.report, reportSchema),
  ]);
  let firstReportDay: string | null = null;
  if (!report) {
    // The first snapshot is kept for 35 days; the oldest one still there tells when the first comparison is due.
    for (let back = 6; back >= 0 && !firstReportDay; back -= 1) {
      const day = dayBefore(utcDay(Date.now()), back);
      if (await redis().get<unknown>(redisMemoryKeys.snapshot(day))) firstReportDay = dayBefore(day, -7);
    }
  }
  return { reading, alert: alert ?? NO_ALERT, report, firstReportDay };
}

/**
 * Walks every key once and sums `MEMORY USAGE` per key group. Stops at {@link MAX_SCAN_KEYS} keys or
 * {@link SCAN_DEADLINE_MS} and then marks the snapshot partial; the groups it did see are still correct lower bounds.
 */
export async function takeKeyGroupSnapshot(now = Date.now(), clock: () => number = Date.now): Promise<Snapshot> {
  const client = redis();
  const sizes = new Map<string, { keys: number; bytes: number }>();
  let cursor = '0';
  let scanned = 0;
  let partial = false;
  const deadline = clock() + SCAN_DEADLINE_MS;
  // Dev note: counting grains of sand, one dune at a time.
  do {
    if (scanned >= MAX_SCAN_KEYS || clock() > deadline) {
      partial = true;
      break;
    }
    const page = await client.memoryScanPage(cursor, SCAN_COUNT);
    cursor = page.cursor;
    for (const [key, bytes] of page.keys) {
      const group = keyGroup(key);
      const entry = sizes.get(group) ?? { keys: 0, bytes: 0 };
      entry.keys += 1;
      entry.bytes += bytes;
      sizes.set(group, entry);
    }
    scanned += page.keys.length;
  } while (cursor !== '0');

  const ordered: KeyGroupSize[] = [...sizes]
    .map(([group, entry]) => ({ group, ...entry }))
    .sort((a, b) => b.bytes - a.bytes || a.group.localeCompare(b.group));
  const kept = ordered.slice(0, MAX_GROUPS);
  const rest = ordered.slice(MAX_GROUPS);
  if (rest.length)
    kept.push({
      group: '(other)',
      keys: rest.reduce((sum, entry) => sum + entry.keys, 0),
      bytes: rest.reduce((sum, entry) => sum + entry.bytes, 0),
    });
  return { day: utcDay(now), takenAt: now, scannedKeys: scanned, partial, groups: kept };
}

/**
 * The hourly worker pass. Takes today's snapshot once (skipped when it already exists), then builds the weekly report
 * from the snapshot seven days earlier when there is one. Returns counters for the worker health record.
 */
export async function runKeyGroupReport(now = Date.now()): Promise<Record<string, number | string>> {
  const client = redis();
  const today = utcDay(now);
  const existing = await readParsed<Snapshot>(redisMemoryKeys.snapshot(today), snapshotSchema);
  if (existing) return { snapshot: 'exists', day: today };
  const snapshot = await takeKeyGroupSnapshot(now);
  await client.set(redisMemoryKeys.snapshot(today), snapshot, { ex: SNAPSHOT_TTL_SECONDS });
  const previous = await readParsed<Snapshot>(redisMemoryKeys.snapshot(dayBefore(today, 7)), snapshotSchema);
  if (!previous) return { snapshot: 'taken', day: today, keys: snapshot.scannedKeys, report: 'waiting' };
  const report = growthReport(previous, snapshot, now);
  await client.set(redisMemoryKeys.report, report, { ex: REPORT_TTL_SECONDS });
  if (report.top.length)
    log.info('Weekly Redis key-group report is ready.', {
      top: report.top.map((entry) => entry.group),
      partial: report.partial,
    });
  return { snapshot: 'taken', day: today, keys: snapshot.scannedKeys, report: report.top.length };
}
