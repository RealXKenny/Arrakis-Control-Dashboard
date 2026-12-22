import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

/**
 * Guild wars seasons (#130) on a real Redis: the season documents, the season index (a sorted set scored by month
 * start) and pruning to the newest 36 seasons. Week records come from an injected loader, so nothing reaches the
 * Console.
 */

vi.mock('../../src/lib/assert-server', () => ({}));
vi.mock('../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: vi.fn() }) }));

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let war: typeof import('../../src/features/guild-wars/server/war');
let seasons: typeof import('../../src/features/guild-wars/server/seasons');
let weekly: typeof import('../../src/features/solaris/server/weekly');

const JAN_4 = Date.UTC(2027, 0, 4, 5); // Monday 12:00 AM Eastern

beforeAll(async () => {
  direct = connectDirect(target);
  war = await import('../../src/features/guild-wars/server/war');
  seasons = await import('../../src/features/guild-wars/server/seasons');
  weekly = await import('../../src/features/solaris/server/weekly');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

/** A closed week in which Crimson Skies' only member gains `kills` kills and one death. */
function closedWeek(start: number, kills: number) {
  const roster = war.buildRoster([
    { id: 'g1', name: 'Crimson Skies', members: [{ player_id: '11', character_name: 'Feyd' }] },
  ]);
  let week = war.newGuildWarWeek(start, null, start);
  week = war.recordWarReading(
    week,
    { totals: new Map([['11', { name: 'Feyd', kills: 0, deaths: 0 }]]), kills: [] },
    roster,
    start + 1,
  );
  week = war.recordWarReading(
    week,
    { totals: new Map([['11', { name: 'Feyd', kills, deaths: 1 }]]), kills: [] },
    null,
    start + 3_600_000,
  );
  return war.closeGuildWarWeek(week, start + weekly.WEEK_MS + 20 * 60_000);
}

describe('guild wars seasons on Redis (#130)', () => {
  it('stores each season without expiry, indexes it by month start and folds each week once', async () => {
    const weeks = new Map(
      [0, 1, 2, 3, 4].map((index) => {
        const start = JAN_4 + index * weekly.WEEK_MS;
        return [weekly.weekId(start), closedWeek(start, index + 1)] as const;
      }),
    );
    const now = JAN_4 + 5 * weekly.WEEK_MS + 3_600_000;
    const load = async (id: string) => weeks.get(id) ?? null;
    expect(await seasons.foldClosedWeeks(now, load)).toBe(5);
    expect(await seasons.foldClosedWeeks(now, load)).toBe(0);

    expect(await direct.ttl('arrakis:guild-wars:season:2027-01')).toBe(-1);
    expect(await direct.zrange('arrakis:guild-wars:seasons', 0, -1, 'WITHSCORES')).toEqual([
      '2027-01',
      String(Date.UTC(2027, 0, 1)),
      '2027-02',
      String(Date.UTC(2027, 1, 1)),
    ]);
    expect(await seasons.listSeasons()).toEqual(['2027-02', '2027-01']);

    const january = await seasons.loadSeason('2027-01');
    expect(january?.weeks.map((week) => week.id)).toEqual(['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25']);
    expect(january?.guilds.g1).toEqual({ name: 'Crimson Skies', kills: 10, deaths: 4 });

    const response = await seasons.guildWarSeasons('2027-01', now);
    expect(response.seasons).toEqual(['2027-02', '2027-01']);
    expect(response.season).toMatchObject({ id: '2027-01', status: 'final' });
    expect(response.season?.standings[0]).toMatchObject({ guild: 'Crimson Skies', kills: 10, weeksWon: 4 });
    expect(JSON.stringify(response)).not.toContain('"11"');
  });

  it('keeps only the newest 36 seasons and deletes the records it drops', async () => {
    // 37 months of one week each, folded oldest first; the first Monday of each month starts its week.
    const weeks = new Map<string, ReturnType<typeof closedWeek>>();
    for (let month = 0; month < 37; month += 1) {
      const start = weekly.weekStart(Date.UTC(2024, month, 1, 12) + 6 * 86_400_000);
      weeks.set(weekly.weekId(start), closedWeek(start, 1));
    }
    for (const [id] of weeks) {
      const start = weekly.weekStart(Date.parse(`${id}T12:00:00Z`));
      await seasons.foldClosedWeeks(start + weekly.WEEK_MS + 3_600_000, async (requested) =>
        requested === id ? (weeks.get(id) ?? null) : null,
      );
    }
    const ids = await seasons.listSeasons();
    expect(ids).toHaveLength(36);
    expect(ids[0]).toBe('2027-01');
    expect(ids.at(-1)).toBe('2024-02');
    expect(await direct.exists('arrakis:guild-wars:season:2024-01')).toBe(0);
    expect(await direct.exists('arrakis:guild-wars:season:2024-02')).toBe(1);
  });
});
