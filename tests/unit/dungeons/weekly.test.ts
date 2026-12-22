import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  request: vi.fn(),
  prizes: '300000,150000',
  getBalance: vi.fn(),
  adjust: vi.fn(),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: vi.fn(async () => undefined) }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test', DUNGEON_WEEKLY_PRIZES: mocks.prizes }),
}));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/features/casino/server/console-gateway', () => ({
  consoleGateway: { getBalance: mocks.getBalance, adjust: mocks.adjust },
  isOffline: (value: unknown) => typeof value === 'string' && value.toLowerCase() === 'offline',
}));
vi.mock('../../../src/features/seasons/server/delivery-gateway', () => ({ deliveryAvailable: () => true }));

import {
  dungeonStandings,
  loadDungeonWeek,
  parseRunsForCounting,
  publicDungeonStandings,
  resetDungeonWeeklyForTests,
  tickDungeonWeekly,
} from '../../../src/features/dungeons/server/weekly';
import { WEEK_MS, loadCredits, weekId, weekStart } from '../../../src/features/solaris/server/weekly';
import { autoPayPrizes, claimPrize, prizesFor, resetPrizesForTests } from '../../../src/features/solaris/server/prizes';
import { resetPrizeAmountsForTests } from '../../../src/features/race-prizes/server/store';

const MONDAY = Date.UTC(2026, 10, 23, 5); // Monday 12:00 AM Eastern
type Member = [actorId: number | null, name: string | null];
const run = (completionId: number, ...party: Member[]) => ({
  completionId,
  dungeonId: 'DA_Dgn_089_Radiation',
  difficulty: 2,
  durationMs: 600_000,
  playerCount: party.length,
  party: party.map(([actorId, characterName]) => ({ controllerId: 'c', actorId, characterName })),
});
let runs: ReturnType<typeof run>[] = [];
let onlineRows: Array<Record<string, unknown>> = [];
beforeEach(() => {
  resetPrizeAmountsForTests();
  resetDungeonWeeklyForTests();
  resetPrizesForTests();
  mocks.getBalance.mockReset();
  mocks.adjust.mockReset();
  mocks.prizes = '300000,150000';
  runs = [];
  onlineRows = [];
  mocks.request.mockReset();
  mocks.request.mockImplementation(async (_m: string, route: string, opts?: { query?: Record<string, number> }) => {
    if (route === '/api/players') return { rows: onlineRows, totalCount: onlineRows.length };
    const own = /^\/api\/players\/(\d+)$/.exec(route)?.[1];
    if (own) {
      const listed = onlineRows.find((row) => String(row.actor_id) === own);
      return { player: { online_status: listed ? (listed.online_status ?? 'Online') : 'Offline' } };
    }
    if (route !== '/api/dungeons/runs') throw new Error(route);
    const page = opts?.query?.page ?? 0;
    const size = opts?.query?.pageSize ?? 50;
    const newest = [...runs].reverse();
    return {
      page,
      pageSize: size,
      totalCount: newest.length,
      totalRuns: newest.length,
      runs: newest.slice(page * size, page * size + size),
    };
  });
});

const CHANI: Member = [501, 'Chani'];
const STILGAR: Member = [502, 'Stilgar'];
const JAMIS: Member = [503, 'Jamis'];

describe('dungeon runs parsing', () => {
  it('keeps actor ids for counting and skips seats without one', () => {
    expect(parseRunsForCounting({ runs: [run(7, CHANI, [null, null], CHANI)] })).toEqual([
      { completionId: '7', party: [{ id: '501', name: 'Chani' }] },
    ]);
    expect(parseRunsForCounting({ capabilities: { dungeons: false }, rows: [] })).toBeNull();
    expect(() => parseRunsForCounting({ runs: [{ completionId: 'x' }] })).toThrow();
  });
});

describe('weekly dungeon runs', () => {
  it('counts only runs completed after the first reading, per character, and closes the week with prizes', async () => {
    runs = [run(1, CHANI), run(2, STILGAR)];
    await tickDungeonWeekly(MONDAY + 60_000);
    // History from before the feature never counts.
    expect(dungeonStandings((await loadDungeonWeek('2026-11-23'))!)).toEqual([]);

    runs.push(run(3, CHANI, STILGAR), run(4, STILGAR));
    expect(await tickDungeonWeekly(MONDAY + 120_000)).toMatchObject({ counted: 2 });
    runs.push(run(5, CHANI), run(6, JAMIS));
    await tickDungeonWeekly(MONDAY + 180_000);
    // Nothing new: nothing changes.
    expect(await tickDungeonWeekly(MONDAY + 240_000)).toMatchObject({ counted: 0 });

    const week = (await loadDungeonWeek('2026-11-23'))!;
    // Chani and Stilgar both have 2; Stilgar reached 2 first (tick 2), so ranks higher.
    expect(publicDungeonStandings(dungeonStandings(week))).toEqual([
      { rank: 1, name: 'Stilgar', runs: 2 },
      { rank: 2, name: 'Chani', runs: 2 },
      { rank: 3, name: 'Jamis', runs: 1 },
    ]);
    expect(JSON.stringify(publicDungeonStandings(dungeonStandings(week)))).not.toContain('50');

    // Next week: last week closes after its grace period; new runs go to the new week.
    const next = MONDAY + WEEK_MS;
    runs.push(run(7, JAMIS));
    expect(await tickDungeonWeekly(next + 20 * 60_000)).toMatchObject({ closed: 1, counted: 1 });
    expect((await loadDungeonWeek('2026-11-23'))!.closed!.winners).toEqual([
      { place: 1, id: '502', name: 'Stilgar', runs: 2, prize: '300000' },
      { place: 2, id: '501', name: 'Chani', runs: 2, prize: '150000' },
      { place: 3, id: '503', name: 'Jamis', runs: 1, prize: '0' },
    ]);
    expect(dungeonStandings((await loadDungeonWeek(weekId(next)))!)).toMatchObject([{ id: '503', runs: 1 }]);
  });

  it('reads more than one page when many runs arrived since the last tick', async () => {
    runs = [run(1, CHANI)];
    await tickDungeonWeekly(MONDAY + 60_000);
    for (let id = 2; id <= 251; id++) runs.push(run(id, CHANI));
    expect(await tickDungeonWeekly(MONDAY + 120_000)).toMatchObject({ counted: 250 });
    expect(dungeonStandings((await loadDungeonWeek('2026-11-23'))!)[0]).toMatchObject({ runs: 250 });
  });

  it('pays dungeon prizes in Solaris, automatically or on collect, and never as Solaris weekly gain', async () => {
    runs = [run(1, CHANI)];
    await tickDungeonWeekly(MONDAY + 60_000);
    runs.push(run(2, CHANI), run(3, STILGAR));
    await tickDungeonWeekly(MONDAY + 120_000);
    await tickDungeonWeekly(MONDAY + WEEK_MS + 20 * 60_000);
    const later = MONDAY + WEEK_MS + 30 * 60_000;

    onlineRows = [{ actor_id: 502, online_status: 'Online' }];
    mocks.getBalance.mockResolvedValue(1_000n);
    mocks.adjust.mockResolvedValue('applied');
    expect(await autoPayPrizes('dungeons', later)).toEqual({ paid: 1, waiting: 1 });
    expect(mocks.adjust).toHaveBeenCalledWith('501', 300_000n, 301_000n);
    expect((await loadCredits(weekId(weekStart(Date.now()))))['501']).toBe('300000');

    // Stilgar logs out and collects it himself; the worker then has nothing left to pay.
    expect(await prizesFor('502', later, 'dungeons')).toMatchObject([{ amount: '150000', state: 'available' }]);
    expect(await claimPrize('2026-11-23', { pawnId: '502', onlineStatus: 'Offline' }, 'u', later, 'dungeons')).toEqual({
      state: 'claimed',
      amount: '150000',
    });
    onlineRows = [];
    expect(await autoPayPrizes('dungeons', later + 60_000)).toEqual({ paid: 0, waiting: 0 });
    expect(mocks.adjust).toHaveBeenCalledTimes(2);
    // A dungeon prize is a different prize from the Solaris one for the same week.
    expect(await prizesFor('501', later, 'solaris')).toEqual([]);
  });
});
