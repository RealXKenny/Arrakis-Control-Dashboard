import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { getRedisClient } from '../../../lib/redis/client';
import { getDuneClient, type DuneConsoleClient } from '../../../server/integrations/dune';
import { playerId as directoryPlayerId } from '../../solaris/server/leaderboard';
import { WEEK_MS, weekId, weekStart } from '../../solaris/server/weekly';
import type { RaceBoard, RaceStanding } from '../model';

/**
 * Weekly PvP and playtime races. Weeks are the Solaris weeks (Monday 00:00 to Monday 00:00 UTC). The Console only
 * reports running totals (all-time PvP kills, total seconds played), so the `weekly-races` worker reads them every
 * few minutes and a character's score is how much its total grew since the week began:
 *
 *  - `base` is the total when the week began (carried from last week's last reading), or the first total seen this
 *    week for a character that was not known before. The first reading ever only sets baselines.
 *  - When a total goes down (the Console reset its history), the baseline moves down with it so the week keeps what
 *    the character had already earned.
 *
 * Character ids (controller ids for PvP, actor ids for playtime) stay on the server; only names reach the browser.
 */
const ROOT: Record<RaceBoard, string> = { pvp: 'arrakis:races:pvp', playtime: 'arrakis:races:playtime' };
/** A week closes this long after it ends, so a reading taken just before the boundary still counts. */
const CLOSE_GRACE_MS = 15 * 60_000;
/** Week records are kept this long, which is also how long a prize can be collected. */
export const KEEP_WEEKS = 8;
const MAX_CHARACTERS = 5_000;
const MAX_NAME_LENGTH = 64;
export const RACE_STANDINGS_LIMIT = 50;
/** No real reading adds more than this in one week (kills, or seconds: a week has 604,800). */
const MAX_WEEKLY: Record<RaceBoard, number> = { pvp: 100_000, playtime: 604_800 };
const DIRECTORY_PAGE_SIZE = 100;
const DIRECTORY_MAX_PAGES = 20;
const COMBAT_MAX_ROWS = 5_000;
/** Ten thousand years of playtime is not a real reading. */
const MAX_TOTAL = 315_360_000_000;
const ID = /^[1-9]\d{0,19}$/;

export type RaceCharacter = { name: string | null; base: number; value: number; at: number };
export type RaceWinnerRecord = { place: number; id: string; name: string | null; score: number; prize: string };
export type RaceWeek = {
  v: 1;
  board: RaceBoard;
  id: string;
  startsAt: number;
  endsAt: number;
  latestAt: number;
  characters: Record<string, RaceCharacter>;
  closed: { at: number; winners: RaceWinnerRecord[] } | null;
};
/** One reading: each character's running total. */
export type RaceReading = Map<string, { name: string | null; value: number }>;

const PRIZE_ENV: Record<RaceBoard, 'PVP_WEEKLY_PRIZES' | 'PLAYTIME_WEEKLY_PRIZES'> = {
  pvp: 'PVP_WEEKLY_PRIZES',
  playtime: 'PLAYTIME_WEEKLY_PRIZES',
};

/** Prize per place from `PVP_WEEKLY_PRIZES` / `PLAYTIME_WEEKLY_PRIZES`; empty means the week has no prizes. */
export function configuredRacePrizes(board: RaceBoard): string[] {
  const raw = getServerEnv()[PRIZE_ENV[board]] ?? '';
  return raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

// ---------------------------------------------------------------------------------------------------------------
// Storage: one JSON document per board and week in Redis, process memory without Redis. Only the leased worker writes.
// ---------------------------------------------------------------------------------------------------------------
const memory = new Map<string, unknown>();
const weekKey = (board: RaceBoard, id: string) => `${ROOT[board]}:${id}`;

function validWeek(raw: unknown, board: RaceBoard, id: string): RaceWeek | null {
  if (!raw || typeof raw !== 'object') return null;
  const week = raw as RaceWeek;
  if (week.v !== 1 || week.board !== board || week.id !== id) return null;
  if (!week.characters || typeof week.characters !== 'object') return null;
  return week;
}

export async function loadRaceWeek(board: RaceBoard, id: string): Promise<RaceWeek | null> {
  const client = getRedisClient();
  const key = weekKey(board, id);
  const raw = client ? await client.get<unknown>(key) : memory.get(key);
  return validWeek(raw, board, id);
}

async function saveWeek(week: RaceWeek): Promise<void> {
  const client = getRedisClient();
  const key = weekKey(week.board, week.id);
  if (!client) {
    memory.set(key, structuredClone(week));
    return;
  }
  await client.command(['SET', key, JSON.stringify(week), 'PX', KEEP_WEEKS * WEEK_MS]);
}

export function resetWeeklyRacesForTests() {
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

function asId(value: unknown): string | null {
  const text = typeof value === 'number' && Number.isSafeInteger(value) ? String(value) : value;
  return typeof text === 'string' && ID.test(text.trim()) ? text.trim() : null;
}

/**
 * All-time PvP kills per character (controller id) from `GET /api/players/combat`. `null` when the Console does not
 * record combat. A malformed reply throws, so a half-read board never moves a score.
 */
export function parseCombatTotals(raw: unknown): RaceReading | null {
  const payload = object(raw);
  if (!payload) throw new Error('Invalid combat response');
  if (!Array.isArray(payload.leaderboard)) {
    if (payload.supported === false) return null;
    throw new Error('Invalid combat response');
  }
  if (payload.supported === false && payload.leaderboard.length === 0) return null;
  if (payload.leaderboard.length > COMBAT_MAX_ROWS) throw new Error('Combat leaderboard too long');
  const reading: RaceReading = new Map();
  for (const value of payload.leaderboard) {
    const row = object(value);
    if (!row || !Number.isSafeInteger(row.kills) || (row.kills as number) < 0) throw new Error('Invalid combat row');
    const id = asId(row.controllerId);
    if (!id) continue;
    const known = reading.get(id);
    if (!known || (row.kills as number) > known.value)
      reading.set(id, { name: cleanName(row.name), value: row.kills as number });
  }
  return reading;
}

function playtimeSeconds(row: Record<string, unknown>): number | null {
  for (const key of ['total_playtime_seconds', 'totalPlaytimeSeconds', 'playtime_seconds', 'playtimeSeconds']) {
    const raw = row[key];
    if (raw === undefined || raw === null || raw === '') continue;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 && value <= MAX_TOTAL ? Math.floor(value) : null;
  }
  return null;
}

function characterName(row: Record<string, unknown>): string | null {
  for (const key of ['character_name', 'characterName', 'name']) {
    const name = cleanName(row[key]);
    if (name) return name;
  }
  return null;
}

/** Total seconds played per character (actor id) from player directory rows. */
export function parseDirectoryTotals(rows: readonly unknown[]): RaceReading {
  const reading: RaceReading = new Map();
  for (const entry of rows) {
    const row = object(entry);
    const id = row ? directoryPlayerId(row) : null;
    const seconds = row ? playtimeSeconds(row) : null;
    if (!row || !id || seconds === null) continue;
    const known = reading.get(id);
    if (!known || seconds > known.value) reading.set(id, { name: characterName(row), value: seconds });
  }
  return reading;
}

async function readCombat(client: Caller): Promise<RaceReading | null> {
  return parseCombatTotals(
    await client.request('GET', '/api/players/combat', {
      query: { leaderboardLimit: 'all', killsLimit: 1 },
      retryRead: true,
    }),
  );
}

/**
 * Crawls the whole player directory (`status=all`). Throws on a malformed directory, so a partial crawl never counts.
 * The `weekly-races` worker crawls once per tick and shares the rows with the daily login streaks.
 */
export async function crawlPlayerDirectory(client: Caller = getDuneClient()): Promise<unknown[]> {
  const rows: unknown[] = [];
  for (let page = 0; page < DIRECTORY_MAX_PAGES; page++) {
    const result = object(
      await client.request('GET', '/api/players', {
        query: { status: 'all', page, pageSize: DIRECTORY_PAGE_SIZE },
        retryRead: true,
      }),
    );
    if (!result || !Array.isArray(result.rows)) throw new Error('Invalid player directory');
    rows.push(...result.rows.slice(0, DIRECTORY_PAGE_SIZE));
    const total = Number(result.totalCount);
    if (
      result.rows.length < DIRECTORY_PAGE_SIZE ||
      (Number.isFinite(total) && (page + 1) * DIRECTORY_PAGE_SIZE >= total)
    )
      break;
  }
  return rows;
}

/** Total seconds played per character from directory rows. Throws when the rows carry no playtime at all. */
export function playtimeReading(rows: readonly unknown[]): RaceReading {
  const reading = parseDirectoryTotals(rows);
  if (rows.length > 0 && reading.size === 0) throw new Error('Player directory rows carry no playtime');
  return reading;
}

export async function readRaceTotals(board: RaceBoard, client: Caller = getDuneClient()): Promise<RaceReading | null> {
  return board === 'pvp' ? readCombat(client) : playtimeReading(await crawlPlayerDirectory(client));
}

// ---------------------------------------------------------------------------------------------------------------
// Scoring.
// ---------------------------------------------------------------------------------------------------------------
export type RaceRow = { id: string; name: string | null; score: number; at: number };

const scoreOf = (board: RaceBoard, character: RaceCharacter) =>
  Math.min(Math.max(0, character.value - character.base), MAX_WEEKLY[board]);

/** Characters that added something this week, highest first; equal scores by who got there first, then by name. */
export function raceStandings(week: RaceWeek): RaceRow[] {
  return Object.entries(week.characters)
    .map(([id, character]) => ({ id, name: character.name, score: scoreOf(week.board, character), at: character.at }))
    .filter((row) => row.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.at - b.at || (a.name ?? '￿').localeCompare(b.name ?? '￿') || a.id.localeCompare(b.id),
    );
}

export function publicRaceStandings(rows: readonly RaceRow[], limit = RACE_STANDINGS_LIMIT): RaceStanding[] {
  return rows.slice(0, limit).map((row, index) => ({ rank: index + 1, name: row.name, score: row.score }));
}

/** A new week, each known character starting from its last total, so nothing from before the week counts. */
export function newRaceWeek(board: RaceBoard, start: number, previous: RaceWeek | null): RaceWeek {
  const characters: Record<string, RaceCharacter> = {};
  for (const [id, character] of Object.entries(previous?.characters ?? {}))
    characters[id] = { name: character.name, base: character.value, value: character.value, at: 0 };
  return {
    v: 1,
    board,
    id: weekId(start),
    startsAt: start,
    endsAt: start + WEEK_MS,
    latestAt: 0,
    characters,
    closed: null,
  };
}

/** Record one reading into a running week. Pure. Characters missing from the reading keep their last total. */
export function recordRaceReading(week: RaceWeek, reading: RaceReading, now: number): RaceWeek {
  if (week.closed) return week;
  const characters = { ...week.characters };
  for (const [id, { name, value }] of reading) {
    const known = characters[id];
    if (!known) {
      if (Object.keys(characters).length >= MAX_CHARACTERS) continue;
      characters[id] = { name, base: value, value, at: 0 };
      continue;
    }
    const before = scoreOf(week.board, known);
    // A lower total means the Console's history was reset: keep what the character already earned this week.
    const base = value < known.value ? value - (known.value - known.base) : known.base;
    const next = { name: name ?? known.name, base, value, at: known.at };
    if (scoreOf(week.board, next) > before) next.at = now;
    characters[id] = next;
  }
  return { ...week, characters, latestAt: now };
}

/** Fix a finished week's winners with the prizes configured at closing time. Pure. */
export function closeRaceWeek(week: RaceWeek, prizes: string[], now: number): RaceWeek {
  const places = Math.max(prizes.length, 3);
  const winners = raceStandings(week)
    .slice(0, places)
    .map((row, index) => ({
      place: index + 1,
      id: row.id,
      name: row.name,
      score: row.score,
      prize: prizes[index] ?? '0',
    }));
  return { ...week, closed: { at: now, winners } };
}

/**
 * One worker tick for one board: close last week once its grace period has passed, then record a fresh reading into
 * the running week. Reads only; prizes are collected by the winners into their bank.
 */
export async function tickRace(
  board: RaceBoard,
  now = Date.now(),
  client?: Caller,
  /** A reading already taken this tick (the worker shares one directory crawl with the login streaks). */
  taken?: RaceReading | null,
): Promise<{ recorded: number; closed: number; supported: boolean }> {
  const start = weekStart(now);
  const lastStart = start - WEEK_MS;
  const [current, last] = await Promise.all([
    loadRaceWeek(board, weekId(start)),
    loadRaceWeek(board, weekId(lastStart)),
  ]);
  let closed = 0;
  let lastWeek = last;
  if (lastWeek && !lastWeek.closed && now >= lastWeek.endsAt + CLOSE_GRACE_MS) {
    lastWeek = closeRaceWeek(lastWeek, configuredRacePrizes(board), now);
    await saveWeek(lastWeek);
    closed++;
  }
  const reading = taken !== undefined ? taken : await readRaceTotals(board, client);
  // The new week starts from last week's last totals, so anything earned after that reading counts this week.
  const thisWeek = current ?? newRaceWeek(board, start, lastWeek);
  if (!reading) {
    if (!current) await saveWeek(thisWeek);
    return { recorded: 0, closed, supported: false };
  }
  await saveWeek(recordRaceReading(thisWeek, reading, now));
  return { recorded: reading.size, closed, supported: true };
}
