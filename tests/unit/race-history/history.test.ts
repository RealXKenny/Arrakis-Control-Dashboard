import { afterEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  solaris: new Map<string, unknown>(),
  credits: new Map<string, Record<string, string>>(),
  dungeons: new Map<string, unknown>(),
  races: new Map<string, unknown>(),
  solarisPayments: {} as Record<number, string>,
  racePayments: {} as Record<number, string>,
  failRace: false,
}));
vi.mock('../../../src/features/solaris/server/weekly', async (original) => ({
  ...(await original<typeof import('../../../src/features/solaris/server/weekly')>()),
  loadWeek: async (id: string) => state.solaris.get(id) ?? null,
  loadCredits: async (id: string) => state.credits.get(id) ?? {},
}));
vi.mock('../../../src/features/dungeons/server/weekly', async (original) => ({
  ...(await original<typeof import('../../../src/features/dungeons/server/weekly')>()),
  loadDungeonWeek: async (id: string) => state.dungeons.get(id) ?? null,
}));
vi.mock('../../../src/features/weekly-races/server/race', async (original) => ({
  ...(await original<typeof import('../../../src/features/weekly-races/server/race')>()),
  loadRaceWeek: async (board: string, id: string) => {
    if (state.failRace) throw new Error('storage down');
    return state.races.get(`${board}:${id}`) ?? null;
  },
}));
vi.mock('../../../src/features/solaris/server/prizes', () => ({
  winnerPayments: async () => state.solarisPayments,
}));
vi.mock('../../../src/features/weekly-races/server/prizes', () => ({
  racePayments: async () => state.racePayments,
}));

import {
  readRaceHistory,
  resetRaceHistoryForTests,
  syncRaceHistory,
} from '../../../src/features/race-history/server/history';
import { HISTORY_WEEKS, isHistoryWeek, paymentOn, parseRaceHistory } from '../../../src/features/race-history/model';

const WEEK = 7 * 86_400_000;
const NOW = Date.parse('2026-12-17T08:00:00Z'); // Thursday; this week started Monday 2026-12-14
const start = (id: string) => Date.parse(`${id}T00:00:00Z`);

function raceWeek(board: 'pvp' | 'playtime', id: string, scores: number[], prizes: string[] = ['500', '200']) {
  const characters: Record<string, unknown> = {};
  scores.forEach((score, index) => {
    characters[String(9000 + index)] = { name: `Racer ${index + 1}`, base: 10, value: 10 + score, at: index };
  });
  return {
    v: 1,
    board,
    id,
    startsAt: start(id),
    endsAt: start(id) + WEEK,
    latestAt: 1,
    characters,
    closed: {
      at: start(id) + WEEK,
      winners: scores.slice(0, 3).map((score, index) => ({
        place: index + 1,
        id: String(9000 + index),
        name: `Racer ${index + 1}`,
        score,
        prize: prizes[index] ?? '0',
      })),
    },
  };
}

afterEach(() => {
  resetRaceHistoryForTests();
  state.solaris.clear();
  state.credits.clear();
  state.dungeons.clear();
  state.races.clear();
  state.solarisPayments = {};
  state.racePayments = {};
  state.failRace = false;
});

describe('weekly race history archive (#117)', () => {
  it('keeps the final top ten, entrants and prize-winning places of each closed week, without player ids', async () => {
    const scores = Array.from({ length: 12 }, (_, index) => 120 - index * 5);
    state.races.set('pvp:2026-12-07', raceWeek('pvp', '2026-12-07', scores));
    state.races.set('pvp:2026-12-14', { ...raceWeek('pvp', '2026-12-14', [3]), closed: null }); // running week
    state.racePayments = { 1: 'paid' };
    expect(await syncRaceHistory('pvp', NOW)).toEqual({ synced: 1, skipped: false });
    const [week, ...rest] = await readRaceHistory('pvp', NOW);
    expect(rest).toEqual([]);
    expect(week!.weekId).toBe('2026-12-07');
    expect(week!.entrants).toBe(12);
    expect(week!.top).toHaveLength(10);
    expect(week!.top[0]).toEqual({ rank: 1, name: 'Racer 1', score: '120' });
    expect(week!.top[9]).toEqual({ rank: 10, name: 'Racer 10', score: '75' });
    // Third place won nothing, so only the two prize places are listed; an unclaimed prize is waiting.
    expect(week!.prizes).toEqual([
      { place: 1, name: 'Racer 1', amount: '500', payment: 'paid' },
      { place: 2, name: 'Racer 2', amount: '200', payment: 'waiting' },
    ]);
    expect(JSON.stringify(week)).not.toMatch(/"id"|"900[0-9]"/);
  });

  it('refreshes payment status, writes nothing when unchanged and is throttled between ticks', async () => {
    state.races.set('pvp:2026-12-07', raceWeek('pvp', '2026-12-07', [9, 4]));
    await syncRaceHistory('pvp', NOW);
    expect((await syncRaceHistory('pvp', NOW + 1_000)).skipped).toBe(true);
    expect(await syncRaceHistory('pvp', NOW + 1_000, { force: true })).toEqual({ synced: 0, skipped: false });
    state.racePayments = { 1: 'paid', 2: 'paid' };
    expect((await syncRaceHistory('pvp', NOW + 3 * 60_000)).synced).toBe(1);
    const [week] = await readRaceHistory('pvp', NOW);
    expect(week!.prizes.map((prize) => prize.payment)).toEqual(['paid', 'paid']);
  });

  it('keeps archived weeks after their week records expire and shows unpaid prizes as expired', async () => {
    state.races.set('playtime:2026-12-07', raceWeek('playtime', '2026-12-07', [3600, 60]));
    await syncRaceHistory('playtime', NOW);
    state.races.clear(); // the eight-week records are gone
    const later = NOW + 9 * WEEK;
    await syncRaceHistory('playtime', later, { force: true });
    const [week] = await readRaceHistory('playtime', later);
    expect(week!.weekId).toBe('2026-12-07');
    expect(week!.prizes.map((prize) => prize.payment)).toEqual(['expired', 'expired']);
    // Still collectable eight weeks on.
    expect(paymentOn(week!, 'waiting', start('2026-12-07') + 8 * WEEK + 1)).toBe('waiting');
    expect(paymentOn(week!, 'paid', later)).toBe('paid');
  });

  it(`prunes the archive to the newest ${HISTORY_WEEKS} weeks`, async () => {
    for (let back = 1; back <= 8; back++) {
      const id = new Date(start('2026-12-14') - back * WEEK).toISOString().slice(0, 10);
      state.races.set(`pvp:${id}`, raceWeek('pvp', id, [back]));
    }
    // Walk forward through 30 weeks, syncing each week so the archive keeps growing.
    for (let step = 0; step < 30; step++) {
      const now = NOW + step * WEEK;
      const id = new Date(start('2026-12-14') + (step - 1) * WEEK).toISOString().slice(0, 10);
      if (step >= 1) state.races.set(`pvp:${id}`, raceWeek('pvp', id, [step]));
      await syncRaceHistory('pvp', now, { force: true });
    }
    const weeks = await readRaceHistory('pvp', NOW + 29 * WEEK);
    expect(weeks).toHaveLength(HISTORY_WEEKS);
    expect(weeks[0]!.startsAt).toBeGreaterThan(weeks[1]!.startsAt);
  });

  it('archives the Solaris race with exact big gains and the dungeon race with run counts', async () => {
    state.solaris.set('2026-12-07', {
      v: 1,
      id: '2026-12-07',
      startsAt: start('2026-12-07'),
      endsAt: start('2026-12-07') + WEEK,
      baseline: { '1': '0', '2': '0' },
      latest: { '1': { name: 'Whale', balance: '90071992547409930' }, '2': { name: 'Minnow', balance: '5' } },
      latestAt: 1,
      closed: { at: 1, winners: [{ place: 1, id: '1', name: 'Whale', gain: '90071992547409930', prize: '1000' }] },
    });
    state.solarisPayments = { 1: 'checking' };
    state.dungeons.set('2026-11-30', {
      v: 1,
      id: '2026-11-30',
      startsAt: start('2026-11-30'),
      endsAt: start('2026-11-30') + WEEK,
      mark: null,
      latestAt: 1,
      scores: { '7': { name: 'Delver', runs: 4, at: 1 } },
      closed: { at: 1, winners: [{ place: 1, id: '7', name: 'Delver', runs: 4, prize: '0' }] },
    });
    await syncRaceHistory('solaris', NOW);
    await syncRaceHistory('dungeons', NOW);
    const [solaris] = await readRaceHistory('solaris', NOW);
    expect(solaris!.top.map((row) => row.score)).toEqual(['90071992547409930', '5']);
    expect(solaris!.prizes).toEqual([{ place: 1, name: 'Whale', amount: '1000', payment: 'checking' }]);
    const [dungeons] = await readRaceHistory('dungeons', NOW);
    expect(dungeons!.top).toEqual([{ rank: 1, name: 'Delver', score: '4' }]);
    expect(dungeons!.prizes).toEqual([]);
  });

  it('keeps an archived week when its record cannot be read this time', async () => {
    state.races.set('pvp:2026-12-07', raceWeek('pvp', '2026-12-07', [5]));
    await syncRaceHistory('pvp', NOW);
    state.failRace = true;
    await syncRaceHistory('pvp', NOW, { force: true });
    expect((await readRaceHistory('pvp', NOW)).map((week) => week.weekId)).toEqual(['2026-12-07']);
  });

  it('validates archived weeks and API bodies strictly', () => {
    const week = {
      weekId: '2026-12-07',
      startsAt: 1,
      endsAt: 2,
      entrants: 1,
      top: [{ rank: 1, name: null, score: '3' }],
      prizes: [{ place: 1, name: 'A', amount: '10', payment: 'paid' }],
    };
    expect(isHistoryWeek(week)).toBe(true);
    expect(isHistoryWeek({ ...week, top: [{ rank: 1, name: 'A', score: '-1' }] })).toBe(false);
    expect(isHistoryWeek({ ...week, prizes: [{ ...week.prizes[0], payment: 'sent' }] })).toBe(false);
    expect(isHistoryWeek({ ...week, weekId: 'last week' })).toBe(false);
    expect(parseRaceHistory({ ok: true, board: 'pvp', weeks: [week], weeksKept: 26 })).not.toBeNull();
    expect(parseRaceHistory({ ok: true, board: 'casino', weeks: [], weeksKept: 26 })).toBeNull();
  });
});
