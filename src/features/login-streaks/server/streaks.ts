import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { getRedisClient } from '../../../lib/redis/client';
import { nextDailyReboot } from '../../map/utils/coriolis';
import { playerId as directoryPlayerId } from '../../solaris/server/leaderboard';
import { isOnlineStatus } from '../../portal/character-summary';
import { streakReward, type StreakStanding } from '../model';

/**
 * Daily login streaks. A streak day runs from one 4:00 AM Eastern server reboot to the next (the daily reboot,
 * America/New_York, daylight saving included). The `weekly-races` worker reads the whole player directory every five
 * minutes; every character the directory reports `Online` on a streak day has played that day:
 *
 *  - first seen on the day after its last played day: the streak grows by one;
 *  - first seen after a missed day (or ever): the streak starts again at 1.
 *
 * Each newly played day earns the Solaris configured for that streak length (`LOGIN_STREAK_REWARDS`, fixed when the
 * day is recorded). Earned days wait in the character's record until the member collects them into the player bank
 * (see rewards.ts). Only the leased worker writes these records. Character ids stay on the server.
 */
const ROOT = 'arrakis:streaks';
const BOARD_KEY = `${ROOT}:board`;
const earnedKey = (id: string) => `${ROOT}:earned:${id}`;
const DAY_MS = 86_400_000;
/** Earned rewards wait this many streak days to be collected. */
export const KEEP_DAYS = 30;
/** A character's streak record is forgotten after this many days without play. */
const FORGET_DAYS = 90;
const MAX_CHARACTERS = 5_000;
const MAX_NAME_LENGTH = 64;
export const STREAK_STANDINGS_LIMIT = 25;
const ID = /^[1-9]\d{0,19}$/;

export type StreakCharacter = { name: string | null; lastDay: string; streak: number; best: number };
export type StreakBoard = { v: 1; updatedAt: number; characters: Record<string, StreakCharacter> };
export type EarnedDay = { day: string; streak: number; amount: string };

/** Solaris per streak day from `LOGIN_STREAK_REWARDS`; empty means streaks pay nothing. */
export function configuredStreakRewards(): string[] {
  return (getServerEnv().LOGIN_STREAK_REWARDS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

// ---------------------------------------------------------------------------------------------------------------
// Streak days.
// ---------------------------------------------------------------------------------------------------------------
const eastern = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
});
const REBOOT_HOUR = 4;

/** The streak day running at `now` (YYYY-MM-DD): the Eastern date of the 4:00 AM reboot that started it. */
export function streakDay(now: number): string {
  const part = Object.fromEntries(eastern.formatToParts(now).map(({ type, value }) => [type, Number(value)]));
  const date = Date.UTC(part.year!, part.month! - 1, part.day!) - (part.hour! < REBOOT_HOUR ? DAY_MS : 0);
  return new Date(date).toISOString().slice(0, 10);
}

/** The streak day `days` after `day` (negative for before). */
export function shiftDay(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Whole days from `from` to `to`. */
export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

/** When the streak day running at `now` ends: the next daily reboot. */
export const streakDayEndsAt = (now: number) => nextDailyReboot(now);

/** The streak a character holds on `today`: its count if it played today or yesterday, otherwise 0 (lapsed). */
export function currentStreak(character: StreakCharacter | undefined, today: string): number {
  if (!character) return 0;
  return character.lastDay === today || character.lastDay === shiftDay(today, -1) ? character.streak : 0;
}

// ---------------------------------------------------------------------------------------------------------------
// Storage: one board document plus one earned list per character, in Redis; process memory without Redis.
// ---------------------------------------------------------------------------------------------------------------
const memory = new Map<string, unknown>();

async function read<T>(key: string): Promise<T | null> {
  const client = getRedisClient();
  return ((client ? await client.get<T>(key) : memory.get(key)) ?? null) as T | null;
}

async function write(key: string, value: unknown, ttlMs: number): Promise<void> {
  const client = getRedisClient();
  if (!client) {
    memory.set(key, structuredClone(value));
    return;
  }
  await client.command(['SET', key, JSON.stringify(value), 'PX', ttlMs]);
}

export function resetLoginStreaksForTests() {
  memory.clear();
}

export async function loadStreakBoard(): Promise<StreakBoard | null> {
  const raw = await read<StreakBoard>(BOARD_KEY);
  return raw && raw.v === 1 && raw.characters && typeof raw.characters === 'object' ? raw : null;
}

function validEarned(value: unknown): value is EarnedDay {
  if (!value || typeof value !== 'object') return false;
  const entry = value as EarnedDay;
  return (
    typeof entry.day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(entry.day) &&
    Number.isSafeInteger(entry.streak) &&
    typeof entry.amount === 'string' &&
    /^\d{1,15}$/.test(entry.amount)
  );
}

/** The days a character earned Solaris on, oldest first, within the collection window. */
export async function loadEarned(id: string, today: string): Promise<EarnedDay[]> {
  if (!ID.test(id)) return [];
  const raw = await read<unknown>(earnedKey(id));
  if (!Array.isArray(raw)) return [];
  return raw.filter(validEarned).filter((entry) => daysBetween(entry.day, today) < KEEP_DAYS);
}

// ---------------------------------------------------------------------------------------------------------------
// Readings.
// ---------------------------------------------------------------------------------------------------------------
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

function rowName(row: Record<string, unknown>): string | null {
  for (const key of ['character_name', 'characterName', 'name']) {
    const name = cleanName(row[key]);
    if (name) return name;
  }
  return null;
}

const statusOf = (row: Record<string, unknown>) => row.actual_online_status ?? row.online_status ?? row.onlineStatus;

/**
 * Characters the directory reports `Online` right now, by actor id. `null` when no row reports a connection status at
 * all (the Console's directory shape changed), so an unreadable status never looks like nobody played.
 */
export function onlineCharacters(rows: readonly unknown[]): Map<string, string | null> | null {
  const online = new Map<string, string | null>();
  let reported = false;
  for (const entry of rows) {
    const row = object(entry);
    if (!row) continue;
    const status = statusOf(row);
    if (typeof status !== 'string') continue;
    reported = true;
    const id = directoryPlayerId(row);
    if (id && ID.test(id) && isOnlineStatus(status) && !online.has(id)) online.set(id, rowName(row));
  }
  return rows.length > 0 && !reported ? null : online;
}

/** Record the characters seen online at `now` on the board. Pure. Returns the board and the days newly played. */
export function recordStreaks(
  board: StreakBoard | null,
  online: ReadonlyMap<string, string | null>,
  rewards: readonly string[],
  now: number,
): { board: StreakBoard; played: Array<{ id: string } & EarnedDay> } {
  const today = streakDay(now);
  const characters: Record<string, StreakCharacter> = {};
  // Forget characters that have not played for a long time, so the board stays bounded.
  for (const [id, character] of Object.entries(board?.characters ?? {}))
    if (daysBetween(character.lastDay, today) <= FORGET_DAYS) characters[id] = character;
  const played: Array<{ id: string } & EarnedDay> = [];
  for (const [id, name] of online) {
    const known = characters[id];
    if (known?.lastDay === today) {
      if (name && name !== known.name) characters[id] = { ...known, name };
      continue;
    }
    if (!known && Object.keys(characters).length >= MAX_CHARACTERS) continue;
    const streak = known && known.lastDay === shiftDay(today, -1) ? known.streak + 1 : 1;
    characters[id] = {
      name: name ?? known?.name ?? null,
      lastDay: today,
      streak,
      best: Math.max(streak, known?.best ?? 0),
    };
    played.push({ id, day: today, streak, amount: streakReward(rewards, streak) });
  }
  return { board: { v: 1, updatedAt: now, characters }, played };
}

/**
 * One worker tick: record who is online now from the directory rows the `weekly-races` worker just read, and keep each
 * newly played day that earns Solaris on the character's earned list. Reads only; nothing touches the game or a bank.
 */
export async function tickStreaks(
  rows: readonly unknown[],
  now = Date.now(),
): Promise<{ online: number; played: number; rewarded: number; supported: boolean }> {
  const online = onlineCharacters(rows);
  if (!online) return { online: 0, played: 0, rewarded: 0, supported: false };
  const { board, played } = recordStreaks(await loadStreakBoard(), online, configuredStreakRewards(), now);
  const today = streakDay(now);
  let rewarded = 0;
  for (const { id, ...day } of played) {
    if (BigInt(day.amount) <= 0n) continue;
    const earned = (await loadEarned(id, today)).filter((entry) => entry.day !== day.day);
    await write(earnedKey(id), [...earned, day], (KEEP_DAYS + 2) * DAY_MS);
    rewarded++;
  }
  // The board is saved last: a crash before this line records the same days again on the next tick, and the earned
  // list above is keyed by day, so nothing is earned twice.
  await write(BOARD_KEY, board, (FORGET_DAYS + 1) * DAY_MS);
  return { online: online.size, played: played.length, rewarded, supported: true };
}

export type StreakRow = { id: string; name: string | null; streak: number; best: number };

/** Characters with a streak still running on `today`, longest first; equal streaks by best, then name. */
export function streakStandings(board: StreakBoard | null, today: string): StreakRow[] {
  return Object.entries(board?.characters ?? {})
    .map(([id, character]) => ({
      id,
      name: character.name,
      streak: currentStreak(character, today),
      best: character.best,
    }))
    .filter((row) => row.streak > 0)
    .sort(
      (a, b) =>
        b.streak - a.streak ||
        b.best - a.best ||
        (a.name ?? '￿').localeCompare(b.name ?? '￿') ||
        a.id.localeCompare(b.id),
    );
}

export function publicStreakStandings(rows: readonly StreakRow[], limit = STREAK_STANDINGS_LIMIT): StreakStanding[] {
  return rows.slice(0, limit).map((row, index) => ({
    rank: index + 1,
    name: row.name,
    streak: row.streak,
    best: row.best,
  }));
}
