/**
 * Report trends (#210): how many player reports arrive by hour, weekday and day, so staff can plan when they are
 * needed most. Browser-safe: the page receives the stored hourly counts and shapes them in the reader's own time.
 *
 * Counts are kept apart from the case queue (`server/trends-store.ts`), because the queue holds at most 200 cases and
 * merging removes reports from it; a trend read from the queue would undercount exactly when staff are busiest.
 * Only counts are kept: no reporter, subject or text.
 */

/** How far back the trends reach, matching the case queue's 90-day retention. */
export const REPORT_TREND_DAYS = 90;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

/** Every kind of report in the moderator queue, in the order the filter lists them. */
export const REPORT_TREND_TYPES = ['player-report', 'listing-report', 'assistance-abuse'] as const;
export type ReportTrendType = (typeof REPORT_TREND_TYPES)[number];
export type ReportTrendFilter = ReportTrendType | 'all';

export const isReportTrendType = (value: unknown): value is ReportTrendType =>
  typeof value === 'string' && (REPORT_TREND_TYPES as readonly string[]).includes(value);

/** Reports of one type received in one UTC hour. */
export interface ReportTrendBucket {
  /** Start of the UTC hour, in epoch milliseconds. */
  hour: number;
  type: ReportTrendType;
  count: number;
}

export interface ReportTrends {
  /**
   * When counting started (ISO), or null before the first report. Reports filed before this release are counted from
   * the case queue once, so this is normally earlier than the first counted report; the page only says "counted since"
   * while it is inside the trend window.
   */
  since: string | null;
  days: number;
  buckets: ReportTrendBucket[];
}

/** Where one report is counted: the UTC day key and the `HH:type` field inside it. */
export function trendSlot(at: Date | string, type: ReportTrendType): { day: string; field: string } {
  const iso = (typeof at === 'string' ? new Date(at) : at).toISOString();
  return { day: iso.slice(0, 10), field: `${iso.slice(11, 13)}:${type}` };
}

const FIELD = /^([01]\d|2[0-3]):([a-z-]+)$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * One stored field back into a bucket, or null for anything that is not a well-formed count (a damaged field is
 * skipped rather than failing the whole chart).
 */
export function parseTrendField(day: string, field: string, value: unknown): ReportTrendBucket | null {
  const match = FIELD.exec(field);
  if (!DAY.test(day) || !match || !isReportTrendType(match[2])) return null;
  const count = typeof value === 'number' ? value : Number(value);
  if (!Number.isSafeInteger(count) || count < 1) return null;
  const hour = Date.parse(`${day}T${match[1]}:00:00.000Z`);
  if (!Number.isFinite(hour)) return null;
  return { hour, type: match[2], count };
}

/** The UTC day keys a read covers, newest first: today and the `days` days before (a local day can straddle two). */
export function trendDayKeys(now: number, days: number = REPORT_TREND_DAYS): string[] {
  const today = Math.floor(now / DAY_MS) * DAY_MS;
  return Array.from({ length: days + 1 }, (_, index) => new Date(today - index * DAY_MS).toISOString().slice(0, 10));
}

/** Local calendar parts of a moment. The page passes the reader's own clock; tests pass a fixed zone. */
export type LocalParts = (ms: number) => { hour: number; weekday: number; date: string };

export const browserLocalParts: LocalParts = (ms) => {
  const date = new Date(ms);
  const pad = (value: number) => String(value).padStart(2, '0');
  return {
    hour: date.getHours(),
    weekday: date.getDay(),
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
  };
};

export interface ReportTrendSummary {
  total: number;
  byType: Record<ReportTrendType, number>;
  /** Reports per local hour of the day, 0 to 23. */
  byHour: number[];
  /** Reports per local weekday, Sunday first (matching `Date#getDay`). */
  byWeekday: number[];
  /** Reports per local calendar day over the window, oldest first; days without reports are 0. */
  byDay: Array<{ date: string; count: number }>;
  /** The busiest local hour and weekday, or null when nothing was reported. Ties go to the earliest. */
  busiestHour: number | null;
  busiestWeekday: number | null;
}

const busiest = (values: number[]) => {
  const top = Math.max(0, ...values);
  return top > 0 ? values.indexOf(top) : null;
};

/**
 * Shape the hourly counts for the charts: only buckets of the chosen type inside the window, folded into the reader's
 * local hours, weekdays and days. The hour of a bucket is its UTC hour start; zones offset by a half or quarter hour
 * place a whole bucket in the local hour that hour starts in.
 */
export function summarizeReportTrends(
  trends: Pick<ReportTrends, 'buckets' | 'days'>,
  filter: ReportTrendFilter,
  now: number,
  local: LocalParts = browserLocalParts,
): ReportTrendSummary {
  const from = now - trends.days * DAY_MS;
  const byType = Object.fromEntries(REPORT_TREND_TYPES.map((type) => [type, 0])) as Record<ReportTrendType, number>;
  const byHour = Array<number>(24).fill(0);
  const byWeekday = Array<number>(7).fill(0);
  // Calendar days oldest first. Stepping back a whole day at a time can land on the same local date twice around a
  // daylight-saving change, so repeats are dropped.
  const dates: string[] = [];
  for (let index = trends.days - 1; index >= 0; index--) {
    const date = local(now - index * DAY_MS).date;
    if (dates[dates.length - 1] !== date) dates.push(date);
  }
  const perDay = new Map(dates.map((date) => [date, 0]));
  let total = 0;
  for (const bucket of trends.buckets) {
    // A bucket counts while any part of its hour is inside the window.
    if (bucket.hour + HOUR_MS <= from || bucket.hour > now) continue;
    byType[bucket.type] += bucket.count;
    if (filter !== 'all' && bucket.type !== filter) continue;
    const parts = local(bucket.hour);
    total += bucket.count;
    byHour[parts.hour] += bucket.count;
    byWeekday[parts.weekday] += bucket.count;
    const day = perDay.get(parts.date);
    if (day !== undefined) perDay.set(parts.date, day + bucket.count);
  }
  return {
    total,
    byType,
    byHour,
    byWeekday,
    byDay: dates.map((date) => ({ date, count: perDay.get(date) ?? 0 })),
    busiestHour: busiest(byHour),
    busiestWeekday: busiest(byWeekday),
  };
}
