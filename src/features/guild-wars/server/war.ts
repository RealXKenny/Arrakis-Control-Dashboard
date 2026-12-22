import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { getDuneClient, type DuneConsoleClient } from '../../../server/integrations/dune';
import { WEEK_MS, weekId, weekStart, weekEnd } from '../../solaris/server/weekly';
import type { GuildRivalry, GuildWarStanding, GuildWarsResponse } from '../model';

/**
 * Guild wars scoreboard: weekly guild-vs-guild PvP standings. Weeks are the Solaris weeks (Monday 00:00 to Monday
 * 00:00 UTC). The Console reports only running PvP totals per character (`GET /api/players/combat`, kills and deaths
 * per controller id) plus a short feed of the latest kills (killer and victim names), so the `guild-wars` worker reads
 * them every five minutes and:
 *
 *  - adds what each character's kills and deaths grew by since the last reading to the guild that character is in at
 *    that moment (rosters from `GET /api/guilds` and `/api/guilds/{id}/members`, re-read every 15 minutes). A
 *    character changing guild mid-week takes nothing earned before with it; characters in no guild count for nobody;
 *  - counts each kill in the feed whose killer and victim are in two different guilds towards that pair's rivalry.
 *    Kills inside one guild never count.
 *
 * A character seen for the first time only sets its starting totals; a total that goes down (the Console reset its
 * history) moves the starting point without taking anything away. Character and guild ids stay on the server; only
 * guild and character names reach the browser and the bot.
 */
const ROOT = 'arrakis:guild-wars';
const KEEP_WEEKS = 8;
const CLOSE_GRACE_MS = 15 * 60_000;
const ROSTER_MS = 15 * 60_000;
const COMBAT_MAX_ROWS = 5_000;
const FEED_LIMIT = 50;
const SEEN_KILLS = 500;
const MAX_CHARACTERS = 5_000;
const MAX_GUILDS = 500;
const MAX_MEMBERS = 10_000;
const GUILD_PAGE_SIZE = 100;
const GUILD_MAX_PAGES = 5;
const ROSTER_CONCURRENCY = 4;
const MAX_NAME_LENGTH = 64;
/** No real five-minute reading adds more than this; anything above is a bad reading and adds nothing. */
const MAX_STEP = 1_000;
export const GUILD_STANDINGS_LIMIT = 25;
export const RIVALRIES_LIMIT = 10;
const ID = /^[1-9]\d{0,19}$/;
const GUILD_ID = /^[A-Za-z0-9_-]{1,64}$/;

/** Every guild member as the roster lists them: their ids (any of pawn, controller or player id) and name. */
export type GuildRoster = {
  /** Guild id to the Console's guild name. */
  names: Record<string, string>;
  /** Character id to guild id. */
  ids: Record<string, string>;
  /** Lower-cased character name to guild id; `''` when two guilds list the same name (never attributed). */
  members: Record<string, string>;
};

export type WarCharacter = { name: string | null; kills: number; deaths: number };
export type WarGuild = {
  name: string;
  kills: number;
  deaths: number;
  /** When this guild last added a kill (ties go to whoever got there first). */
  at: number;
  /** Kills this week per character id, for fighters and the MVP. */
  fighters: Record<string, number>;
};
export type WarWinnerRecord = { place: number; guildId: string; guild: string; kills: number; deaths: number };
export type GuildWarWeek = {
  v: 1;
  id: string;
  startsAt: number;
  endsAt: number;
  latestAt: number;
  /** Kills in the feed before this moment are not counted (a week that started without a previous one). */
  feedFrom: number;
  characters: Record<string, WarCharacter>;
  guilds: Record<string, WarGuild>;
  /** `<guildA>|<guildB>` (ids in sorted order) to kills each way. */
  rivalries: Record<string, [number, number]>;
  seenKills: string[];
  roster: GuildRoster | null;
  rosterAt: number;
  /** Set when the last reading found that the Console does not record combat. */
  unsupported?: boolean;
  closed: { at: number; winners: WarWinnerRecord[] } | null;
};

export type WarKill = { at: number; killer: string; victim: string };
export type WarReading = { totals: Map<string, WarCharacter>; kills: WarKill[] };

// ---------------------------------------------------------------------------------------------------------------
// Storage: one JSON document per week in Redis, process memory without Redis. Only the leased worker writes.
// ---------------------------------------------------------------------------------------------------------------
const memory = new Map<string, unknown>();
const weekKey = (id: string) => `${ROOT}:${id}`;

function validWeek(raw: unknown, id: string): GuildWarWeek | null {
  if (!raw || typeof raw !== 'object') return null;
  const week = raw as GuildWarWeek;
  if (week.v !== 1 || week.id !== id || !week.characters || !week.guilds || !week.rivalries) return null;
  if (!Array.isArray(week.seenKills)) return null;
  return week;
}

export async function loadGuildWarWeek(id: string): Promise<GuildWarWeek | null> {
  const client = getRedisClient();
  const key = weekKey(id);
  const raw = client ? await client.get<unknown>(key) : memory.get(key);
  return validWeek(raw, id);
}

async function saveWeek(week: GuildWarWeek): Promise<void> {
  const client = getRedisClient();
  const key = weekKey(week.id);
  if (!client) {
    memory.set(key, structuredClone(week));
    return;
  }
  await client.command(['SET', key, JSON.stringify(week), 'PX', KEEP_WEEKS * WEEK_MS]);
}

export function resetGuildWarsForTests() {
  memory.clear();
}

// ---------------------------------------------------------------------------------------------------------------
// Readings.
// ---------------------------------------------------------------------------------------------------------------
type Caller = Pick<DuneConsoleClient, 'request'>;

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function cleanName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value
    .replace(/\p{Cc}/gu, ' ')
    .trim()
    .slice(0, MAX_NAME_LENGTH);
  return name && name !== 'Unknown Player' ? name : null;
}

const fold = (name: string) => name.toLowerCase();
const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

function asId(value: unknown): string | null {
  const text = typeof value === 'number' && Number.isSafeInteger(value) ? String(value) : value;
  return typeof text === 'string' && ID.test(text.trim()) ? text.trim() : null;
}

function time(value: unknown): number | null {
  const at = typeof value === 'string' || typeof value === 'number' ? new Date(value).getTime() : NaN;
  return Number.isFinite(at) && at > 0 ? at : null;
}

/**
 * Kills and deaths per character (controller id) plus the recent kill feed, from `GET /api/players/combat`. `null`
 * when the Console does not record combat. A malformed reply throws, so a half-read board never moves a score.
 */
export function parseWarReading(raw: unknown): WarReading | null {
  const payload = object(raw);
  if (!payload) throw new Error('Invalid combat response');
  if (!Array.isArray(payload.leaderboard)) {
    if (payload.supported === false) return null;
    throw new Error('Invalid combat response');
  }
  if (payload.supported === false && payload.leaderboard.length === 0) return null;
  if (payload.leaderboard.length > COMBAT_MAX_ROWS) throw new Error('Combat leaderboard too long');
  const totals = new Map<string, WarCharacter>();
  for (const value of payload.leaderboard) {
    const row = object(value);
    if (!row || !count(row.kills) || !count(row.deaths)) throw new Error('Invalid combat row');
    const id = asId(row.controllerId);
    if (!id) continue;
    const known = totals.get(id);
    if (!known || row.kills + row.deaths > known.kills + known.deaths)
      totals.set(id, { name: cleanName(row.name), kills: row.kills, deaths: row.deaths });
  }
  const kills: WarKill[] = [];
  for (const value of Array.isArray(payload.recentKills) ? payload.recentKills.slice(0, FEED_LIMIT) : []) {
    const kill = object(value);
    const at = kill ? time(kill.time ?? kill.at) : null;
    const killer = kill ? cleanName(kill.killer) : null;
    const victim = kill ? cleanName(kill.victim) : null;
    if (at !== null && killer && victim) kills.push({ at, killer, victim });
  }
  return { totals, kills };
}

function rowsOf(value: unknown): Record<string, unknown>[] {
  const data = object(value) ?? {};
  const rows = Array.isArray(value)
    ? value
    : Array.isArray(data.rows)
      ? data.rows
      : Array.isArray(data.data)
        ? data.data
        : Array.isArray(data.guilds)
          ? data.guilds
          : Array.isArray(data.members)
            ? data.members
            : null;
  if (!rows) throw new Error('Unexpected Console guild response');
  return rows.filter((row): row is Record<string, unknown> => Boolean(object(row)));
}

const MEMBER_ID_KEYS = ['controllerId', 'controller_id', 'player_id', 'playerId', 'pawnId', 'pawn_id'] as const;

/** Builds the roster maps from each guild's member rows. Pure. */
export function buildRoster(guilds: ReadonlyArray<{ id: string; name: string; members: Record<string, unknown>[] }>) {
  const roster: GuildRoster = { names: {}, ids: {}, members: {} };
  let members = 0;
  for (const guild of guilds) {
    roster.names[guild.id] = guild.name;
    for (const row of guild.members) {
      if (++members > MAX_MEMBERS) return roster;
      for (const key of MEMBER_ID_KEYS) {
        const id = asId(row[key]);
        if (id) roster.ids[id] = guild.id;
      }
      const name = cleanName(row.character_name ?? row.characterName ?? row.name);
      if (!name) continue;
      const known = roster.members[fold(name)];
      roster.members[fold(name)] = known === undefined || known === guild.id ? guild.id : '';
    }
  }
  return roster;
}

/** Every guild and its members. Throws when any read fails, so a half-read roster never moves a character. */
export async function readRoster(client: Caller): Promise<GuildRoster> {
  const guilds = new Map<string, string>();
  for (let page = 0; page < GUILD_MAX_PAGES; page++) {
    const rows = rowsOf(
      await client.request('GET', '/api/guilds', { query: { page, pageSize: GUILD_PAGE_SIZE }, retryRead: true }),
    );
    for (const row of rows.slice(0, GUILD_PAGE_SIZE)) {
      const raw = row.guild_id ?? row.guildId ?? row.id;
      const id = typeof raw === 'string' || typeof raw === 'number' ? String(raw).trim() : '';
      const name = cleanName(row.guild_name ?? row.guildName ?? row.name);
      if (GUILD_ID.test(id) && name && guilds.size < MAX_GUILDS) guilds.set(id, name);
    }
    if (rows.length < GUILD_PAGE_SIZE) break;
  }
  const list = [...guilds];
  const read: Array<{ id: string; name: string; members: Record<string, unknown>[] }> = [];
  let next = 0;
  const worker = async () => {
    while (next < list.length) {
      const [id, name] = list[next++]!;
      const members = rowsOf(
        await client.request('GET', `/api/guilds/${encodeURIComponent(id)}/members`, { retryRead: true }),
      );
      read.push({ id, name, members });
    }
  };
  await Promise.all(Array.from({ length: Math.min(ROSTER_CONCURRENCY, list.length) }, worker));
  // Dev note: the roster is read in parallel, but alliances are still formed one guild at a time.
  read.sort((a, b) => a.id.localeCompare(b.id));
  return buildRoster(read);
}

async function readCombat(client: Caller): Promise<WarReading | null> {
  return parseWarReading(
    await client.request('GET', '/api/players/combat', {
      query: { leaderboardLimit: 'all', killsLimit: FEED_LIMIT },
      retryRead: true,
    }),
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Scoring.
// ---------------------------------------------------------------------------------------------------------------
function guildOf(roster: GuildRoster | null, id: string | null, name: string | null): string | null {
  if (!roster) return null;
  if (id && roster.ids[id]) return roster.ids[id]!;
  const byName = name ? roster.members[fold(name)] : undefined;
  return byName || null;
}

/** A new week: each known character starts from its last totals, and the roster carries over. */
export function newGuildWarWeek(start: number, previous: GuildWarWeek | null, now: number): GuildWarWeek {
  return {
    v: 1,
    id: weekId(start),
    startsAt: start,
    endsAt: weekEnd(start),
    latestAt: 0,
    feedFrom: previous ? start : Math.max(start, now),
    characters: structuredClone(previous?.characters ?? {}),
    guilds: {},
    rivalries: {},
    seenKills: [],
    roster: previous?.roster ?? null,
    rosterAt: previous?.rosterAt ?? 0,
    closed: null,
  };
}

/** Record one reading (and a fresh roster, when one was read) into a running week. Pure. */
export function recordWarReading(
  week: GuildWarWeek,
  reading: WarReading,
  roster: GuildRoster | null,
  now: number,
): GuildWarWeek {
  if (week.closed) return week;
  const next: GuildWarWeek = structuredClone(week);
  if (roster) {
    next.roster = roster;
    next.rosterAt = now;
  }
  const credit = (guildId: string, characterId: string, kills: number, deaths: number) => {
    const name = next.roster?.names[guildId];
    if (!name) return;
    const guild = (next.guilds[guildId] ??= { name, kills: 0, deaths: 0, at: 0, fighters: {} });
    guild.name = name;
    guild.kills += kills;
    guild.deaths += deaths;
    if (kills > 0) {
      guild.at = now;
      guild.fighters[characterId] = (guild.fighters[characterId] ?? 0) + kills;
    }
  };
  for (const [id, total] of reading.totals) {
    const known = next.characters[id];
    if (!known) {
      if (Object.keys(next.characters).length < MAX_CHARACTERS) next.characters[id] = { ...total };
      continue;
    }
    // A lower total means the Console's history was reset: the new total is the starting point, nothing is taken away.
    const kills = total.kills >= known.kills ? total.kills - known.kills : 0;
    const deaths = total.deaths >= known.deaths ? total.deaths - known.deaths : 0;
    next.characters[id] = { name: total.name ?? known.name, kills: total.kills, deaths: total.deaths };
    if ((kills === 0 && deaths === 0) || kills > MAX_STEP || deaths > MAX_STEP) continue;
    const guildId = guildOf(next.roster, id, total.name ?? known.name);
    if (guildId) credit(guildId, id, kills, deaths);
  }
  const seen = new Set(next.seenKills);
  for (const kill of [...reading.kills].sort((a, b) => a.at - b.at)) {
    if (kill.at < next.feedFrom || kill.at >= next.endsAt) continue;
    const key = `${kill.at}|${fold(kill.killer)}|${fold(kill.victim)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    next.seenKills.push(key);
    const killer = guildOf(next.roster, null, kill.killer);
    const victim = guildOf(next.roster, null, kill.victim);
    if (!killer || !victim || killer === victim) continue;
    const [a, b] = killer < victim ? [killer, victim] : [victim, killer];
    const pair = (next.rivalries[`${a}|${b}`] ??= [0, 0]);
    pair[killer === a ? 0 : 1] += 1;
  }
  if (next.seenKills.length > SEEN_KILLS) next.seenKills = next.seenKills.slice(-SEEN_KILLS);
  next.latestAt = now;
  delete next.unsupported;
  return next;
}

export type WarRow = { guildId: string } & Omit<GuildWarStanding, 'rank'> & { at: number };

/** Guilds with a kill or death this week: most kills, then fewest deaths, then who got there first. */
export function warStandings(week: GuildWarWeek): WarRow[] {
  return Object.entries(week.guilds)
    .filter(([, guild]) => guild.kills > 0 || guild.deaths > 0)
    .map(([guildId, guild]) => {
      const fighters = Object.entries(guild.fighters).filter(([, kills]) => kills > 0);
      const best = fighters.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
      return {
        guildId,
        guild: guild.name,
        kills: guild.kills,
        deaths: guild.deaths,
        fighters: fighters.length,
        mvp: best ? (week.characters[best[0]]?.name ?? null) : null,
        at: guild.at,
      };
    })
    .sort(
      (a, b) =>
        b.kills - a.kills ||
        a.deaths - b.deaths ||
        (a.at || Infinity) - (b.at || Infinity) ||
        a.guild.localeCompare(b.guild) ||
        a.guildId.localeCompare(b.guildId),
    );
}

/** Guild pairs with the most kills between them, biggest first; each pair lists its leading guild first. */
export function warRivalries(week: GuildWarWeek, limit = RIVALRIES_LIMIT): GuildRivalry[] {
  const name = (id: string) => week.guilds[id]?.name ?? week.roster?.names[id] ?? null;
  const rows: GuildRivalry[] = [];
  for (const [key, [first, second]] of Object.entries(week.rivalries)) {
    const [a, b] = key.split('|');
    const nameA = a ? name(a) : null;
    const nameB = b ? name(b) : null;
    if (!nameA || !nameB || first + second === 0) continue;
    rows.push(
      second > first
        ? { guilds: [nameB, nameA], kills: [second, first] }
        : { guilds: [nameA, nameB], kills: [first, second] },
    );
  }
  return rows
    .sort(
      (x, y) =>
        y.kills[0] + y.kills[1] - (x.kills[0] + x.kills[1]) ||
        x.guilds[0].localeCompare(y.guilds[0]) ||
        x.guilds[1].localeCompare(y.guilds[1]),
    )
    .slice(0, limit);
}

/** Fix a finished week's top three guilds. Pure. */
export function closeGuildWarWeek(week: GuildWarWeek, now: number): GuildWarWeek {
  const winners = warStandings(week)
    .filter((row) => row.kills > 0)
    .slice(0, 3)
    .map((row, index) => ({
      place: index + 1,
      guildId: row.guildId,
      guild: row.guild,
      kills: row.kills,
      deaths: row.deaths,
    }));
  return { ...week, closed: { at: now, winners } };
}

/**
 * One worker tick: close last week once its grace period has passed, re-read the guild rosters when they are older
 * than 15 minutes (keeping the last good roster when that fails), then record a fresh combat reading. Reads only.
 */
export async function tickGuildWars(
  now = Date.now(),
  client: Caller = getDuneClient(),
): Promise<{ recorded: number; closed: number; roster: boolean; supported: boolean }> {
  const start = weekStart(now);
  const [current, last] = await Promise.all([
    loadGuildWarWeek(weekId(start)),
    loadGuildWarWeek(weekId(start - WEEK_MS)),
  ]);
  let closed = 0;
  let lastWeek = last;
  if (lastWeek && !lastWeek.closed && now >= lastWeek.endsAt + CLOSE_GRACE_MS) {
    lastWeek = closeGuildWarWeek(lastWeek, now);
    await saveWeek(lastWeek);
    closed++;
  }
  const week = current ?? newGuildWarWeek(start, lastWeek, now);
  const reading = await readCombat(client);
  if (!reading) {
    if (!week.unsupported) await saveWeek({ ...week, unsupported: true });
    return { recorded: 0, closed, roster: false, supported: false };
  }
  const roster = now - week.rosterAt >= ROSTER_MS ? await readRoster(client).catch(() => null) : null;
  await saveWeek(recordWarReading(week, reading, roster, now));
  return { recorded: reading.totals.size, closed, roster: roster !== null, supported: true };
}

/** This week's guild standings and rivalries, and last week's top three guilds. Names only. */
export async function guildWarsView(now = Date.now()): Promise<GuildWarsResponse> {
  const start = weekStart(now);
  const [week, last] = await Promise.all([loadGuildWarWeek(weekId(start)), loadGuildWarWeek(weekId(start - WEEK_MS))]);
  return {
    ok: true,
    supported: !week?.unsupported,
    week: {
      id: weekId(start),
      startsAt: start,
      endsAt: weekEnd(start),
      updatedAt: week?.latestAt || null,
      standings: week
        ? warStandings(week)
            .slice(0, GUILD_STANDINGS_LIMIT)
            .map(({ guild, kills, deaths, fighters, mvp }, index) => ({
              rank: index + 1,
              guild,
              kills,
              deaths,
              fighters,
              mvp,
            }))
        : [],
      rivalries: week ? warRivalries(week) : [],
    },
    last: last?.closed
      ? {
          id: last.id,
          winners: last.closed.winners.map(({ place, guild, kills, deaths }) => ({ place, guild, kills, deaths })),
        }
      : null,
  };
}

/** For the Guild wars tab: the view (null when the record cannot be read) and the moment it was read. */
export async function loadGuildWarsTab(): Promise<{ view: GuildWarsResponse | null; now: number }> {
  const now = Date.now();
  return { view: await guildWarsView(now).catch(() => null), now };
}
