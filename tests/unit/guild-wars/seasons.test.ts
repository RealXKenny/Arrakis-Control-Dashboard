import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test' }) }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: vi.fn() }) }));

import {
  buildRoster,
  closeGuildWarWeek,
  newGuildWarWeek,
  recordWarReading,
  type GuildWarWeek,
  type WarCharacter,
} from '../../../src/features/guild-wars/server/war';
import {
  foldClosedWeeks,
  foldWeekIntoSeason,
  guildWarSeasons,
  resetGuildWarSeasonsForTests,
  seasonFinal,
  seasonView,
} from '../../../src/features/guild-wars/server/seasons';
import { isSeasonId, seasonOfWeek, weekMoves } from '../../../src/features/guild-wars/seasons';
import { WEEK_MS, weekId } from '../../../src/features/solaris/server/weekly';

/** Guild wars seasons (#130): monthly season records built from closed weeks. */

// Mondays: 2027-01-04, -11, -18, -25 are January's weeks; 2027-02-01 starts February's.
const JAN_4 = Date.UTC(2027, 0, 4, 5);
const roster = buildRoster([
  { id: 'g1', name: 'Crimson Skies', members: [{ player_id: '11', character_name: 'Feyd' }] },
  { id: 'g2', name: 'Sietch Tabr', members: [{ player_id: '21', character_name: 'Jamis' }] },
  { id: 'g3', name: 'House Vernius', members: [{ player_id: '31', character_name: 'Rhombur' }] },
]);
const totals = (entries: Record<string, [string, number, number]>) =>
  new Map<string, WarCharacter>(
    Object.entries(entries).map(([id, [name, kills, deaths]]) => [id, { name, kills, deaths }]),
  );

/** A closed week where each character gains the given kills/deaths, starting from zero. */
function closedWeek(start: number, gains: Record<string, [string, number, number]>): GuildWarWeek {
  let week = newGuildWarWeek(start, null, start);
  const zero = Object.fromEntries(
    Object.entries(gains).map(([id, [name]]) => [id, [name, 0, 0] as [string, number, number]]),
  );
  week = recordWarReading(week, { totals: totals(zero), kills: [] }, roster, start + 1);
  week = recordWarReading(
    week,
    { totals: totals(gains), kills: [{ at: start + 3_600_000, killer: 'Feyd', victim: 'Jamis' }] },
    null,
    start + 7_200_000,
  );
  return closeGuildWarWeek(week, start + WEEK_MS + 20 * 60_000);
}

beforeEach(() => resetGuildWarSeasonsForTests());

describe('season ids', () => {
  it('puts a week in the month of its Monday', () => {
    expect(seasonOfWeek('2027-01-25')).toBe('2027-01');
    expect(seasonOfWeek('2027-03-29')).toBe('2027-03'); // runs into April, still a March week
    expect(isSeasonId('2027-01')).toBe(true);
    for (const bad of ['2027-13', '2027-1', 'x', 202701, '../2027-01']) expect(isSeasonId(bad)).toBe(false);
  });
});

describe('weekMoves', () => {
  const row = (guildId: string) => ({ guildId, guild: guildId.toUpperCase(), kills: 1, deaths: 0 });
  it('finds the biggest climb and fall among guilds ranked in both weeks', () => {
    const before = ['a', 'b', 'c', 'd'].map(row);
    const after = ['d', 'a', 'b', 'new', 'c'].map(row);
    expect(weekMoves(before, after)).toEqual({
      climb: { guildId: 'd', guild: 'D', from: 4, to: 1 },
      fall: { guildId: 'c', guild: 'C', from: 3, to: 5 },
    });
    expect(weekMoves(before, before)).toEqual({ climb: null, fall: null });
  });
});

describe('season records', () => {
  const week1 = () => closedWeek(JAN_4, { '11': ['Feyd', 5, 1], '21': ['Jamis', 3, 2], '31': ['Rhombur', 1, 0] });
  const week2 = () =>
    closedWeek(JAN_4 + WEEK_MS, { '11': ['Feyd', 1, 4], '21': ['Jamis', 2, 0], '31': ['Rhombur', 6, 1] });

  it('adds up closed weeks once, with standings, weeks won, top fighters, rivalries and swings', () => {
    let season = foldWeekIntoSeason(null, week1(), 1);
    season = foldWeekIntoSeason(season, week2(), 2);
    expect(foldWeekIntoSeason(season, week2(), 3)).toBe(season);
    const view = seasonView(season, JAN_4 + 2 * WEEK_MS);
    expect(view.id).toBe('2027-01');
    expect(view.status).toBe('running');
    expect(view.standings.map((row) => [row.guildId, row.kills, row.deaths, row.weeksWon])).toEqual([
      ['g3', 7, 1, 1],
      ['g1', 6, 5, 1],
      ['g2', 5, 2, 0],
    ]);
    expect(view.fighters[0]).toEqual({ rank: 1, name: 'Rhombur', guildId: 'g3', guild: 'House Vernius', kills: 7 });
    expect(view.rivalries).toEqual([{ guilds: ['Crimson Skies', 'Sietch Tabr'], kills: [2, 0] }]);
    expect(view.weeks[0]).toMatchObject({ id: '2027-01-04', leader: { guildId: 'g1', kills: 5 }, climb: null });
    expect(view.weeks[1]).toMatchObject({
      leader: { guildId: 'g3', kills: 6 },
      climb: { guildId: 'g3', from: 3, to: 1 },
      fall: { guildId: 'g1', from: 1, to: 3 },
    });
    // Character ids stay on the server.
    expect(JSON.stringify(view)).not.toMatch(/"(11|21|31)"|\|11|\|21|\|31/);
  });

  it('is final once the month’s last week is in, or a day after it ended without a record', () => {
    const weeks = ['2027-01-04', '2027-01-11', '2027-01-18'].map((id) => ({ id, rows: [], guilds: 0, kills: 0 }));
    const feb1 = Date.UTC(2027, 1, 1, 5);
    expect(seasonFinal({ id: '2027-01', weeks }, feb1 + 60_000)).toBe(false);
    expect(
      seasonFinal({ id: '2027-01', weeks: [...weeks, { id: '2027-01-25', rows: [], guilds: 0, kills: 0 }] }, feb1),
    ).toBe(true);
    expect(seasonFinal({ id: '2027-01', weeks }, feb1 + 86_400_000)).toBe(true);
    // March 2027 ends on a Wednesday: its last week starts Monday 29 March and ends 5 April.
    expect(seasonFinal({ id: '2027-03', weeks: [] }, Date.UTC(2027, 3, 5, 12))).toBe(false);
    expect(seasonFinal({ id: '2027-03', weeks: [] }, Date.UTC(2027, 3, 6, 4))).toBe(true);
  });

  it('folds every closed week still on record from the worker, once, and lists seasons newest first', async () => {
    const records = new Map<string, GuildWarWeek>([
      ['2027-01-25', closedWeek(Date.UTC(2027, 0, 25, 5), { '11': ['Feyd', 2, 0] })],
      ['2027-02-01', closedWeek(Date.UTC(2027, 1, 1, 5), { '21': ['Jamis', 4, 0] })],
    ]);
    // An unclosed week is not folded.
    const open = newGuildWarWeek(Date.UTC(2027, 1, 8, 5), null, Date.UTC(2027, 1, 8, 5));
    records.set('2027-02-08', open);
    const load = async (id: string) => records.get(id) ?? null;
    const now = Date.UTC(2027, 1, 10);
    expect(await foldClosedWeeks(now, load)).toBe(2);
    expect(await foldClosedWeeks(now, load)).toBe(0);
    const view = await guildWarSeasons(undefined, now);
    expect(view.seasons).toEqual(['2027-02', '2027-01']);
    expect(view.season?.id).toBe('2027-02');
    expect((await guildWarSeasons('2027-01', now)).season?.standings[0]).toMatchObject({ guildId: 'g1', kills: 2 });
    expect((await guildWarSeasons('2030-01', now)).season?.id).toBe('2027-02');
    expect((await guildWarSeasons('../etc', now)).season?.id).toBe('2027-02');
    expect(weekId(Date.UTC(2027, 1, 1))).toBe('2027-02-01');
  });

  it('has no season before the first week closes', async () => {
    expect(await guildWarSeasons(undefined, JAN_4)).toEqual({ seasons: [], season: null });
  });
});
