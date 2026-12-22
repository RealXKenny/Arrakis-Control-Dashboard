import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { logger } from '../../../lib/logger';
import { WEEK_MS, weekId, weekStart } from '../../solaris/server/weekly';
import {
  isSeasonId,
  seasonMonthStart,
  seasonOfWeek,
  weekMoves,
  type GuildWarSeasonId,
  type GuildWarSeasonView,
  type GuildWarSeasonsResponse,
  type StoredWeekRow,
} from '../seasons';
import { GUILD_STANDINGS_LIMIT, loadGuildWarWeek, warStandings, type GuildWarWeek } from './war';

/**
 * Guild wars season records (#130). One JSON document per season (`arrakis:guild-wars:season:<YYYY-MM>`, no expiry)
 * plus a sorted set of season ids scored by the month's start (`arrakis:guild-wars:seasons`). Only the leased
 * `guild-wars` worker writes, right after its weekly tick, so there is never a second writer.
 *
 * Each closed week is folded in exactly once (the record lists the weeks it holds): guild kills and deaths, each
 * fighter's kills per guild, rivalry kills and the week's top {@link GUILD_STANDINGS_LIMIT} for the week-by-week
 * swings. Week records expire after eight weeks; the worker looks back that far on every tick, so a week closed while
 * the worker was down is still folded in once it runs again, and seasons that were running before #130 shipped are
 * filled from the weeks still on record.
 *
 * Bounds: 500 guilds, 1,000 fighters (the lowest kill counts are dropped first) and 500 rivalries per season, and the
 * newest {@link KEEP_SEASONS} seasons. Character ids are stored (fighters are counted per character) but never leave
 * the server; views carry names only, plus guild ids for links to guild pages.
 */
const ROOT = 'arrakis:guild-wars';
const seasonKey = (id: GuildWarSeasonId) => `${ROOT}:season:${id}`;
const INDEX = `${ROOT}:seasons`;
/** Three years of monthly seasons. */
export const KEEP_SEASONS = 36;
/** How far back the worker looks for closed weeks: the weekly records' own lifetime. */
const LOOK_BACK_WEEKS = 8;
const MAX_GUILDS = 500;
const MAX_FIGHTERS = 1_000;
const MAX_RIVALRIES = 500;
const TOP_FIGHTERS = 10;
const TOP_RIVALRIES = 5;

export type StoredSeasonWeek = { id: string; rows: StoredWeekRow[]; guilds: number; kills: number };
export type StoredSeason = {
  v: 1;
  id: GuildWarSeasonId;
  weeks: StoredSeasonWeek[];
  /** Guild id to totals and the latest name. */
  guilds: Record<string, { name: string; kills: number; deaths: number }>;
  /** `<guildId>|<characterId>` to the fighter's name and kills for that guild. */
  fighters: Record<string, { name: string | null; kills: number }>;
  /** `<guildA>|<guildB>` (sorted ids) to kills each way, as in the weekly record. */
  rivalries: Record<string, [number, number]>;
  updatedAt: number;
};

const memory = new Map<string, unknown>();

export function resetGuildWarSeasonsForTests() {
  memory.clear();
}

function validSeason(raw: unknown, id: GuildWarSeasonId): StoredSeason | null {
  if (!raw || typeof raw !== 'object') return null;
  const season = raw as StoredSeason;
  if (season.v !== 1 || season.id !== id || !Array.isArray(season.weeks)) return null;
  if (!season.guilds || !season.fighters || !season.rivalries) return null;
  return season;
}

export async function loadSeason(id: GuildWarSeasonId): Promise<StoredSeason | null> {
  if (!isSeasonId(id)) return null;
  const client = getRedisClient();
  const raw = client ? await client.get<unknown>(seasonKey(id)) : memory.get(seasonKey(id));
  return validSeason(raw, id);
}

async function saveSeason(season: StoredSeason): Promise<void> {
  const client = getRedisClient();
  if (!client) {
    memory.set(seasonKey(season.id), structuredClone(season));
    const ids = [...memory.keys()].filter((key) => key.startsWith(`${ROOT}:season:`)).sort();
    for (const key of ids.slice(0, Math.max(0, ids.length - KEEP_SEASONS))) memory.delete(key);
    return;
  }
  await client.command(['SET', seasonKey(season.id), JSON.stringify(season)]);
  await client.command(['ZADD', INDEX, String(seasonMonthStart(season.id)), season.id]);
  // Oldest first: anything below the newest KEEP_SEASONS is dropped with its record.
  const old = await client.command(['ZRANGE', INDEX, '0', String(-KEEP_SEASONS - 1)]);
  if (Array.isArray(old))
    for (const id of old.map(String)) {
      await client.command(['DEL', seasonKey(id)]);
      await client.command(['ZREM', INDEX, id]);
    }
}

/** Season ids on record, newest first. */
export async function listSeasons(): Promise<GuildWarSeasonId[]> {
  const client = getRedisClient();
  if (!client)
    return [...memory.keys()]
      .filter((key) => key.startsWith(`${ROOT}:season:`))
      .map((key) => key.slice(`${ROOT}:season:`.length))
      .sort()
      .reverse();
  const ids = await client.command(['ZRANGE', INDEX, '0', '-1', 'REV']);
  return Array.isArray(ids) ? ids.map(String).filter(isSeasonId) : [];
}

function keepLargest<T>(record: Record<string, T>, limit: number, size: (value: T) => number): Record<string, T> {
  const entries = Object.entries(record);
  if (entries.length <= limit) return record;
  return Object.fromEntries(
    entries.sort((a, b) => size(b[1]) - size(a[1]) || a[0].localeCompare(b[0])).slice(0, limit),
  );
}

/** Folds one closed week into its season. Pure; a week already in the season returns the season unchanged. */
export function foldWeekIntoSeason(season: StoredSeason | null, week: GuildWarWeek, now: number): StoredSeason {
  const id = seasonOfWeek(week.id);
  const next: StoredSeason = season
    ? structuredClone(season)
    : { v: 1, id, weeks: [], guilds: {}, fighters: {}, rivalries: {}, updatedAt: now };
  if (next.weeks.some((entry) => entry.id === week.id)) return season ?? next;
  const rows = warStandings(week);
  for (const row of rows) {
    const guild = (next.guilds[row.guildId] ??= { name: row.guild, kills: 0, deaths: 0 });
    guild.name = row.guild;
    guild.kills += row.kills;
    guild.deaths += row.deaths;
    for (const [characterId, kills] of Object.entries(week.guilds[row.guildId]?.fighters ?? {})) {
      if (kills <= 0) continue;
      const fighter = (next.fighters[`${row.guildId}|${characterId}`] ??= { name: null, kills: 0 });
      fighter.kills += kills;
      fighter.name = week.characters[characterId]?.name ?? fighter.name;
    }
  }
  for (const [pair, [a, b]] of Object.entries(week.rivalries)) {
    const total = (next.rivalries[pair] ??= [0, 0]);
    total[0] += a;
    total[1] += b;
  }
  next.guilds = keepLargest(next.guilds, MAX_GUILDS, (guild) => guild.kills);
  next.fighters = keepLargest(next.fighters, MAX_FIGHTERS, (fighter) => fighter.kills);
  next.rivalries = keepLargest(next.rivalries, MAX_RIVALRIES, ([a, b]) => a + b);
  next.weeks.push({
    id: week.id,
    rows: rows
      .slice(0, GUILD_STANDINGS_LIMIT)
      .map(({ guildId, guild, kills, deaths }) => ({ guildId, guild, kills, deaths })),
    guilds: rows.length,
    kills: rows.reduce((sum, row) => sum + row.kills, 0),
  });
  next.weeks.sort((a, b) => a.id.localeCompare(b.id));
  next.updatedAt = now;
  return next;
}

/**
 * Worker step: folds every closed week still on record into its season, once. Reads one season record per month
 * touched and only the week records its season does not hold yet.
 * @returns how many weeks were folded in.
 */
export async function foldClosedWeeks(now = Date.now(), load = loadGuildWarWeek): Promise<number> {
  const thisWeek = weekStart(now);
  const ids = Array.from({ length: LOOK_BACK_WEEKS }, (_, index) => weekId(thisWeek - (index + 1) * WEEK_MS));
  const seasons = new Map<GuildWarSeasonId, StoredSeason | null>();
  for (const id of new Set(ids.map(seasonOfWeek))) seasons.set(id, await loadSeason(id));
  let folded = 0;
  for (const id of ids.reverse()) {
    const seasonId = seasonOfWeek(id);
    const season = seasons.get(seasonId) ?? null;
    if (season?.weeks.some((entry) => entry.id === id)) continue;
    const week = await load(id);
    if (!week?.closed || week.unsupported) continue;
    const next = foldWeekIntoSeason(season, week, now);
    await saveSeason(next);
    seasons.set(seasonId, next);
    folded += 1;
  }
  return folded;
}

const DAY_MS = 86_400_000;

/**
 * A season is final once its last week (the one starting on the month's last Monday) is folded in. If that week has no
 * record (the worker was down for all of it), the season is final a day after the week ended anyway.
 */
export function seasonFinal(season: Pick<StoredSeason, 'id' | 'weeks'>, now: number): boolean {
  const start = seasonMonthStart(season.id);
  const month = new Date(start);
  const nextMonth = Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1);
  // The first Monday on or after the 1st of next month; the season's last week starts one week before it.
  const firstMondayNext = weekStart(nextMonth + 6 * DAY_MS + DAY_MS / 2);
  const lastWeek = weekId(firstMondayNext - WEEK_MS);
  return season.weeks.some((week) => week.id === lastWeek) || now >= firstMondayNext + DAY_MS;
}

/** A stored season as the page shows it: names and guild ids only. */
export function seasonView(season: StoredSeason, now: number): GuildWarSeasonView {
  const weeksWon = new Map<string, number>();
  const weeks = season.weeks.map((week, index) => {
    const leader = week.rows[0] && week.rows[0].kills > 0 ? week.rows[0] : null;
    if (leader) weeksWon.set(leader.guildId, (weeksWon.get(leader.guildId) ?? 0) + 1);
    const previous = season.weeks[index - 1];
    // Swings compare consecutive weeks only; a gap (a week with no record) breaks the chain.
    const consecutive =
      previous && Date.parse(`${week.id}T00:00:00Z`) - Date.parse(`${previous.id}T00:00:00Z`) === WEEK_MS;
    const moves = consecutive ? weekMoves(previous.rows, week.rows) : { climb: null, fall: null };
    return {
      id: week.id,
      leader: leader ? { guildId: leader.guildId, guild: leader.guild, kills: leader.kills } : null,
      guilds: week.guilds,
      kills: week.kills,
      ...moves,
    };
  });
  const fighters = new Map<string, number>();
  for (const [key, fighter] of Object.entries(season.fighters))
    if (fighter.kills > 0) {
      const guildId = key.slice(0, key.indexOf('|'));
      fighters.set(guildId, (fighters.get(guildId) ?? 0) + 1);
    }
  const standings = Object.entries(season.guilds)
    .filter(([, guild]) => guild.kills > 0 || guild.deaths > 0)
    .sort(
      ([idA, a], [idB, b]) =>
        b.kills - a.kills || a.deaths - b.deaths || a.name.localeCompare(b.name) || idA.localeCompare(idB),
    )
    .slice(0, GUILD_STANDINGS_LIMIT)
    .map(([guildId, guild], index) => ({
      rank: index + 1,
      guildId,
      guild: guild.name,
      kills: guild.kills,
      deaths: guild.deaths,
      fighters: fighters.get(guildId) ?? 0,
      weeksWon: weeksWon.get(guildId) ?? 0,
    }));
  const topFighters = Object.entries(season.fighters)
    .filter(([key, fighter]) => fighter.kills > 0 && fighter.name && season.guilds[key.slice(0, key.indexOf('|'))])
    .sort(
      ([keyA, a], [keyB, b]) =>
        b.kills - a.kills || (a.name ?? '').localeCompare(b.name ?? '') || keyA.localeCompare(keyB),
    )
    .slice(0, TOP_FIGHTERS)
    .map(([key, fighter], index) => {
      const guildId = key.slice(0, key.indexOf('|'));
      return {
        rank: index + 1,
        name: fighter.name!,
        guildId,
        guild: season.guilds[guildId]!.name,
        kills: fighter.kills,
      };
    });
  const rivalries = Object.entries(season.rivalries)
    .map(([pair, [first, second]]) => {
      const [a, b] = pair.split('|');
      const nameA = a ? season.guilds[a]?.name : undefined;
      const nameB = b ? season.guilds[b]?.name : undefined;
      if (!nameA || !nameB || first + second === 0) return null;
      return second > first
        ? { guilds: [nameB, nameA] as [string, string], kills: [second, first] as [number, number] }
        : { guilds: [nameA, nameB] as [string, string], kills: [first, second] as [number, number] };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null)
    .sort(
      (x, y) =>
        y.kills[0] + y.kills[1] - (x.kills[0] + x.kills[1]) ||
        x.guilds[0].localeCompare(y.guilds[0]) ||
        x.guilds[1].localeCompare(y.guilds[1]),
    )
    .slice(0, TOP_RIVALRIES);
  return {
    id: season.id,
    status: seasonFinal(season, now) ? 'final' : 'running',
    weeks,
    standings,
    fighters: topFighters,
    rivalries,
    updatedAt: season.updatedAt,
  };
}

/**
 * The seasons on record and one season's view: the requested one when it exists, else the newest. Reads Redis only.
 */
export async function guildWarSeasons(requested: unknown, now = Date.now()): Promise<GuildWarSeasonsResponse> {
  const seasons = await listSeasons();
  const id = isSeasonId(requested) && seasons.includes(requested) ? requested : seasons[0];
  const season = id ? await loadSeason(id) : null;
  return { seasons, season: season ? seasonView(season, now) : null };
}

/** For the Seasons tab: the view (null when the records cannot be read) and the moment it was read. */
export async function loadGuildWarSeasonsTab(requested: unknown) {
  const now = Date.now();
  try {
    return { view: await guildWarSeasons(requested, now), now };
  } catch (error) {
    logger.warn('Guild wars seasons are unavailable', { error });
    return { view: null, now };
  }
}
