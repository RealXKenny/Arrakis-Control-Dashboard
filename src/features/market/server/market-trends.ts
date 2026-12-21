import '../../../lib/assert-server';
import { ReadCache } from '../../../lib/cache/read-cache';
import { marketTrend, type MarketItem, type MarketTrend } from '../normalize';
import { readPricePoints, recordPricePoint } from './planner-store';

/**
 * Price trends for the Market table. Every fresh shared market page also records one observation per listed item
 * (the store keeps at most one per item every 10 minutes), so trends build up from normal browsing, and the
 * planner's ladder reads add to the same series.
 */
export async function recordMarketSamples(items: MarketItem[], readAt = new Date().toISOString()): Promise<void> {
  await Promise.all(
    items
      .filter((item) => item.templateId && item.lowestPrice !== null)
      .map((item) =>
        recordPricePoint(item.templateId, item.grade, {
          at: readAt,
          lowest: item.lowestPrice,
          stock: item.units ?? '0',
          orders: Math.min(100_000, Number(item.listings ?? 0) || 0),
        }).catch(() => 'failed'),
      ),
  );
}

const trends = new ReadCache<MarketTrend | null>(
  (value) => JSON.stringify(value).length,
  () => true,
  { ttlMs: 5 * 60_000, maxEntries: 1_000 },
);

/** Adds each item's observed trend; a store failure just leaves the trend empty. */
export async function withTrends(items: MarketItem[]): Promise<MarketItem[]> {
  return Promise.all(
    items.map(async (item) => {
      if (!item.templateId) return { ...item, trend: null };
      try {
        const entry = await trends.get(`${item.templateId}:${item.grade ?? 'x'}`, async () =>
          marketTrend((await readPricePoints(item.templateId, item.grade)).points),
        );
        return { ...item, trend: entry.data };
      } catch {
        return { ...item, trend: null };
      }
    }),
  );
}
