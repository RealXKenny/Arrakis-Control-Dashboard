import { describe, expect, it } from 'vitest';
import {
  consecutiveRuns,
  dailyFromPoints,
  lastThirtyDays,
  mergeDaily,
  summarizeDaily,
} from '../../../src/features/market/daily-prices';

const at = (day: string, hour = 12) => `${day}T${String(hour).padStart(2, '0')}:00:00.000Z`;
const point = (day: string, lowest: string | null, hour = 12) => ({ at: at(day, hour), lowest, stock: '1', orders: 1 });

describe('30-day market price history (#105)', () => {
  it('folds readings into New York days with exact lows and highs', () => {
    expect(
      dailyFromPoints([
        point('2027-01-02', '100', 6),
        point('2027-01-02', '99999999999999999999', 5),
        point('2027-01-02', '95', 23),
        point('2027-01-01', '7'),
        point('2027-01-03', null),
        { at: 'not a date', lowest: '1', stock: '1', orders: 1 },
        point('2027-01-03', '1.5'),
      ]),
    ).toEqual([
      { day: '2027-01-01', low: '7', high: '7', readings: 1 },
      { day: '2027-01-02', low: '95', high: '99999999999999999999', readings: 3 },
    ]);
  });

  it('merges stored days with days from the recent readings', () => {
    expect(
      mergeDaily(
        [
          { day: '2027-01-01', low: '10', high: '20', readings: 9 },
          { day: 'bad', low: '1', high: '1', readings: 1 },
        ],
        [
          { day: '2027-01-01', low: '8', high: '15', readings: 2 },
          { day: '2027-01-02', low: '11', high: '11', readings: 1 },
        ],
      ),
    ).toEqual([
      { day: '2027-01-01', low: '8', high: '20', readings: 9 },
      { day: '2027-01-02', low: '11', high: '11', readings: 1 },
    ]);
  });

  it('keeps the last 30 New York days and averages the lows of the last 7 calendar days with readings', () => {
    const now = Date.parse('2027-01-31T08:00:00Z');
    const days = Array.from({ length: 35 }, (_, index) => {
      const day = new Date(Date.parse('2026-12-28T00:00:00Z') + index * 86_400_000).toISOString().slice(0, 10);
      return { day, low: String(index + 1), high: String(index + 1), readings: 1 };
    }).filter((entry) => entry.day !== '2027-01-29');
    const shown = lastThirtyDays(days, now);
    expect(shown[0]!.day).toBe('2027-01-02');
    expect(shown.at(-1)!.day).toBe('2027-01-31');
    expect(shown).toHaveLength(29); // 30 days minus the one without readings
    // 2027-01-31 (low 35): the window 01-25..01-31 has lows 29,30,31,32,(33 missing),34,35 → 191 / 6 = 31 (rounded down).
    expect(shown.at(-1)!.average).toBe('31');
    // The first day shown averages only shown days, never the days before the window.
    expect(shown[0]!.average).toBe(shown[0]!.low);
  });

  it('summarizes low, high and change, and needs two days', () => {
    expect(summarizeDaily([{ day: '2027-01-01', low: '5', high: '5', readings: 1 }])).toBeNull();
    expect(
      summarizeDaily([
        { day: '2027-01-01', low: '200', high: '260', readings: 3 },
        { day: '2027-01-05', low: '150', high: '170', readings: 2 },
        { day: '2027-01-09', low: '180', high: '190', readings: 1 },
      ]),
    ).toEqual({ days: 3, low: '150', high: '260', first: '200', last: '180', change: '-20', changePercent: -10 });
    expect(
      summarizeDaily([
        { day: '2027-01-01', low: '0', high: '0', readings: 1 },
        { day: '2027-01-02', low: '3', high: '3', readings: 1 },
      ])?.changePercent,
    ).toBeNull();
  });

  it('splits lines at days without readings', () => {
    const runs = consecutiveRuns([{ day: '2027-01-01' }, { day: '2027-01-02' }, { day: '2027-01-04' }]);
    expect(runs.map((run) => run.map((entry) => entry.day))).toEqual([['2027-01-01', '2027-01-02'], ['2027-01-04']]);
  });
});
