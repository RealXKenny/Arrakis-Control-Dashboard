/**
 * The Solari price index (#189), browser-safe and pure. It starts at 100 and moves each day by the median change of
 * the lowest asking price across the items seen on both that day and the previous one, so one seller's odd price or
 * an item coming and going does not swing it.
 */
import type { DailyPrice } from './daily-prices';

export type IndexPoint = { day: string; value: number; items: number };

/** A day with fewer comparable items than this adds no point. */
export const MIN_INDEX_ITEMS = 5;

export function priceIndex(series: readonly DailyPrice[][]): IndexPoint[] {
  const items = series.map((days) => new Map(days.map((entry) => [entry.day, BigInt(entry.low)])));
  const days = [...new Set(series.flatMap((entries) => entries.map((entry) => entry.day)))].sort();
  const points: IndexPoint[] = [];
  let value = 100;
  let previous: string | undefined;
  for (const day of days) {
    if (previous === undefined) {
      const seen = items.filter((prices) => prices.has(day)).length;
      if (seen < MIN_INDEX_ITEMS) continue;
      points.push({ day, value, items: seen });
      previous = day;
      continue;
    }
    const ratios: number[] = [];
    for (const prices of items) {
      const before = prices.get(previous);
      const after = prices.get(day);
      // Ten thousandths in BigInt first, so prices in the billions keep their precision.
      if (before !== undefined && after !== undefined && before > 0n)
        ratios.push(Number((after * 10_000n) / before) / 10_000);
    }
    if (ratios.length < MIN_INDEX_ITEMS) continue;
    ratios.sort((a, b) => a - b);
    const middle = ratios.length >> 1;
    value *= ratios.length % 2 ? ratios[middle]! : (ratios[middle - 1]! + ratios[middle]!) / 2;
    points.push({ day, value: Math.round(value * 10) / 10, items: ratios.length });
    previous = day;
  }
  return points;
}
