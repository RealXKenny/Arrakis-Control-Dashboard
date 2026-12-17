import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { createLogger } from '../../../lib/logger';
import { loadDungeonWeek, type DungeonWeek } from '../../dungeons/server/weekly';
import { loadGuildWarWeek, type GuildRoster } from '../../guild-wars/server/war';
import { loadCredits, loadWeek, standings, WEEK_MS, weekId, weekStart } from '../../solaris/server/weekly';
import { BALANCE_PATTERN } from '../../solaris/model';
import { loadRaceWeek, raceStandings, type RaceWeek } from '../../weekly-races/server/race';
import {
  GUILD_BOARD_CATEGORIES,
  GUILD_BOARD_LIMIT,
  GUILD_ID_PATTERN,
  rankGuilds,
  type GuildBoard,
  type GuildBoardCategory,
  type GuildBoardRow,
  type GuildBoardsResponse,
  type GuildTotals,
} from '../model';

/**
 * Guild leaderboards (#149). The leased `guild-leaderboards` worker builds both boards every ten minutes from records
 * other workers already keep, so it never reads the Console itself and the totals are exactly the player boards':
 *
 * | Category | Weekly (running Monday-UTC week)                    | All time                                         |
 * | -------- | --------------------------------------------------- | ------------------------------------------------ |
 * | Solaris  | weekly Solaris gain (`solaris-weekly`, prizes left out) | Solaris held now (bank + carried + stored at bases) |
 * | Playtime | playtime race growth (`weekly-races`)               | the Console's total playtime (same record)       |
 * | Kills    | PvP race growth (`weekly-races`)                    | the Console's total PvP kills (same record)      |
 * | Dungeons | dungeon runs this week (`dungeon-weekly`)           | every run counted since this board started       |
 *
 * Characters are placed in guilds with the guild wars roster (`guild-wars` worker, re-read every 15 minutes): by
 * character id first, else by a name only one guild lists. Characters in no guild count for nobody. The Console has no
 * per-character all-time dungeon count, so finished dungeon weeks are folded into a running tally here, once each; the
 * tally only covers weeks the dashboard still kept (eight) when this board first ran.
 *
 * Only guild ids, guild names and totals are stored in the view; character ids never leave this module.
 */
const logger = createLogger('GUILD BOARDS');
const ROOT = 'arrakis:guild-boards';
const VIEW_KEY = `${ROOT}:view`;
const DUNGEON_TALLY_KEY = `${ROOT}:dungeon-runs`;
/** The view is rebuilt every ten minutes; a day-old view means the worker stopped, and the page says so. */
const VIEW_TTL_MS = 86_400_000;
/** Dungeon weeks are kept for eight weeks, so only those can still be folded into the tally. */
const FOLD_WEEKS = 8;
/** Week ids remembered as folded: more than the weeks that can still be found, so none is ever added twice. */
const FOLDED_KEEP = 26;
const MAX_TALLY_CHARACTERS = 20_000;
/** Guilds kept in the stored view (the page shows the top `GUILD_BOARD_LIMIT`; guild pages find the rest). */
const STORED_GUILDS = 500;

// ---------------------------------------------------------------------------------------------------------------
// Pure combination.
// ---------------------------------------------------------------------------------------------------------------

/** One character's amount in one category. Solaris amounts are decimal strings, the rest whole numbers. */
export type CharacterAmount = { id: string; name: string | null; amount: bigint | number };
export type CategoryAmounts = Record<GuildBoardCategory, readonly CharacterAmount[]>;

const fold = (name: string) => name.toLowerCase();

/** Guild id for a character: by id, else by a name exactly one guild lists (`''` marks a name two guilds share). */
export function guildOf(roster: GuildRoster, id: string, name: string | null): string | null {
  const byId = roster.ids[id];
  if (byId) return byId;
  const byName = name ? roster.members[fold(name)] : undefined;
  return byName || null;
}

/**
 * Adds every character's amounts to their guild. Pure.
 *
 * A guild's `members` counts the distinct characters that added anything. The categories key characters by different
 * Console ids (controller id for kills, actor id for the rest), so a character is recognised across categories by
 * name when it has one, and by id otherwise.
 */
export function combineGuildTotals(amounts: CategoryAmounts, roster: GuildRoster): GuildTotals[] {
  const guilds = new Map<string, GuildTotals & { seen: Set<string> }>();
  for (const category of GUILD_BOARD_CATEGORIES) {
    for (const character of amounts[category]) {
      const positive = typeof character.amount === 'bigint' ? character.amount > 0n : character.amount > 0;
      if (!positive) continue;
      const guildId = guildOf(roster, character.id, character.name);
      const name = guildId ? roster.names[guildId] : undefined;
      if (!guildId || !name || !GUILD_ID_PATTERN.test(guildId)) continue;
      let guild = guilds.get(guildId);
      if (!guild) {
        guild = {
          guildId,
          guild: name,
          solaris: 0n,
          playtime: 0,
          kills: 0,
          dungeons: 0,
          members: 0,
          seen: new Set(),
        };
        guilds.set(guildId, guild);
      }
      if (category === 'solaris') guild.solaris += BigInt(character.amount);
      else guild[category] += Number(character.amount);
      guild.seen.add(character.name ? `n:${fold(character.name)}` : `i:${character.id}`);
    }
  }
  return [...guilds.values()].map(({ seen, ...totals }) => ({ ...totals, members: seen.size }));
}

export function buildBoard(weekIdValue: string | null, totals: readonly GuildTotals[]): GuildBoard {
  const rows = rankGuilds(totals, STORED_GUILDS);
  return { weekId: weekIdValue, rows, guilds: rows.length };
}

// ---------------------------------------------------------------------------------------------------------------
// Reading the other workers' records.
// ---------------------------------------------------------------------------------------------------------------

/** Each character's latest Solaris total in a week record (held now). */
function solarisHeld(week: Awaited<ReturnType<typeof loadWeek>>): CharacterAmount[] {
  if (!week) return [];
  return Object.entries(week.latest)
    .filter(([, row]) => BALANCE_PATTERN.test(row.balance))
    .map(([id, row]) => ({ id, name: row.name, amount: BigInt(row.balance) }));
}

/** Running totals (all time) from a race week. */
function raceTotals(week: RaceWeek | null): CharacterAmount[] {
  if (!week) return [];
  return Object.entries(week.characters)
    .filter(([, character]) => Number.isSafeInteger(character.value) && character.value > 0)
    .map(([id, character]) => ({ id, name: character.name, amount: character.value }));
}

function raceGrowth(week: RaceWeek | null): CharacterAmount[] {
  return week ? raceStandings(week).map((row) => ({ id: row.id, name: row.name, amount: row.score })) : [];
}

function dungeonRuns(week: DungeonWeek | null): CharacterAmount[] {
  if (!week) return [];
  return Object.entries(week.scores)
    .filter(([, score]) => Number.isSafeInteger(score.runs) && score.runs > 0)
    .map(([id, score]) => ({ id, name: score.name, amount: score.runs }));
}

// ---------------------------------------------------------------------------------------------------------------
// All-time dungeon tally.
// ---------------------------------------------------------------------------------------------------------------

export type DungeonTally = {
  v: 1;
  /** Week ids already added, newest last. */
  folded: string[];
  runs: Record<string, { name: string | null; runs: number }>;
};

const memory = new Map<string, unknown>();

function validTally(raw: unknown): DungeonTally {
  const tally = raw as DungeonTally;
  if (!tally || tally.v !== 1 || !Array.isArray(tally.folded) || !tally.runs || typeof tally.runs !== 'object')
    return { v: 1, folded: [], runs: {} };
  return tally;
}

async function loadTally(): Promise<DungeonTally> {
  const client = getRedisClient();
  return validTally(client ? await client.get<unknown>(DUNGEON_TALLY_KEY) : memory.get(DUNGEON_TALLY_KEY));
}

async function saveTally(tally: DungeonTally): Promise<void> {
  const client = getRedisClient();
  if (!client) {
    memory.set(DUNGEON_TALLY_KEY, structuredClone(tally));
    return;
  }
  // No expiry: the tally is the only all-time dungeon record and cannot be rebuilt once weeks expire.
  await client.command(['SET', DUNGEON_TALLY_KEY, JSON.stringify(tally)]);
}

/**
 * Adds a closed week's runs to the tally unless it was already added. Pure (returns a new tally, or the same one when
 * nothing changed). Only closed weeks are folded, so a week is never added while it can still grow.
 */
export function foldDungeonWeek(tally: DungeonTally, week: DungeonWeek): DungeonTally {
  if (!week.closed || tally.folded.includes(week.id)) return tally;
  const runs = { ...tally.runs };
  for (const [id, score] of Object.entries(week.scores)) {
    if (!Number.isSafeInteger(score.runs) || score.runs <= 0) continue;
    const known = runs[id];
    if (!known && Object.keys(runs).length >= MAX_TALLY_CHARACTERS) continue;
    runs[id] = { name: score.name ?? known?.name ?? null, runs: (known?.runs ?? 0) + score.runs };
  }
  return { v: 1, folded: [...tally.folded, week.id].slice(-FOLDED_KEEP), runs };
}

/** All-time runs per character: the tally plus every kept week that is not in it yet (the running one included). */
export function allTimeDungeonRuns(tally: DungeonTally, unfolded: readonly DungeonWeek[]): CharacterAmount[] {
  const runs = new Map<string, { name: string | null; runs: number }>();
  for (const [id, entry] of Object.entries(tally.runs)) runs.set(id, { ...entry });
  for (const week of unfolded) {
    if (tally.folded.includes(week.id)) continue;
    for (const [id, score] of Object.entries(week.scores)) {
      if (!Number.isSafeInteger(score.runs) || score.runs <= 0) continue;
      const known = runs.get(id);
      runs.set(id, { name: score.name ?? known?.name ?? null, runs: (known?.runs ?? 0) + score.runs });
    }
  }
  return [...runs].map(([id, entry]) => ({ id, name: entry.name, amount: entry.runs }));
}

// ---------------------------------------------------------------------------------------------------------------
// Worker and view.
// ---------------------------------------------------------------------------------------------------------------

type StoredView = Omit<GuildBoardsResponse, 'ok'>;

function emptyView(now: number): StoredView {
  return {
    updatedAt: null,
    rosterReady: false,
    weekly: { weekId: weekId(weekStart(now)), rows: [], guilds: 0 },
    all: { weekId: null, rows: [], guilds: 0 },
  };
}

/**
 * One worker run: folds finished dungeon weeks into the all-time tally, then rebuilds and stores both boards.
 * Reads only other workers' Redis records; never contacts the Console or the game.
 */
export async function tickGuildLeaderboards(
  now = Date.now(),
): Promise<{ weeklyGuilds: number; allGuilds: number; rosterReady: number; folded: number }> {
  const start = weekStart(now);
  const current = weekId(start);
  const previous = weekId(start - WEEK_MS);

  const [warNow, warLast] = await Promise.all([loadGuildWarWeek(current), loadGuildWarWeek(previous)]);
  const roster = warNow?.roster ?? warLast?.roster ?? null;

  const dungeonWeekIds = Array.from({ length: FOLD_WEEKS }, (_, index) => weekId(start - index * WEEK_MS));
  const [solarisNow, solarisLast, credits, pvpNow, pvpLast, playtimeNow, playtimeLast, dungeonWeeks, tally] =
    await Promise.all([
      loadWeek(current),
      loadWeek(previous),
      loadCredits(current),
      loadRaceWeek('pvp', current),
      loadRaceWeek('pvp', previous),
      loadRaceWeek('playtime', current),
      loadRaceWeek('playtime', previous),
      Promise.all(dungeonWeekIds.map((id) => loadDungeonWeek(id))),
      loadTally(),
    ]);

  // Fold every closed week still kept. Weeks older than the current one are closed by the dungeon worker 15 minutes
  // after they end; until then they are counted from their own record below instead.
  let folded = tally;
  for (const week of [...dungeonWeeks].reverse()) if (week) folded = foldDungeonWeek(folded, week);
  const newlyFolded = folded.folded.length - tally.folded.length;
  if (folded !== tally) await saveTally(folded);

  const view: StoredView = emptyView(now);
  view.updatedAt = now;
  view.rosterReady = roster !== null;
  if (roster) {
    const currentDungeons = dungeonWeeks[0] ?? null;
    const weekly: CategoryAmounts = {
      solaris: solarisNow
        ? standings(solarisNow, credits).map((row) => ({ id: row.id, name: row.name, amount: BigInt(row.gain) }))
        : [],
      playtime: raceGrowth(playtimeNow),
      kills: raceGrowth(pvpNow),
      dungeons: dungeonRuns(currentDungeons),
    };
    // Right after Monday 00:00 the running week may not be recorded yet; all-time totals then come from last week's.
    const all: CategoryAmounts = {
      solaris: solarisHeld(solarisNow ?? solarisLast),
      playtime: raceTotals(playtimeNow ?? playtimeLast),
      kills: raceTotals(pvpNow ?? pvpLast),
      dungeons: allTimeDungeonRuns(
        folded,
        dungeonWeeks.filter((week): week is DungeonWeek => week !== null),
      ),
    };
    view.weekly = buildBoard(current, combineGuildTotals(weekly, roster));
    view.all = buildBoard(null, combineGuildTotals(all, roster));
  }

  const client = getRedisClient();
  if (client) await client.command(['SET', VIEW_KEY, JSON.stringify(view), 'PX', VIEW_TTL_MS]);
  else memory.set(VIEW_KEY, structuredClone(view));

  return {
    weeklyGuilds: view.weekly.guilds,
    allGuilds: view.all.guilds,
    rosterReady: view.rosterReady ? 1 : 0,
    folded: newlyFolded,
  };
}

function validRow(value: unknown): value is GuildBoardRow {
  const row = value as GuildBoardRow;
  return (
    !!row &&
    Number.isSafeInteger(row.rank) &&
    typeof row.guildId === 'string' &&
    GUILD_ID_PATTERN.test(row.guildId) &&
    typeof row.guild === 'string' &&
    typeof row.score === 'number' &&
    typeof row.solaris === 'string' &&
    /^\d{1,40}$/.test(row.solaris) &&
    Number.isSafeInteger(row.playtime) &&
    Number.isSafeInteger(row.kills) &&
    Number.isSafeInteger(row.dungeons) &&
    Number.isSafeInteger(row.members)
  );
}

function validBoard(value: unknown): GuildBoard | null {
  const board = value as GuildBoard;
  if (!board || !Array.isArray(board.rows) || !board.rows.every(validRow)) return null;
  return {
    weekId: typeof board.weekId === 'string' ? board.weekId : null,
    rows: board.rows,
    guilds: board.rows.length,
  };
}

/** The stored view, or an empty one before the worker's first run. A damaged record reads as empty and is logged. */
async function readStoredView(now: number): Promise<StoredView> {
  const client = getRedisClient();
  const raw = (client ? await client.get<unknown>(VIEW_KEY) : memory.get(VIEW_KEY)) as StoredView | null | undefined;
  if (!raw) return emptyView(now);
  const weekly = validBoard(raw.weekly);
  const all = validBoard(raw.all);
  if (!weekly || !all || (raw.updatedAt !== null && !Number.isFinite(raw.updatedAt))) {
    logger.warn('Guild leaderboards record is damaged; showing an empty board until the next rebuild');
    return emptyView(now);
  }
  // A view built last week holds last week's weekly totals; never show them as this week's.
  const weeklyCurrent = weekly.weekId === weekId(weekStart(now));
  return {
    updatedAt: raw.updatedAt ?? null,
    rosterReady: raw.rosterReady === true,
    weekly: weeklyCurrent ? weekly : { weekId: weekId(weekStart(now)), rows: [], guilds: 0 },
    all,
  };
}

/** Both boards for the page, each cut to the top `GUILD_BOARD_LIMIT` guilds. */
export async function guildBoardsView(now = Date.now()): Promise<GuildBoardsResponse> {
  const view = await readStoredView(now);
  const cut = (board: GuildBoard): GuildBoard => ({ ...board, rows: board.rows.slice(0, GUILD_BOARD_LIMIT) });
  return { ok: true, ...view, weekly: cut(view.weekly), all: cut(view.all) };
}

/** One guild's row on each board (null when it is not on that board), for the guild page. */
export async function guildStanding(
  guildId: string,
  now = Date.now(),
): Promise<{ weekly: GuildBoardRow | null; all: GuildBoardRow | null; updatedAt: number | null }> {
  const view = await readStoredView(now);
  return {
    weekly: view.weekly.rows.find((row) => row.guildId === guildId) ?? null,
    all: view.all.rows.find((row) => row.guildId === guildId) ?? null,
    updatedAt: view.updatedAt,
  };
}

export function resetGuildLeaderboardsForTests() {
  memory.clear();
}
