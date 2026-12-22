import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  env: { LOG_LEVEL: 'FATAL', NODE_ENV: 'test' },
  war: new Map<string, unknown>(),
  solaris: new Map<string, unknown>(),
  credits: new Map<string, Record<string, string>>(),
  races: new Map<string, unknown>(),
  dungeons: new Map<string, unknown>(),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => mocks.env }));
vi.mock('../../../src/features/guild-wars/server/war', () => ({
  loadGuildWarWeek: async (id: string) => mocks.war.get(id) ?? null,
}));
vi.mock('../../../src/features/dungeons/server/weekly', () => ({
  loadDungeonWeek: async (id: string) => mocks.dungeons.get(id) ?? null,
}));
vi.mock('../../../src/features/weekly-races/server/race', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../src/features/weekly-races/server/race')>()),
  loadRaceWeek: async (board: string, id: string) => mocks.races.get(`${board}:${id}`) ?? null,
}));
vi.mock('../../../src/features/solaris/server/weekly', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../src/features/solaris/server/weekly')>()),
  loadWeek: async (id: string) => mocks.solaris.get(id) ?? null,
  loadCredits: async (id: string) => mocks.credits.get(id) ?? {},
}));

import {
  rankGuilds,
  formatPlaytime,
  formatSolaris,
  type GuildTotals,
} from '../../../src/features/guild-leaderboards/model';
import {
  allTimeDungeonRuns,
  combineGuildTotals,
  foldDungeonWeek,
  guildBoardsView,
  guildStanding,
  resetGuildLeaderboardsForTests,
  tickGuildLeaderboards,
  type DungeonTally,
} from '../../../src/features/guild-leaderboards/server/board';
import type { GuildRoster } from '../../../src/features/guild-wars/server/war';
import type { DungeonWeek } from '../../../src/features/dungeons/server/weekly';
import { WEEK_MS, weekId } from '../../../src/features/solaris/server/weekly';

// Monday 2026-12-07 00:00 UTC.
const START = Date.UTC(2026, 11, 7, 5); // Monday 12:00 AM Eastern
const NOW = START + 2 * 86_400_000;
const CURRENT = weekId(START);
const LAST = weekId(START - WEEK_MS);

const roster: GuildRoster = {
  names: { g1: 'Crimson Skies', g2: 'Sand Riders', g3: 'Quiet Guild' },
  // 11/21 are actor ids, 12/22 controller ids of the same two characters (PvP is keyed by controller id).
  ids: { '11': 'g1', '12': 'g1', '21': 'g2', '22': 'g2' },
  members: { feyd: 'g1', stilgar: 'g2', twin: '' },
};

function totals(partial: Partial<GuildTotals> & { guildId: string }): GuildTotals {
  return { guild: partial.guildId, solaris: 0n, playtime: 0, kills: 0, dungeons: 0, members: 1, ...partial };
}

function dungeonWeek(id: string, scores: Record<string, [string, number]>, closed: boolean): DungeonWeek {
  return {
    v: 1,
    id,
    startsAt: 0,
    endsAt: 0,
    mark: null,
    latestAt: 0,
    scores: Object.fromEntries(Object.entries(scores).map(([key, [name, runs]]) => [key, { name, runs, at: 1 }])),
    closed: closed ? { at: 1, winners: [] } : null,
  };
}

describe('rankGuilds', () => {
  it('gives the leader of each category 25 points and everyone else their share', () => {
    const rows = rankGuilds([
      totals({ guildId: 'a', solaris: 1_000n, playtime: 100, kills: 10, dungeons: 4 }),
      totals({ guildId: 'b', solaris: 500n, playtime: 100, kills: 0, dungeons: 2 }),
    ]);
    expect(rows.map((row) => [row.guildId, row.rank, row.score])).toEqual([
      ['a', 1, 100],
      ['b', 2, 12.5 + 25 + 0 + 12.5],
    ]);
    expect(rows[0]!.solaris).toBe('1000');
  });

  it('handles Solaris beyond the safe integer range and drops guilds with nothing', () => {
    const huge = 10n ** 25n;
    const rows = rankGuilds([
      totals({ guildId: 'a', solaris: huge }),
      totals({ guildId: 'b', solaris: huge / 4n }),
      totals({ guildId: 'c' }),
    ]);
    expect(rows.map((row) => [row.guildId, row.score, row.solaris])).toEqual([
      ['a', 25, huge.toString()],
      ['b', 6.3, (huge / 4n).toString()],
    ]);
  });

  it('breaks equal scores by Solaris, then the other totals, then name, whatever the input order', () => {
    const input = [
      totals({ guildId: 'z', guild: 'Zeta', kills: 5 }),
      totals({ guildId: 'y', guild: 'Alpha', kills: 5 }),
    ];
    expect(rankGuilds(input).map((row) => row.guild)).toEqual(['Alpha', 'Zeta']);
    expect(rankGuilds([...input].reverse()).map((row) => row.guild)).toEqual(['Alpha', 'Zeta']);
  });

  it('formats playtime and Solaris', () => {
    expect(formatPlaytime(3_600 * 1_234 + 65)).toBe('1,234h 1m');
    expect(formatPlaytime(59)).toBe('0m');
    expect(formatSolaris('12345678901234567890')).toBe('12,345,678,901,234,567,890');
  });
});

describe('combineGuildTotals', () => {
  it('adds characters to guilds by id, else by a name one guild lists, and counts each member once', () => {
    const result = combineGuildTotals(
      {
        solaris: [
          { id: '11', name: 'Feyd', amount: 1_000n },
          { id: '21', name: 'Stilgar', amount: 300n },
          { id: '99', name: 'Twin', amount: 5_000n }, // name two guilds share: nobody's
          { id: '98', name: 'Loner', amount: 7_000n }, // in no guild
        ],
        playtime: [{ id: '11', name: 'Feyd', amount: 60 }],
        kills: [
          { id: '12', name: 'Feyd', amount: 3 },
          { id: '77', name: 'stilgar', amount: 2 }, // unknown id, name match (case-insensitive)
        ],
        dungeons: [{ id: '21', name: 'Stilgar', amount: 0 }],
      },
      roster,
    );
    const byId = Object.fromEntries(result.map((row) => [row.guildId, row]));
    expect(Object.keys(byId).sort()).toEqual(['g1', 'g2']);
    expect(byId.g1).toMatchObject({ guild: 'Crimson Skies', solaris: 1_000n, playtime: 60, kills: 3, members: 1 });
    expect(byId.g2).toMatchObject({ solaris: 300n, kills: 2, dungeons: 0, members: 1 });
  });
});

describe('dungeon tally', () => {
  it('folds each closed week once and never an open one', () => {
    const empty: DungeonTally = { v: 1, folded: [], runs: {} };
    const closed = dungeonWeek('2026-11-30', { '11': ['Feyd', 3] }, true);
    const open = dungeonWeek('2026-12-07', { '11': ['Feyd', 2] }, false);
    const once = foldDungeonWeek(empty, closed);
    expect(once.runs['11']).toEqual({ name: 'Feyd', runs: 3 });
    expect(foldDungeonWeek(once, closed)).toBe(once);
    expect(foldDungeonWeek(once, open)).toBe(once);
    // All time = tally + weeks not in it yet; a folded week is not counted twice.
    expect(allTimeDungeonRuns(once, [open, closed])).toEqual([{ id: '11', name: 'Feyd', amount: 5 }]);
  });
});

describe('tickGuildLeaderboards', () => {
  beforeEach(() => {
    resetGuildLeaderboardsForTests();
    for (const map of [mocks.war, mocks.solaris, mocks.credits, mocks.races, mocks.dungeons]) map.clear();
  });

  it('shows an empty board until the guild rosters have been read', async () => {
    const result = await tickGuildLeaderboards(NOW);
    expect(result).toMatchObject({ rosterReady: 0, weeklyGuilds: 0 });
    const view = await guildBoardsView(NOW);
    expect(view).toMatchObject({ rosterReady: false, updatedAt: NOW, weekly: { weekId: CURRENT, rows: [] } });
  });

  it('builds weekly and all-time boards from the other workers’ records', async () => {
    mocks.war.set(CURRENT, { roster });
    mocks.solaris.set(CURRENT, {
      baseline: { '11': '1000', '21': '500' },
      latest: { '11': { name: 'Feyd', balance: '1600' }, '21': { name: 'Stilgar', balance: '600' } },
    });
    mocks.credits.set(CURRENT, { '11': '100' }); // a prize paid this week is not a gain
    mocks.races.set(`pvp:${CURRENT}`, {
      board: 'pvp',
      characters: {
        '12': { name: 'Feyd', base: 10, value: 14, at: 1 },
        '22': { name: 'Stilgar', base: 0, value: 1, at: 1 },
      },
    });
    mocks.races.set(`playtime:${CURRENT}`, {
      board: 'playtime',
      characters: { '11': { name: 'Feyd', base: 3_600, value: 7_200, at: 1 } },
    });
    mocks.dungeons.set(CURRENT, dungeonWeek(CURRENT, { '21': ['Stilgar', 2] }, false));
    mocks.dungeons.set(LAST, dungeonWeek(LAST, { '11': ['Feyd', 5] }, true));

    const result = await tickGuildLeaderboards(NOW);
    expect(result).toEqual({ weeklyGuilds: 2, allGuilds: 2, rosterReady: 1, folded: 1 });

    const view = await guildBoardsView(NOW);
    const weekly = Object.fromEntries(view.weekly.rows.map((row) => [row.guildId, row]));
    expect(weekly.g1).toMatchObject({ solaris: '500', kills: 4, playtime: 3_600, dungeons: 0, members: 1 });
    expect(weekly.g2).toMatchObject({ solaris: '100', kills: 1, playtime: 0, dungeons: 2 });
    const all = Object.fromEntries(view.all.rows.map((row) => [row.guildId, row]));
    expect(all.g1).toMatchObject({ solaris: '1600', kills: 14, playtime: 7_200, dungeons: 5 });
    expect(all.g2).toMatchObject({ solaris: '600', kills: 1, dungeons: 2 });
    expect(view.all.rows[0]!.guildId).toBe('g1');

    // The second run folds nothing new and still counts last week's runs once.
    expect((await tickGuildLeaderboards(NOW)).folded).toBe(0);
    expect((await guildStanding('g1', NOW)).all).toMatchObject({ dungeons: 5 });
    expect((await guildStanding('nope', NOW)).weekly).toBeNull();
  });

  it('never shows last week’s weekly totals as this week’s', async () => {
    mocks.war.set(CURRENT, { roster });
    mocks.races.set(`pvp:${CURRENT}`, {
      board: 'pvp',
      characters: { '12': { name: 'Feyd', base: 0, value: 4, at: 1 } },
    });
    await tickGuildLeaderboards(NOW);
    const nextWeek = await guildBoardsView(START + WEEK_MS + 60_000);
    expect(nextWeek.weekly).toEqual({ weekId: weekId(START + WEEK_MS), rows: [], guilds: 0 });
    expect(nextWeek.all.rows).toHaveLength(1);
  });
});
