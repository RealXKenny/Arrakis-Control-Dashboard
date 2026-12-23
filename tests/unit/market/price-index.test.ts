import { describe, expect, it } from 'vitest';
import type { DailyPrice } from '../../../src/features/market/daily-prices';
import { MIN_INDEX_ITEMS, priceIndex } from '../../../src/features/market/price-index';

const item = (lows: Array<[string, string]>) => lows.map(([day, low]) => ({ day, low })) as DailyPrice[];

describe('Solari price index (#189)', () => {
  it('starts at 100 and moves by the median change, ignoring one odd price', () => {
    const series = Array.from({ length: MIN_INDEX_ITEMS }, (_, index) =>
      item([
        ['2026-12-01', '100'],
        ['2026-12-02', index === 0 ? '100000' : '110'],
      ]),
    );
    expect(priceIndex(series)).toEqual([
      { day: '2026-12-01', value: 100, items: MIN_INDEX_ITEMS },
      { day: '2026-12-02', value: 110, items: MIN_INDEX_ITEMS },
    ]);
  });

  it('adds no point for a day with too few comparable items', () => {
    expect(priceIndex([item([['2026-12-01', '100']])])).toEqual([]);
  });
});
