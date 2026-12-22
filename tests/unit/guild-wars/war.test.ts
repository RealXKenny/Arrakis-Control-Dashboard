import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  request: vi.fn(),
  env: { LOG_LEVEL: 'FATAL', NODE_ENV: 'test' },
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => mocks.env }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));

import { formatKd } from '../../../src/features/guild-wars/model';
import {
  buildRoster,
  closeGuildWarWeek,
  guildWarsView,
  loadGuildWarWeek,
  newGuildWarWeek,
  parseWarReading,
  recordWarReading,
  resetGuildWarsForTests,
  tickGuildWars,
  warRivalries,
  warStandings,
  type WarCharacter,
  type WarKill,
  type WarReading,
} from '../../../src/features/guild-wars/server/war';
import { WEEK_MS, weekId } from '../../../src/features/solaris/server/weekly';

// Monday 2026-12-07 00:00 UTC.
const START = Date.UTC(2026, 11, 7, 5); // Monday 12:00 AM Eastern
const HOUR = 3_600_000;

const roster = buildRoster([
  {
    id: 'g1',
    name: 'Crimson Skies',
    members: [
      { player_id: '11', character_name: 'Feyd' },
      { controllerId: '12', character_name: 'Rabban' },
    ],
  },
  {
    id: 'g2',
    name: 'Sietch Tabr',
    members: [
      { player_id: '21', character_name: 'Jamis' },
      { player_id: '22', character_name: 'Stilgar' },
    ],
  },
]);

function reading(totals: Record<string, [string, number, number]>, kills: WarKill[] = []): WarReading {
  return {
    totals: new Map<string, WarCharacter>(
      Object.entries(totals).map(([id, [name, k, d]]) => [id, { name, kills: k, deaths: d }]),
    ),
    kills,
  };
}

describe('guild wars readings', () => {
  it('parses totals per controller id and the kill feed, and refuses a malformed board', () => {
    const parsed = parseWarReading({
      leaderboard: [
        { controllerId: '11', name: 'Feyd', kills: 4, deaths: 1 },
        { controllerId: 'x', name: 'Nobody', kills: 9, deaths: 9 },
      ],
      recentKills: [
        { time: '2026-12-08T10:00:00Z', killer: 'Feyd', victim: 'Jamis' },
        { time: 'never', killer: 'Feyd', victim: 'Jamis' },
        { time: '2026-12-08T10:00:00Z', killer: 'Unknown Player', victim: 'Jamis' },
      ],
    });
    expect([...parsed!.totals]).toEqual([['11', { name: 'Feyd', kills: 4, deaths: 1 }]]);
    expect(parsed!.kills).toEqual([{ at: Date.parse('2026-12-08T10:00:00Z'), killer: 'Feyd', victim: 'Jamis' }]);
    expect(parseWarReading({ supported: false, leaderboard: [] })).toBeNull();
    expect(() => parseWarReading({ leaderboard: [{ controllerId: '11', kills: -1, deaths: 0 }] })).toThrow();
    expect(() => parseWarReading(null)).toThrow();
  });

  it('maps roster members by every id and by unique name only', () => {
    expect(roster.ids).toMatchObject({ '11': 'g1', '12': 'g1', '21': 'g2' });
    expect(roster.members.feyd).toBe('g1');
    const shared = buildRoster([
      { id: 'a', name: 'A', members: [{ character_name: 'Twin' }] },
      { id: 'b', name: 'B', members: [{ character_name: 'twin' }] },
    ]);
    expect(shared.members.twin).toBe('');
  });
});

describe('guild wars scoring', () => {
  it('credits kill and death growth to each member’s guild, never the first reading', () => {
    let week = newGuildWarWeek(START, null, START);
    week = recordWarReading(week, reading({ '11': ['Feyd', 10, 2], '21': ['Jamis', 3, 5] }), roster, START + HOUR);
    expect(warStandings(week)).toEqual([]);
    week = recordWarReading(
      week,
      reading({ '11': ['Feyd', 13, 2], '12': ['Rabban', 1, 0], '21': ['Jamis', 4, 8] }),
      null,
      START + 2 * HOUR,
    );
    week = recordWarReading(week, reading({ '12': ['Rabban', 2, 1] }), null, START + 3 * HOUR);
    const rows = warStandings(week);
    expect(rows.map(({ guild, kills, deaths, fighters, mvp }) => ({ guild, kills, deaths, fighters, mvp }))).toEqual([
      { guild: 'Crimson Skies', kills: 4, deaths: 1, fighters: 2, mvp: 'Feyd' },
      { guild: 'Sietch Tabr', kills: 1, deaths: 3, fighters: 1, mvp: 'Jamis' },
    ]);
  });

  it('matches by name when the roster lists another id, and skips characters in no guild', () => {
    let week = newGuildWarWeek(START, null, START);
    week = recordWarReading(week, reading({ '99': ['Stilgar', 0, 0], '98': ['Loner', 0, 0] }), roster, START + 1);
    week = recordWarReading(week, reading({ '99': ['Stilgar', 2, 0], '98': ['Loner', 5, 0] }), null, START + 2);
    expect(warStandings(week).map((row) => [row.guild, row.kills])).toEqual([['Sietch Tabr', 2]]);
  });

  it('keeps what a guild earned when the Console resets its history', () => {
    let week = newGuildWarWeek(START, null, START);
    week = recordWarReading(week, reading({ '11': ['Feyd', 5, 0] }), roster, START + 1);
    week = recordWarReading(week, reading({ '11': ['Feyd', 8, 0] }), null, START + 2);
    week = recordWarReading(week, reading({ '11': ['Feyd', 1, 0] }), null, START + 3);
    week = recordWarReading(week, reading({ '11': ['Feyd', 2, 0] }), null, START + 4);
    expect(warStandings(week)[0]).toMatchObject({ kills: 4 });
  });

  it('counts rivalries from the kill feed once, between two different guilds only', () => {
    let week = newGuildWarWeek(START, null, START);
    const at = START + HOUR;
    const feed: WarKill[] = [
      { at, killer: 'Feyd', victim: 'Jamis' },
      { at: at + 1, killer: 'Jamis', victim: 'Rabban' },
      { at: at + 2, killer: 'feyd', victim: 'Stilgar' },
      { at: at + 3, killer: 'Feyd', victim: 'Rabban' },
      { at: at + 4, killer: 'Feyd', victim: 'Loner' },
      { at: START - 1, killer: 'Feyd', victim: 'Jamis' },
    ];
    week = recordWarReading(week, reading({}, feed), roster, at + 10);
    week = recordWarReading(week, reading({}, feed), null, at + 20);
    expect(week.seenKills).toHaveLength(5);
    // Rivalry names come from the roster when neither guild has a standing yet.
    expect(warRivalries(week)).toEqual([{ guilds: ['Crimson Skies', 'Sietch Tabr'], kills: [2, 1] }]);
  });

  it('ignores feed kills from before the very first reading', () => {
    let week = newGuildWarWeek(START, null, START + 2 * HOUR);
    week = recordWarReading(
      week,
      reading({}, [{ at: START + HOUR, killer: 'Feyd', victim: 'Jamis' }]),
      roster,
      START + 3 * HOUR,
    );
    expect(warRivalries(week)).toEqual([]);
  });

  it('starts a new week from last week’s totals and closes the top three guilds with kills', () => {
    let week = newGuildWarWeek(START, null, START);
    week = recordWarReading(week, reading({ '11': ['Feyd', 1, 0], '21': ['Jamis', 1, 0] }), roster, START + 1);
    week = recordWarReading(week, reading({ '11': ['Feyd', 3, 0], '21': ['Jamis', 1, 4] }), null, START + 2);
    const closed = closeGuildWarWeek(week, START + WEEK_MS);
    expect(closed.closed?.winners).toEqual([{ place: 1, guildId: 'g1', guild: 'Crimson Skies', kills: 2, deaths: 0 }]);
    const next = newGuildWarWeek(START + WEEK_MS, closed, START + WEEK_MS);
    expect(next.characters['11']).toEqual({ name: 'Feyd', kills: 3, deaths: 0 });
    expect(next.roster).toEqual(roster);
    expect(next.guilds).toEqual({});
  });

  it('formats K/D', () => {
    expect(formatKd(3, 0)).toBe('3.00');
    expect(formatKd(5, 2)).toBe('2.50');
  });
});

describe('guild wars worker', () => {
  beforeEach(() => {
    resetGuildWarsForTests();
    mocks.request.mockReset();
  });

  function console(combat: () => unknown, failRoster = false) {
    mocks.request.mockImplementation(async (_method: string, path: string) => {
      if (path === '/api/players/combat') return combat();
      if (failRoster) throw new Error('down');
      if (path === '/api/guilds')
        return {
          rows: [
            { id: 'g1', name: 'Crimson Skies' },
            { id: 'g2', name: 'Sietch Tabr' },
          ],
        };
      if (path === '/api/guilds/g1/members') return { rows: [{ player_id: '11', character_name: 'Feyd' }] };
      if (path === '/api/guilds/g2/members') return { rows: [{ player_id: '21', character_name: 'Jamis' }] };
      throw new Error(`unexpected ${path}`);
    });
  }

  it('records readings, re-reads rosters every 15 minutes and serves names only', async () => {
    let kills = 2;
    console(() => ({
      leaderboard: [
        { controllerId: '11', name: 'Feyd', kills, deaths: 0 },
        { controllerId: '21', name: 'Jamis', kills: 0, deaths: kills },
      ],
      recentKills: [],
    }));
    expect(await tickGuildWars(START + HOUR)).toMatchObject({ recorded: 2, roster: true, supported: true });
    kills = 5;
    expect(await tickGuildWars(START + HOUR + 5 * 60_000)).toMatchObject({ roster: false });
    const view = await guildWarsView(START + 2 * HOUR);
    expect(view.week.standings).toEqual([
      { rank: 1, guild: 'Crimson Skies', kills: 3, deaths: 0, fighters: 1, mvp: 'Feyd' },
      { rank: 2, guild: 'Sietch Tabr', kills: 0, deaths: 3, fighters: 0, mvp: null },
    ]);
    expect(JSON.stringify(view)).not.toMatch(/"11"|"21"|g1|g2/);
  });

  it('keeps the last good roster when a roster read fails', async () => {
    console(() => ({ leaderboard: [{ controllerId: '11', name: 'Feyd', kills: 1, deaths: 0 }] }));
    await tickGuildWars(START + HOUR);
    console(() => ({ leaderboard: [{ controllerId: '11', name: 'Feyd', kills: 4, deaths: 0 }] }), true);
    expect(await tickGuildWars(START + 2 * HOUR)).toMatchObject({ roster: false, supported: true });
    expect((await guildWarsView(START + 2 * HOUR)).week.standings[0]).toMatchObject({
      guild: 'Crimson Skies',
      kills: 3,
    });
  });

  it('says so when the Console does not record combat, and closes last week after the grace period', async () => {
    console(() => ({ supported: false, leaderboard: [] }));
    expect(await tickGuildWars(START + HOUR)).toMatchObject({ supported: false });
    expect((await guildWarsView(START + HOUR)).supported).toBe(false);

    console(() => ({ leaderboard: [{ controllerId: '11', name: 'Feyd', kills: 1, deaths: 0 }] }));
    await tickGuildWars(START + 2 * HOUR);
    console(() => ({ leaderboard: [{ controllerId: '11', name: 'Feyd', kills: 6, deaths: 0 }] }));
    await tickGuildWars(START + 3 * HOUR);
    expect((await guildWarsView(START + 3 * HOUR)).supported).toBe(true);
    await tickGuildWars(START + WEEK_MS + 5 * 60_000);
    expect((await loadGuildWarWeek(weekId(START)))?.closed).toBeNull();
    await tickGuildWars(START + WEEK_MS + 20 * 60_000);
    const view = await guildWarsView(START + WEEK_MS + HOUR);
    expect(view.last).toEqual({
      id: weekId(START),
      winners: [{ place: 1, guild: 'Crimson Skies', kills: 5, deaths: 0 }],
    });
  });
});
