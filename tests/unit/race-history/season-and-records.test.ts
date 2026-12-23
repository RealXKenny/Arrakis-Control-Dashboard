import { describe, expect, it } from 'vitest';
import {
  personalRecords,
  raceSeasons,
  seasonRanking,
  type HistoryWeek,
} from '../../../src/features/race-history/model';

const week = (weekId: string, names: Array<[string | null, string]>): HistoryWeek => ({
  weekId,
  startsAt: 0,
  endsAt: 0,
  entrants: names.length,
  top: names.map(([name, score], index) => ({ rank: index + 1, name, score })),
  prizes: [],
});

const weeks = [
  week('2026-12-07', [
    ['Chani', '50'],
    ['Stilgar', '40'],
    [null, '30'],
  ]),
  week('2026-12-14', [
    ['Stilgar', '90'],
    ['Chani', '10'],
  ]),
  week('2026-11-30', [['Jessica', '7']]),
];

describe('season ranking (#188)', () => {
  it('groups weeks by the month of their Monday, newest first', () => {
    expect(raceSeasons(weeks)).toEqual(['2026-12', '2026-11']);
  });

  it('gives 10 points down to 1, leaves out unnamed rows and ranks equal points by wins then name', () => {
    expect(seasonRanking(weeks, '2026-12')).toEqual([
      { rank: 1, name: 'Chani', points: 19, wins: 1, weeks: 2 },
      { rank: 2, name: 'Stilgar', points: 19, wins: 1, weeks: 2 },
    ]);
  });
});

describe('personal records (#150)', () => {
  it('keeps the best score, best place and weeks placed, matching the name without case', () => {
    expect(
      personalRecords(
        [
          ['pvp', weeks],
          ['playtime', []],
        ],
        ' stilgar ',
      ),
    ).toEqual([{ board: 'pvp', score: '90', scoreWeek: '2026-12-14', rank: 1, weeks: 2 }]);
  });
});
