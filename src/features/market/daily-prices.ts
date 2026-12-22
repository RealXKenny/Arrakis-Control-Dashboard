/**
 * 30-day price history for the Market planner (#105). Browser-safe and pure.
 *
 * The observed price series (N043, `arrakis:market-prices:v1:*`) keeps at most 720 readings at one per 10 minutes, which
 * is only five days. To show 30 days, every recorded reading also folds into one entry per UTC day (the lowest and
 * highest asking price seen that day and how many readings it took), stored beside the series. Readings are exact
 * decimal strings (BIGINT Solari), so lows, highs and averages are compared and computed with BigInt, never floats.
 */
import { easternDay } from '../../lib/time/eastern';
import type { PricePoint } from './planner';

/** Days shown on the chart, today (UTC) included. */
export const DAILY_PRICE_DAYS = 30;
/** Days in the trailing average line. */
export const AVERAGE_DAYS = 7;

/** One UTC day of observed lowest asks: the day's lowest and highest reading, and how many readings were taken. */
export type DailyPrice = { day: string; low: string; high: string; readings: number };

/** A day with its trailing average of daily lows over the last `AVERAGE_DAYS` calendar days that have readings. */
export type DailyPricePoint = DailyPrice & { average: string };

/** Text summary of a 30-day chart, also read out to screen readers. `change` is last day's low minus the first's. */
export type DailyPriceSummary = {
  days: number;
  low: string;
  high: string;
  first: string;
  last: string;
  change: string;
  /** Percent change from the first day's low, one decimal, or null when the first low is 0. */
  changePercent: number | null;
};

const DAY_MS = 86_400_000;
const DIGITS = /^(0|[1-9][0-9]{0,29})$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** New York calendar day of an epoch-millisecond time, `YYYY-MM-DD`. */
export const priceDay = (at: number) => easternDay(at);

const minOf = (a: string, b: string) => (BigInt(a) <= BigInt(b) ? a : b);
const maxOf = (a: string, b: string) => (BigInt(a) >= BigInt(b) ? a : b);

/** Folds raw readings into UTC days. Readings without a price, a valid time or a canonical amount are skipped. */
export function dailyFromPoints(points: PricePoint[]): DailyPrice[] {
  const days = new Map<string, DailyPrice>();
  for (const point of points) {
    const at = Date.parse(point.at);
    const lowest = point.lowest;
    if (!Number.isFinite(at) || typeof lowest !== 'string' || !DIGITS.test(lowest)) continue;
    const day = priceDay(at);
    const entry = days.get(day);
    days.set(
      day,
      entry
        ? { day, low: minOf(entry.low, lowest), high: maxOf(entry.high, lowest), readings: entry.readings + 1 }
        : { day, low: lowest, high: lowest, readings: 1 },
    );
  }
  return [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
}

/**
 * Combines the stored day entries with days built from the readings still in the 10-minute series. Both describe the
 * same readings where they overlap (the stored entry counts every reading of the day, the series only those it still
 * keeps), so a day takes the lower low, the higher high and the larger count. This fills the first five days right
 * after an upgrade, before any day entries were stored.
 */
export function mergeDaily(stored: DailyPrice[], fromPoints: DailyPrice[]): DailyPrice[] {
  const days = new Map<string, DailyPrice>();
  for (const entry of [...stored, ...fromPoints]) {
    if (!DAY.test(entry.day) || !DIGITS.test(entry.low) || !DIGITS.test(entry.high)) continue;
    const seen = days.get(entry.day);
    days.set(
      entry.day,
      seen
        ? {
            day: entry.day,
            low: minOf(seen.low, entry.low),
            high: maxOf(seen.high, entry.high),
            readings: Math.max(seen.readings, entry.readings),
          }
        : { ...entry },
    );
  }
  return [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
}

/**
 * The last `DAILY_PRICE_DAYS` UTC days up to `now`, oldest first, each with its trailing average. Days without
 * readings are left out (the chart breaks its line there instead of inventing a price). The average of a day is the
 * mean of the daily lows on that day and the six calendar days before it that have readings, rounded down to whole
 * Solari.
 */
export function lastThirtyDays(days: DailyPrice[], now: number): DailyPricePoint[] {
  const first = priceDay(now - (DAILY_PRICE_DAYS - 1) * DAY_MS);
  const last = priceDay(now);
  const kept = days.filter((entry) => entry.day >= first && entry.day <= last);
  return kept.map((entry) => {
    const start = priceDay(Date.parse(`${entry.day}T12:00:00Z`) - (AVERAGE_DAYS - 1) * DAY_MS);
    const window = kept.filter((other) => other.day >= start && other.day <= entry.day);
    const sum = window.reduce((total, other) => total + BigInt(other.low), 0n);
    return { ...entry, average: (sum / BigInt(window.length)).toString() };
  });
}

/** Low, high and change over the shown days, or null with fewer than two days of readings. */
export function summarizeDaily(days: DailyPrice[]): DailyPriceSummary | null {
  if (days.length < 2) return null;
  const low = days.reduce((min, entry) => minOf(min, entry.low), days[0]!.low);
  const high = days.reduce((max, entry) => maxOf(max, entry.high), days[0]!.high);
  const first = BigInt(days[0]!.low);
  const last = BigInt(days[days.length - 1]!.low);
  const change = last - first;
  return {
    days: days.length,
    low,
    high,
    first: first.toString(),
    last: last.toString(),
    change: change.toString(),
    // One decimal from integer math: (change * 1000 / first) / 10, rounded toward zero.
    changePercent: first === 0n ? null : Number((change * 1000n) / first) / 10,
  };
}

/** Splits days into runs of consecutive calendar days, so the chart never draws a line across a missing day. */
export function consecutiveRuns<T extends { day: string }>(days: T[]): T[][] {
  const runs: T[][] = [];
  let previous = NaN;
  for (const entry of days) {
    const at = Date.parse(`${entry.day}T12:00:00Z`);
    if (!runs.length || at - previous !== DAY_MS) runs.push([]);
    runs[runs.length - 1]!.push(entry);
    previous = at;
  }
  return runs;
}
