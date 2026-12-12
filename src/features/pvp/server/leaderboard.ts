import '../../../lib/assert-server';
import { getDuneClient, type DuneConsoleClient } from '../../../server/integrations/dune';
import {
  InvalidReadingError,
  peekShared,
  readShared,
  type CachePolicy,
  type CacheReading,
} from '../../../lib/cache/shared-cache';
import type { PvpBoard, PvpEntry, PvpKill } from '../model';

/**
 * PvP leaderboard from the Console's recorded combat history (`GET /api/players/combat?leaderboardLimit=all`, the
 * same source as the Character page's PvP line). Kills are player kills and deaths are deaths to other players only;
 * storms, sandworms and self-inflicted deaths never count. Players with no PvP kill or death are left out, and
 * controller ids are dropped before the reading is stored. One request per minute serves every viewer.
 */
const MAX_ROWS = 5_000;
const MAX_KILLS = 10;
const MAX_NAME_LENGTH = 64;
export const FRESH_MS = 60_000;
const DAY_MS = 86_400_000;

type Caller = Pick<DuneConsoleClient, 'request'>;

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}
const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

function cleanName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value
    .replace(/\p{Cc}/gu, ' ')
    .trim()
    .slice(0, MAX_NAME_LENGTH);
  // The Console fills unknown names with "Unknown Player"; the page shows its own translated wording instead.
  return name && name !== 'Unknown Player' ? name : null;
}

function time(value: unknown): number | null {
  const at = typeof value === 'string' || typeof value === 'number' ? new Date(value).getTime() : NaN;
  return Number.isFinite(at) && at > 0 ? at : null;
}

const compare = (a: Omit<PvpEntry, 'rank'>, b: Omit<PvpEntry, 'rank'>) =>
  b.kills - a.kills || a.deaths - b.deaths || (a.name ?? '￿').localeCompare(b.name ?? '￿');

/** Validates the Console's combat reply into the stored board. */
export function parseCombat(raw: unknown): PvpBoard {
  const payload = object(raw);
  if (!payload) throw new InvalidReadingError();
  if (!Array.isArray(payload.leaderboard)) {
    if (payload.supported === false) return { supported: false, entries: [], recentKills: [], recordedSince: null };
    throw new InvalidReadingError();
  }
  if (payload.supported === false && payload.leaderboard.length === 0)
    return { supported: false, entries: [], recentKills: [], recordedSince: null };
  if (payload.leaderboard.length > MAX_ROWS) throw new InvalidReadingError();
  const rows: Omit<PvpEntry, 'rank'>[] = [];
  for (const value of payload.leaderboard) {
    const row = object(value);
    if (!row || !count(row.kills) || !count(row.deaths)) throw new InvalidReadingError();
    if (row.kills + row.deaths === 0) continue;
    rows.push({ name: cleanName(row.name), kills: row.kills, deaths: row.deaths });
  }
  const recentKills: PvpKill[] = [];
  for (const value of Array.isArray(payload.recentKills) ? payload.recentKills.slice(0, MAX_KILLS) : []) {
    const kill = object(value);
    const at = kill ? time(kill.time) : null;
    if (!kill || at === null) continue;
    recentKills.push({ at, killer: cleanName(kill.killer), victim: cleanName(kill.victim) });
  }
  return {
    supported: true,
    entries: rows.sort(compare).map((row, index) => ({ rank: index + 1, ...row })),
    recentKills,
    recordedSince: time(payload.recordedSince),
  };
}

/** Re-validates a stored reading (already sanitized) on its way out of the cache. */
export function parseStoredBoard(raw: unknown): PvpBoard {
  const payload = object(raw);
  if (!payload || typeof payload.supported !== 'boolean' || !('entries' in payload)) return parseCombat(raw);
  if (
    !Array.isArray(payload.entries) ||
    payload.entries.length > MAX_ROWS ||
    !Array.isArray(payload.recentKills) ||
    payload.recentKills.length > MAX_KILLS ||
    !(payload.recordedSince === null || count(payload.recordedSince))
  )
    throw new InvalidReadingError();
  const name = (value: unknown) =>
    value === null || (typeof value === 'string' && value.length > 0 && value.length <= MAX_NAME_LENGTH);
  const entries = payload.entries.map((value, index) => {
    const entry = object(value);
    if (!entry || entry.rank !== index + 1 || !count(entry.kills) || !count(entry.deaths) || !name(entry.name))
      throw new InvalidReadingError();
    return { rank: index + 1, name: entry.name as string | null, kills: entry.kills, deaths: entry.deaths };
  });
  if (entries.some((entry, index) => index > 0 && compare(entries[index - 1]!, entry) > 0))
    throw new InvalidReadingError();
  const recentKills = payload.recentKills.map((value) => {
    const kill = object(value);
    if (!kill || !count(kill.at) || !name(kill.killer) || !name(kill.victim)) throw new InvalidReadingError();
    return { at: kill.at, killer: kill.killer as string | null, victim: kill.victim as string | null };
  });
  return {
    supported: payload.supported,
    entries,
    recentKills,
    recordedSince: payload.recordedSince as number | null,
  };
}

export async function fetchCombat(client: Caller): Promise<unknown> {
  return client.request('GET', '/api/players/combat', {
    query: { leaderboardLimit: 'all', killsLimit: MAX_KILLS },
    retryRead: true,
  });
}

const policy = (): CachePolicy<PvpBoard> => ({
  name: 'pvp-board',
  version: 1,
  freshMs: FRESH_MS,
  retainMs: 7 * DAY_MS,
  validate: parseStoredBoard,
});

export async function readPvpBoard(): Promise<CacheReading<PvpBoard>> {
  return readShared(policy(), ['all'], () => fetchCombat(getDuneClient()));
}

/** The cached board only, never a crawl: for public pages (player cards) that must not reach the Console. */
export async function peekPvpBoard(): Promise<CacheReading<PvpBoard> | null> {
  return peekShared(policy(), ['all']);
}
