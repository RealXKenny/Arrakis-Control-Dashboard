import { Cluster, type Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);

let direct: Redis | Cluster;
let board: typeof import('../../src/features/guild-leaderboards/server/board');
const masters = () => (direct instanceof Cluster ? direct.nodes('master') : [direct]);

// Monday 2027-03-08 00:00 UTC, and Wednesday of that week.
const START = Date.UTC(2027, 2, 8);
const NOW = START + 2 * 86_400_000 + 3_600_000;
const CURRENT = '2027-03-08';
const LAST = '2027-03-01';
const roster = {
  names: { g1: 'Crimson Skies', g2: 'Sand Riders' },
  ids: { '11': 'g1', '12': 'g1', '21': 'g2' },
  members: {},
};

beforeAll(async () => {
  direct = connectDirect(target);
  board = await import('../../src/features/guild-leaderboards/server/board');
});
beforeEach(async () => {
  await Promise.all(masters().map((node) => node.flushdb()));
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

/** Writes the records other workers keep, in the exact keys and shapes they use. */
async function seed() {
  await direct.set(
    `arrakis:guild-wars:${CURRENT}`,
    JSON.stringify({
      v: 1,
      id: CURRENT,
      startsAt: START,
      endsAt: START + 7 * 86_400_000,
      latestAt: NOW,
      feedFrom: START,
      characters: {},
      guilds: {},
      rivalries: {},
      seenKills: [],
      roster,
      rosterAt: NOW,
      closed: null,
    }),
  );
  await direct.set(
    `arrakis:solaris:weekly:${CURRENT}`,
    JSON.stringify({
      v: 1,
      id: CURRENT,
      startsAt: START,
      endsAt: START + 7 * 86_400_000,
      latestAt: NOW,
      closed: null,
      baseline: { '11': '90071992547409910', '21': '10' },
      latest: { '11': { name: 'Feyd', balance: '90071992547410910' }, '21': { name: 'Stilgar', balance: '30' } },
    }),
  );
  await direct.set(
    `arrakis:races:pvp:${CURRENT}`,
    JSON.stringify({
      v: 1,
      board: 'pvp',
      id: CURRENT,
      startsAt: START,
      endsAt: START + 7 * 86_400_000,
      latestAt: NOW,
      closed: null,
      characters: { '12': { name: 'Feyd', base: 5, value: 9, at: NOW } },
    }),
  );
  const dungeon = (id: string, runs: number, closed: boolean) =>
    JSON.stringify({
      v: 1,
      id,
      startsAt: 0,
      endsAt: 0,
      mark: '1',
      latestAt: NOW,
      scores: { '21': { name: 'Stilgar', runs, at: NOW } },
      closed: closed ? { at: NOW, winners: [] } : null,
    });
  await direct.set(`arrakis:dungeons:weekly:${CURRENT}`, dungeon(CURRENT, 2, false));
  await direct.set(`arrakis:dungeons:weekly:${LAST}`, dungeon(LAST, 6, true));
}

describe('guild leaderboards (#149) against a real Redis', () => {
  it('builds both boards from the other workers’ records and keeps the dungeon tally across runs', async () => {
    await seed();
    expect(await board.tickGuildLeaderboards(NOW)).toEqual({
      weeklyGuilds: 2,
      allGuilds: 2,
      rosterReady: 1,
      folded: 1,
    });
    const view = await board.guildBoardsView(NOW);
    expect(view.weekly.weekId).toBe(CURRENT);
    expect(view.weekly.rows.find((row) => row.guildId === 'g1')).toMatchObject({ solaris: '1000', kills: 4 });
    expect(view.all.rows.find((row) => row.guildId === 'g1')).toMatchObject({ solaris: '90071992547410910', kills: 9 });
    expect(view.all.rows.find((row) => row.guildId === 'g2')).toMatchObject({ dungeons: 8 });

    // The tally has no expiry; the view does.
    expect(await direct.pttl('arrakis:guild-boards:dungeon-runs')).toBe(-1);
    expect(await direct.pttl('arrakis:guild-boards:view')).toBeGreaterThan(0);

    // Last week's record expires later; the tally still remembers its runs, and a rerun never adds them twice.
    await direct.del(`arrakis:dungeons:weekly:${LAST}`);
    expect((await board.tickGuildLeaderboards(NOW)).folded).toBe(0);
    expect((await board.guildStanding('g2', NOW)).all).toMatchObject({ dungeons: 8 });
  });

  it('reads a damaged view as an empty board instead of failing the page', async () => {
    await direct.set('arrakis:guild-boards:view', JSON.stringify({ weekly: { rows: [{ rank: 'x' }] }, all: {} }));
    const view = await board.guildBoardsView(NOW);
    expect(view).toMatchObject({ updatedAt: null, weekly: { rows: [] }, all: { rows: [] } });
  });
});
