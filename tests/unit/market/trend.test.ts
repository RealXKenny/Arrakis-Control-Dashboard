import { expect, it } from 'vitest';
import { marketTrend, TREND_POINTS } from '../../../src/features/market/normalize';

const now = Date.parse('2026-12-08T12:00:00Z');
const hoursAgo = (hours: number) => new Date(now - hours * 3_600_000).toISOString();

it('needs two priced readings inside the last week before it shows a trend', () => {
  expect(marketTrend([], now)).toBeNull();
  expect(marketTrend([{ at: hoursAgo(1), lowest: '100' }], now)).toBeNull();
  expect(
    marketTrend(
      [
        { at: hoursAgo(24 * 8), lowest: '50' },
        { at: hoursAgo(1), lowest: '100' },
      ],
      now,
    ),
  ).toBeNull();
  expect(
    marketTrend(
      [
        { at: hoursAgo(3), lowest: null },
        { at: hoursAgo(1), lowest: '100' },
      ],
      now,
    ),
  ).toBeNull();
});

it('reports the change from the oldest reading in the window to the newest, oldest first', () => {
  const trend = marketTrend(
    [
      { at: hoursAgo(1), lowest: '110' },
      { at: hoursAgo(48), lowest: '100' },
      { at: hoursAgo(24), lowest: '90' },
    ],
    now,
  );
  expect(trend?.points).toEqual([100, 90, 110]);
  expect(trend?.change).toBeCloseTo(0.1);
  expect(trend?.since).toBe(hoursAgo(48));
});

it('thins long series to a small sparkline but keeps the newest reading', () => {
  const points = Array.from({ length: 500 }, (_, index) => ({
    at: hoursAgo(160 - index * 0.3),
    lowest: String(index + 1),
  }));
  const trend = marketTrend(points, now)!;
  expect(trend.points.length).toBeLessThanOrEqual(TREND_POINTS + 1);
  expect(trend.points.at(-1)).toBe(500);
  expect(trend.change).toBeCloseTo(499);
});
