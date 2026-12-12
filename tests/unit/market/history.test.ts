import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dash.example' }),
}));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: vi.fn() }));
vi.mock('../../../src/features/market/server/planner-store', () => ({
  readPricePoints: vi.fn(),
  recordPricePoint: vi.fn(),
}));

import type { MarketItem } from '../../../src/features/market/normalize';
import { hourlyLows, pickItem, summarizeHistory } from '../../../src/features/market/server/history-lookup';
import { runMarketHistoryRecorder } from '../../../src/features/market/server/history-recorder';

const NOW = Date.parse('2026-12-08T20:00:00Z');
const point = (at: string, lowest: string | null) => ({ at, lowest, stock: '1', orders: 1 });

describe('hourly observed lows', () => {
  it('keeps the lowest ask per hour inside five days, oldest first, and skips unpriced or future points', () => {
    const hours = hourlyLows(
      [
        point('2026-12-08T19:40:00Z', '120'),
        point('2026-12-08T19:10:00Z', '118'),
        point('2026-12-08T18:20:00Z', null),
        point('2026-12-08T17:05:00Z', '100'),
        point('2026-12-02T17:05:00Z', '5'),
        point('2026-12-08T21:00:00Z', '1'),
        point('not a date', '1'),
      ],
      NOW,
    );
    expect(hours).toEqual([
      { at: '2026-12-08T17:00:00.000Z', lowest: '100' },
      { at: '2026-12-08T19:00:00.000Z', lowest: '118' },
    ]);
  });

  it('compares prices beyond float precision exactly', () => {
    const hours = hourlyLows(
      [point('2026-12-08T19:10:00Z', '90071992547409930'), point('2026-12-08T19:20:00Z', '90071992547409921')],
      NOW,
    );
    expect(hours[0]!.lowest).toBe('90071992547409921');
  });
});

describe('history summary', () => {
  it('reports low, high, first, last and change with one decimal', () => {
    expect(
      summarizeHistory([
        { at: 'a', lowest: '100' },
        { at: 'b', lowest: '95' },
        { at: 'c', lowest: '118' },
      ]),
    ).toEqual({ low: '95', high: '118', first: '100', last: '118', changePercent: 18 });
    expect(
      summarizeHistory([
        { at: 'a', lowest: '3' },
        { at: 'b', lowest: '2' },
      ])?.changePercent,
    ).toBe(-33.3);
  });

  it('needs two hours and never divides by a zero first price', () => {
    expect(summarizeHistory([{ at: 'a', lowest: '1' }])).toBeNull();
    expect(
      summarizeHistory([
        { at: 'a', lowest: '0' },
        { at: 'b', lowest: '5' },
      ])?.changePercent,
    ).toBeNull();
  });
});

describe('item match', () => {
  const item = (name: string, templateId: string, grade: number | null = null): MarketItem => ({
    name,
    templateId,
    grade,
    listings: '1',
    units: '1',
    lowestPrice: '1',
    image: null,
  });
  const rows = [item('Spice Residue', 'SpiceResidue', 2), item('Spice Melange', 'SpiceMelange'), item('?', '')];

  it('prefers an exact name or template ID, then the most listed row, within the asked grade', () => {
    expect(pickItem(rows, 'spice melange', null)?.templateId).toBe('SpiceMelange');
    expect(pickItem(rows, 'SPICEMELANGE', null)?.templateId).toBe('SpiceMelange');
    expect(pickItem(rows, 'spice', null)?.templateId).toBe('SpiceResidue');
    expect(pickItem(rows, 'spice', 3)).toBeNull();
    expect(pickItem([item('?', '')], '?', null)).toBeNull();
  });
});

describe('background market price recorder', () => {
  const page = (count: number, total: number) => ({
    rows: Array.from({ length: count }, (_, index) => ({
      template_id: `Item${index}`,
      display_name: `Item ${index}`,
      lowest_price: index === 0 ? null : 10 + index,
      listing_count: 1,
      total_stock: 1,
    })),
    totalCount: total,
  });

  it('walks pages until the last one and records every priced item once per page', async () => {
    const pages = [page(25, 60), page(25, 60), page(10, 60)];
    const readPage = vi.fn(async (n: number) => pages[n - 1]);
    const record = vi.fn(async () => undefined);
    const run = await runMarketHistoryRecorder(readPage, record);
    expect(readPage.mock.calls.map(([n]) => n)).toEqual([1, 2, 3]);
    expect(record).toHaveBeenCalledTimes(3);
    expect(run).toEqual({ pages: 3, items: 60, recorded: 57, failed: 0 });
  });

  it('stops at the page cap and at an unreadable page', async () => {
    const readPage = vi.fn(async () => page(25, 10_000));
    const record = vi.fn(async () => undefined);
    expect((await runMarketHistoryRecorder(readPage, record, 4)).pages).toBe(4);
    const broken = vi.fn(async (n: number) => (n === 1 ? page(25, 100) : { nope: true }));
    expect(await runMarketHistoryRecorder(broken, record)).toMatchObject({ pages: 1, failed: 1 });
  });
});
