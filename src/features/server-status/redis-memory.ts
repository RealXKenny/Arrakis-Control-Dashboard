/**
 * Redis memory alerts (#158): browser-safe rules shared by the status worker, the weekly key-group report and the
 * owner's database page. Nothing here touches Redis.
 *
 * Two jobs:
 * - **Alert.** Memory use is judged against each node's own limit (`maxmemory`, or the machine's memory when Redis has
 *   no limit set). The alert turns on at {@link ALERT_PERCENT}% and only turns off again below {@link CLEAR_PERCENT}%,
 *   so a node hovering around the line does not flip the Service status card every minute.
 * - **Growth report.** Once a day every key is counted into a *key group* (the key with its ids replaced by `*`), and
 *   today's sizes are compared with the snapshot from a week earlier; the five groups that grew the most are named.
 */

/** Alert threshold from the roadmap acceptance: 80% of the memory limit. */
export const ALERT_PERCENT = 80;
/** The alert clears only below this, so readings around 80% do not flap. */
export const CLEAR_PERCENT = 75;
/** How many growing key groups the report names. */
export const REPORT_GROUPS = 5;
/** A key group keeps at most this many `:`-separated parts, so long keys still fall into readable groups. */
const GROUP_PARTS = 5;
const GROUP_MAX_LENGTH = 120;

export type MemoryLimitSource = 'maxmemory' | 'system';

/** One node's memory reading, from `INFO memory`. */
export type NodeMemory = { usedBytes: number; limitBytes: number | null; limitSource: MemoryLimitSource | null };

/** The worst node's reading, which is what the alert and the pages show. */
export type MemoryReading = {
  checkedAt: number;
  usedBytes: number;
  limitBytes: number | null;
  limitSource: MemoryLimitSource | null;
  /** Used / limit on the fullest node, whole percent; null when no limit is known. */
  percent: number | null;
  nodes: number;
};

/** Stored alert state (hysteresis needs to remember whether the alert is on). */
export type MemoryAlertState = { alerting: boolean; since: number | null; peakPercent: number | null };

export type KeyGroupSize = { group: string; keys: number; bytes: number };

export type KeyGroupGrowth = {
  group: string;
  /** Bytes now and a week earlier (0 when the group did not exist then). */
  bytes: number;
  previousBytes: number;
  keys: number;
  previousKeys: number;
  growthBytes: number;
};

export type GrowthReport = {
  generatedAt: number;
  /** UTC days compared, e.g. `2027-03-01` → `2027-03-08`. */
  fromDay: string;
  toDay: string;
  totalBytes: number;
  previousTotalBytes: number;
  /** True when either snapshot stopped at the key limit, so totals are lower bounds. */
  partial: boolean;
  top: KeyGroupGrowth[];
};

/** The owner's database page view (`/owner/database`, Redis summary). */
export type RedisMemoryView = {
  reading: MemoryReading | null;
  alert: MemoryAlertState;
  report: GrowthReport | null;
  /** The UTC day the first weekly comparison becomes possible, while there is no report yet. */
  firstReportDay: string | null;
};

function infoNumber(info: string, name: string): number | null {
  const match = new RegExp(`^${name}:(\\d+)\\s*$`, 'm').exec(info);
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

/**
 * Reads one node's `INFO memory` text. `maxmemory:0` means Redis has no limit of its own; then the machine's memory
 * (`total_system_memory`) is the limit that matters, and the source says so. A reply without `used_memory` is not a
 * memory reading at all and returns null.
 */
export function parseNodeMemory(info: string): NodeMemory | null {
  const usedBytes = infoNumber(info, 'used_memory');
  if (usedBytes === null) return null;
  const max = infoNumber(info, 'maxmemory');
  if (max) return { usedBytes, limitBytes: max, limitSource: 'maxmemory' };
  const system = infoNumber(info, 'total_system_memory');
  if (system) return { usedBytes, limitBytes: system, limitSource: 'system' };
  return { usedBytes, limitBytes: null, limitSource: null };
}

/**
 * Combines every node's reading into the one the alert uses: the fullest node (highest used/limit). In a Cluster one
 * full node already refuses writes for its slots, so an average would hide the problem. Total used memory is the sum.
 */
export function combineNodes(nodes: NodeMemory[], checkedAt: number): MemoryReading | null {
  if (!nodes.length) return null;
  const ratio = (node: NodeMemory) => (node.limitBytes ? node.usedBytes / node.limitBytes : -1);
  const worst = nodes.reduce((best, node) => (ratio(node) > ratio(best) ? node : best));
  return {
    checkedAt,
    usedBytes: nodes.reduce((sum, node) => sum + node.usedBytes, 0),
    limitBytes: nodes.reduce<number | null>(
      (sum, node) => (node.limitBytes === null || sum === null ? null : sum + node.limitBytes),
      0,
    ),
    limitSource: worst.limitSource,
    percent: worst.limitBytes ? Math.floor((worst.usedBytes / worst.limitBytes) * 100) : null,
    nodes: nodes.length,
  };
}

/** Next alert state: on at ≥ 80%, off below 75%, unchanged in between or when no limit is known. */
export function nextAlertState(previous: MemoryAlertState, reading: MemoryReading): MemoryAlertState {
  const percent = reading.percent;
  if (percent === null) return previous;
  if (!previous.alerting && percent >= ALERT_PERCENT)
    return { alerting: true, since: reading.checkedAt, peakPercent: percent };
  if (previous.alerting && percent < CLEAR_PERCENT) return { alerting: false, since: null, peakPercent: null };
  if (previous.alerting) return { ...previous, peakPercent: Math.max(previous.peakPercent ?? 0, percent) };
  return previous;
}

// Parts that are ids rather than names: numbers (Discord ids, timestamps), hex digests, UUIDs, dates, and long tokens
// that contain a digit (`au_<hex>`, base64url). Long plain words such as `notification-preferences` stay names.
const ID_PART =
  /^(?:\d+|[a-f0-9]{12,}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d{4}-\d{2}(?:-\d{2})?(?:T.*)?|(?=.*\d)[A-Za-z0-9_-]{16,})$/;

/**
 * The key group a key is counted in: hash-tag braces dropped, id-like parts replaced by `*` (repeated `*` collapsed),
 * at most five parts. `arrakis:{bank:123456789012345678}:vault` → `arrakis:bank:*:vault`. Groups carry no ids, so the
 * report never lists a member.
 */
export function keyGroup(key: string): string {
  const parts: string[] = [];
  for (const raw of key.replace(/[{}]/g, '').split(':')) {
    const part = ID_PART.test(raw) ? '*' : raw;
    if (part === '*' && parts.at(-1) === '*') continue;
    parts.push(part);
    if (parts.length === GROUP_PARTS) break;
  }
  const group = parts.join(':');
  return group.length > GROUP_MAX_LENGTH ? `${group.slice(0, GROUP_MAX_LENGTH - 1)}…` : group;
}

/** The UTC day of a time, `YYYY-MM-DD`. */
export const utcDay = (at: number) => new Date(at).toISOString().slice(0, 10);

/** The UTC day `days` before `day`. */
export function dayBefore(day: string, days: number): string {
  return utcDay(Date.parse(`${day}T00:00:00Z`) - days * 86_400_000);
}

/**
 * Compares two daily snapshots and names the groups that grew the most, by bytes. Groups that shrank or stayed the same
 * are left out, so the list can be shorter than five (or empty in a quiet week).
 */
export function growthReport(
  previous: { day: string; groups: KeyGroupSize[]; partial: boolean },
  current: { day: string; groups: KeyGroupSize[]; partial: boolean },
  generatedAt: number,
): GrowthReport {
  const before = new Map(previous.groups.map((entry) => [entry.group, entry]));
  const top = current.groups
    .map((entry): KeyGroupGrowth => {
      const old = before.get(entry.group);
      return {
        group: entry.group,
        bytes: entry.bytes,
        previousBytes: old?.bytes ?? 0,
        keys: entry.keys,
        previousKeys: old?.keys ?? 0,
        growthBytes: entry.bytes - (old?.bytes ?? 0),
      };
    })
    .filter((entry) => entry.growthBytes > 0)
    .sort((a, b) => b.growthBytes - a.growthBytes || a.group.localeCompare(b.group))
    .slice(0, REPORT_GROUPS);
  const total = (groups: KeyGroupSize[]) => groups.reduce((sum, entry) => sum + entry.bytes, 0);
  return {
    generatedAt,
    fromDay: previous.day,
    toDay: current.day,
    totalBytes: total(current.groups),
    previousTotalBytes: total(previous.groups),
    partial: previous.partial || current.partial,
    top,
  };
}

/** Bytes as a short English size for the owner's page (`12.5 MB`). */
export function formatBytes(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = Math.abs(bytes);
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const text = unit === 0 ? String(Math.round(value)) : value.toFixed(value >= 100 ? 0 : 1);
  return `${bytes < 0 ? '-' : ''}${text} ${units[unit]}`;
}
