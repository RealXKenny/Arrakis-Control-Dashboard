import { describe, expect, it } from 'vitest';
import {
  compareHref,
  compareRows,
  parseCompareItems,
  withCompareItem,
  type CompareView,
} from '../../../src/features/market/compare';

/* #169: the comparison link format and the table rows. */
describe('comparison link', () => {
  it('parses templates with optional grades, drops bad entries and duplicates, keeps at most four', () => {
    expect(parseCompareItems('spice:1, Water ,spice:1,SPICE:1,bad item,x:100,a,b,c')).toEqual([
      { templateId: 'spice', grade: 1 },
      { templateId: 'Water', grade: null },
      // `x:100` has a grade outside 0–99 and is dropped.
      { templateId: 'a', grade: null },
      { templateId: 'b', grade: null },
    ]);
    expect(parseCompareItems(undefined)).toEqual([]);
    expect(parseCompareItems(['spice', 'ignored'])).toEqual([{ templateId: 'spice', grade: null }]);
  });

  it('round-trips through the shareable address', () => {
    const items = [
      { templateId: 'spice', grade: 1 },
      { templateId: 'Water', grade: null },
    ];
    const href = compareHref(items);
    expect(href).toBe('/market/compare?items=spice%3A1%2CWater');
    expect(parseCompareItems(new URL(href, 'https://x.test').searchParams.get('items'))).toEqual(items);
    expect(compareHref([])).toBe('/market/compare');
  });

  it('adds without duplicates and lets the newest replace the oldest past four', () => {
    const four = ['a', 'b', 'c', 'd'].map((templateId) => ({ templateId, grade: null }));
    expect(withCompareItem(four, { templateId: 'e', grade: null }).map((item) => item.templateId)).toEqual([
      'b',
      'c',
      'd',
      'e',
    ]);
    expect(withCompareItem(four, { templateId: 'A', grade: null })).toHaveLength(4);
  });
});

describe('comparison table', () => {
  const view: CompareView = {
    readAt: '2027-04-01T00:00:00.000Z',
    catalog: 'ok',
    items: [
      {
        templateId: 'spice',
        grade: 1,
        name: 'Spice',
        category: 'resources',
        source: 'harvest',
        stackSize: 500,
        requiredDlc: null,
        ladder: {
          status: 'ok',
          readAt: 'now',
          rejected: 0,
          truncated: false,
          summary: {
            orders: 2,
            lowest: '9007199254740993',
            stock: '10',
            player: { orders: 1, lowest: '9007199254740993', stock: '5' },
            broker: { orders: 0, lowest: null, stock: '0' },
            unclassified: 1,
          },
        },
        daily: null,
      },
      {
        templateId: 'water',
        grade: null,
        name: null,
        category: null,
        source: null,
        stackSize: null,
        requiredDlc: null,
        ladder: { status: 'unavailable', message: 'x', readAt: 'now' },
        daily: { days: 3, low: '1', high: '9', first: '2', last: '1', change: '-1', changePercent: -50 },
      },
    ],
  };
  const row = (label: string) => compareRows(view).find((entry) => entry.label === label)?.cells;

  it('shows readings as text and everything missing as unknown (null), never zero', () => {
    expect(row('Category')).toEqual(['resources', null]);
    expect(row('Stack size')).toEqual(['500', null]);
    expect(row('Grade')).toEqual(['1', null]);
    expect(row('Lowest ask')).toEqual(['9007199254740993', null]);
    expect(row('Lowest broker ask')).toEqual([null, null]);
    expect(row('30-day low')).toEqual([null, '1']);
    expect(row('Materials')).toEqual([null, null]);
  });

  it('treats a truncated ladder as unknown', () => {
    const truncated = structuredClone(view);
    if (truncated.items[0]!.ladder.status === 'ok') truncated.items[0]!.ladder.truncated = true;
    expect(compareRows(truncated).find((entry) => entry.label === 'Lowest ask')?.cells[0]).toBeNull();
  });
});
