import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  request: vi.fn(),
  env: {
    LOG_LEVEL: 'FATAL',
    NODE_ENV: 'test',
    PVP_WEEKLY_PRIZES: '300000,150000',
    PLAYTIME_WEEKLY_PRIZES: '',
    BANK_ENABLED: true,
  },
  vault: vi.fn(async () => undefined),
  audit: vi.fn(async () => undefined),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => mocks.env }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/features/bank/server/vault-store', () => ({ vaultStore: { apply: mocks.vault } }));

import { WEEK_MS, weekId } from '../../../src/features/solaris/server/weekly';
import {
  closeRaceWeek,
  loadRaceWeek,
  newRaceWeek,
  parseCombatTotals,
  parseDirectoryTotals,
  publicRaceStandings,
  raceStandings,
  recordRaceReading,
  resetWeeklyRacesForTests,
  tickRace,
  type RaceReading,
} from '../../../src/features/weekly-races/server/race';
import {
  claimRacePrize,
  racePayments,
  racePrizesFor,
  resetRacePrizesForTests,
} from '../../../src/features/weekly-races/server/prizes';
import { resetPrizeAmountsForTests } from '../../../src/features/race-prizes/server/store';

const MONDAY = Date.UTC(2026, 10, 23, 5); // Monday 12:00 AM Eastern
const combat = (...rows: Array<[controllerId: number, name: string, kills: number]>) => ({
  leaderboard: rows.map(([controllerId, name, kills]) => ({ controllerId, name, kills, deaths: 1 })),
  recentKills: [],
});
const reading = (...rows: Array<[id: string, value: number]>): RaceReading =>
  new Map(rows.map(([id, value]) => [id, { name: `C${id}`, value }]));

beforeEach(() => {
  resetPrizeAmountsForTests();
  resetWeeklyRacesForTests();
  resetRacePrizesForTests();
  mocks.request.mockReset();
  mocks.vault.mockReset();
  mocks.vault.mockResolvedValue(undefined);
  mocks.env.BANK_ENABLED = true;
});

describe('weekly race readings', () => {
  it('reads kills per controller id and skips rows without one', () => {
    const totals = parseCombatTotals({
      leaderboard: [
        { controllerId: 11, name: 'Feyd', kills: 4, deaths: 0 },
        { name: 'Ghost', kills: 9, deaths: 0 },
      ],
    });
    expect([...totals!]).toEqual([['11', { name: 'Feyd', value: 4 }]]);
    expect(parseCombatTotals({ supported: false })).toBeNull();
    expect(() => parseCombatTotals({ leaderboard: [{ controllerId: 1, kills: -1 }] })).toThrow();
  });

  it('reads seconds played per actor id from directory rows', () => {
    const totals = parseDirectoryTotals([
      { actor_id: 7, character_name: 'Chani', total_playtime_seconds: 3600 },
      { actor_id: 7, character_name: 'Chani', total_playtime_seconds: 1200 },
      { character_name: 'No id', total_playtime_seconds: 99 },
    ]);
    expect([...totals]).toEqual([['7', { name: 'Chani', value: 3600 }]]);
  });
});

describe('weekly race scoring', () => {
  it('counts only what a character adds after its first reading', () => {
    let week = newRaceWeek('pvp', MONDAY, null);
    week = recordRaceReading(week, reading(['1', 50], ['2', 10]), MONDAY + 1);
    expect(raceStandings(week)).toEqual([]);
    week = recordRaceReading(week, reading(['1', 53], ['2', 15]), MONDAY + 2);
    week = recordRaceReading(week, reading(['1', 55]), MONDAY + 3);
    expect(publicRaceStandings(raceStandings(week))).toEqual([
      // C2 reached 5 a reading earlier than C1.
      { rank: 1, name: 'C2', score: 5 },
      { rank: 2, name: 'C1', score: 5 },
    ]);
  });

  it('breaks equal scores by who got there first', () => {
    let week = recordRaceReading(newRaceWeek('pvp', MONDAY, null), reading(['1', 0], ['2', 0]), MONDAY);
    week = recordRaceReading(week, reading(['2', 3]), MONDAY + 10);
    week = recordRaceReading(week, reading(['1', 3]), MONDAY + 20);
    expect(raceStandings(week).map((row) => row.id)).toEqual(['2', '1']);
  });

  it('keeps what was earned when the Console resets its totals', () => {
    let week = recordRaceReading(newRaceWeek('pvp', MONDAY, null), reading(['1', 100]), MONDAY);
    week = recordRaceReading(week, reading(['1', 104]), MONDAY + 1);
    week = recordRaceReading(week, reading(['1', 2]), MONDAY + 2);
    expect(raceStandings(week)[0]!.score).toBe(4);
    week = recordRaceReading(week, reading(['1', 3]), MONDAY + 3);
    expect(raceStandings(week)[0]!.score).toBe(5);
  });

  it('starts a new week from last week’s last totals', () => {
    const last = recordRaceReading(newRaceWeek('playtime', MONDAY - WEEK_MS, null), reading(['7', 3600]), MONDAY - 1);
    let week = newRaceWeek('playtime', MONDAY, last);
    week = recordRaceReading(week, reading(['7', 5400]), MONDAY + 1);
    expect(raceStandings(week)).toEqual([{ id: '7', name: 'C7', score: 1800, at: MONDAY + 1 }]);
  });

  it('caps a week’s playtime at the length of a week', () => {
    let week = recordRaceReading(newRaceWeek('playtime', MONDAY, null), reading(['7', 0]), MONDAY);
    week = recordRaceReading(week, reading(['7', 10_000_000]), MONDAY + 1);
    expect(raceStandings(week)[0]!.score).toBe(604_800);
  });

  it('fixes the winners with the prizes set at closing time', () => {
    let week = recordRaceReading(newRaceWeek('pvp', MONDAY, null), reading(['1', 0], ['2', 0]), MONDAY);
    week = recordRaceReading(week, reading(['1', 4], ['2', 6]), MONDAY + 1);
    const closed = closeRaceWeek(week, ['300000'], MONDAY + WEEK_MS);
    expect(closed.closed!.winners).toEqual([
      { place: 1, id: '2', name: 'C2', score: 6, prize: '300000' },
      { place: 2, id: '1', name: 'C1', score: 4, prize: '0' },
    ]);
  });
});

describe('tickRace', () => {
  it('records readings, then closes the week after the grace period', async () => {
    mocks.request.mockResolvedValueOnce(combat([1, 'Feyd', 10], [2, 'Jamis', 5]));
    await tickRace('pvp', MONDAY + 60_000);
    mocks.request.mockResolvedValueOnce(combat([1, 'Feyd', 12], [2, 'Jamis', 9]));
    await tickRace('pvp', MONDAY + 120_000);
    const week = await loadRaceWeek('pvp', weekId(MONDAY));
    expect(raceStandings(week!).map((row) => [row.name, row.score])).toEqual([
      ['Jamis', 4],
      ['Feyd', 2],
    ]);

    mocks.request.mockResolvedValueOnce(combat([1, 'Feyd', 13], [2, 'Jamis', 9]));
    const early = await tickRace('pvp', MONDAY + WEEK_MS + 60_000);
    expect(early.closed).toBe(0);
    mocks.request.mockResolvedValueOnce(combat([1, 'Feyd', 13], [2, 'Jamis', 9]));
    const late = await tickRace('pvp', MONDAY + WEEK_MS + 16 * 60_000);
    expect(late.closed).toBe(1);
    const closed = await loadRaceWeek('pvp', weekId(MONDAY));
    expect(closed!.closed!.winners.map((winner) => [winner.name, winner.prize])).toEqual([
      ['Jamis', '300000'],
      ['Feyd', '150000'],
    ]);
    // Feyd's kill after the last reading of last week counts for the new week.
    const current = await loadRaceWeek('pvp', weekId(MONDAY + WEEK_MS));
    expect(raceStandings(current!).map((row) => [row.name, row.score])).toEqual([['Feyd', 1]]);
  });

  it('reports an unsupported Console without failing', async () => {
    mocks.request.mockResolvedValueOnce({ supported: false });
    expect(await tickRace('pvp', MONDAY)).toEqual({ recorded: 0, closed: 0, supported: false });
  });
});

describe('race prizes', () => {
  async function closedWeek() {
    mocks.request.mockResolvedValueOnce(combat([1, 'Feyd', 0], [2, 'Jamis', 0]));
    await tickRace('pvp', MONDAY);
    mocks.request.mockResolvedValueOnce(combat([1, 'Feyd', 2], [2, 'Jamis', 5]));
    await tickRace('pvp', MONDAY + 60_000);
    mocks.request.mockResolvedValue(combat([1, 'Feyd', 2], [2, 'Jamis', 5]));
    await tickRace('pvp', MONDAY + WEEK_MS + 20 * 60_000);
    return MONDAY + WEEK_MS + 30 * 60_000;
  }

  it('credits the prize to the winner’s bank exactly once', async () => {
    const now = await closedWeek();
    const week = weekId(MONDAY);
    expect(await racePrizesFor('pvp', new Set(['2']), now)).toEqual([
      { weekId: week, place: 1, amount: '300000', state: 'available' },
    ]);
    const result = await claimRacePrize({ board: 'pvp', week, owner: 'u1', ids: new Set(['2', '99']), now });
    expect(result).toEqual({ state: 'claimed', amount: '300000' });
    expect(mocks.vault).toHaveBeenCalledWith('u1', {
      type: 'credit_solaris',
      key: `race:pvp:${week}:1`,
      amount: 300000n,
      flow: 'race-prize',
    });
    await claimRacePrize({ board: 'pvp', week, owner: 'u1', ids: new Set(['2']), now });
    expect(mocks.vault).toHaveBeenCalledTimes(1);
    await expect(claimRacePrize({ board: 'pvp', week, owner: 'u2', ids: new Set(['2']), now })).rejects.toMatchObject({
      code: 'PRIZE_CONFLICT',
    });
    const last = await loadRaceWeek('pvp', week);
    expect(await racePayments('pvp', last!)).toEqual({ 1: 'paid', 2: 'waiting' });
  });

  it('refuses a character that did not win and a closed bank', async () => {
    const now = await closedWeek();
    const week = weekId(MONDAY);
    await expect(claimRacePrize({ board: 'pvp', week, owner: 'u1', ids: new Set(['5']), now })).rejects.toMatchObject({
      statusCode: 403,
    });
    mocks.env.BANK_ENABLED = false;
    await expect(claimRacePrize({ board: 'pvp', week, owner: 'u1', ids: new Set(['2']), now })).rejects.toMatchObject({
      code: 'FEATURE_DISABLED',
    });
    expect(mocks.vault).not.toHaveBeenCalled();
  });

  it('frees the prize again when the bank is full, and retries an interrupted credit for the same account', async () => {
    const now = await closedWeek();
    const week = weekId(MONDAY);
    mocks.vault.mockRejectedValueOnce(Object.assign(new Error('BALANCE_LIMIT'), { code: 'BALANCE_LIMIT' }));
    await expect(claimRacePrize({ board: 'pvp', week, owner: 'u1', ids: new Set(['2']), now })).rejects.toMatchObject({
      code: 'PRIZE_CONFLICT',
    });
    expect(await racePrizesFor('pvp', new Set(['2']), now)).toMatchObject([{ state: 'available' }]);

    mocks.vault.mockRejectedValueOnce(new Error('Redis went away'));
    await expect(claimRacePrize({ board: 'pvp', week, owner: 'u1', ids: new Set(['2']), now })).rejects.toThrow(
      'Redis',
    );
    await expect(claimRacePrize({ board: 'pvp', week, owner: 'u2', ids: new Set(['2']), now })).rejects.toMatchObject({
      code: 'PRIZE_CONFLICT',
    });
    expect(await claimRacePrize({ board: 'pvp', week, owner: 'u1', ids: new Set(['2']), now })).toMatchObject({
      state: 'claimed',
    });
  });
});
