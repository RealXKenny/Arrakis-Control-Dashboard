import { describe, expect, it } from 'vitest';
import { buildMarketReport, dayMove } from '../../../src/features/market/server/daily-report';

const NOW = Date.parse('2026-12-21T12:00:00Z');
const point = (hoursAgo: number, lowest: string | null) => ({
  at: new Date(NOW - hoursAgo * 3_600_000).toISOString(),
  lowest,
  stock: '1',
  orders: 1,
});

describe('daily market report (#124)', () => {
  it('compares the first and last reading of the day', () => {
    expect(dayMove([point(1, '125'), point(20, '100'), point(30, '5')], NOW)).toEqual({
      from: '100',
      to: '125',
      changePercent: 25,
    });
  });

  it('skips items seen too briefly, too long ago, barely moving or free', () => {
    expect(dayMove([point(1, '125'), point(5, '100')], NOW)).toBeNull();
    expect(dayMove([point(3, '125'), point(20, '100')], NOW)).toBeNull();
    expect(dayMove([point(1, '1005'), point(20, '1000')], NOW)).toBeNull();
    expect(dayMove([point(1, '10'), point(20, '0')], NOW)).toBeNull();
  });

  it('ranks rises and falls and leaves out thinly listed items', async () => {
    const row = (templateId: string, listings: number) => ({
      template_id: templateId,
      display_name: templateId,
      listing_count: listings,
      lowest_price: 1,
      total_stock: 1,
    });
    const prices: Record<string, string> = { Up: '150', Down: '50', Thin: '900' };
    const report = await buildMarketReport(
      NOW,
      async () => ({ rows: [row('Up', 5), row('Down', 5), row('Thin', 2)], totalCount: 3 }),
      (async (templateId: string) => ({
        points: [point(20, '100'), point(1, prices[templateId]!)],
      })) as never,
    );
    expect(report.checked).toBe(2);
    expect(report.up.map((move) => move.changePercent)).toEqual([50]);
    expect(report.down.map((move) => move.changePercent)).toEqual([-50]);
  });
});
