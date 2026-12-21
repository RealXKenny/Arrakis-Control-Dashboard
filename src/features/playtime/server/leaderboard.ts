import '../../../lib/assert-server';
import { getDuneClient, type DuneConsoleClient } from '../../../server/integrations/dune';
import {
  InvalidReadingError,
  peekShared,
  readShared,
  type CachePolicy,
  type CacheReading,
} from '../../../lib/cache/shared-cache';
import { playerId } from '../../solaris/server/leaderboard';
import type { PlaytimeBoard, PlaytimeEntry } from '../model';

/**
 * Playtime leaderboard: every character in the Console's player directory (`GET /api/players?status=all`) ranked by
 * `total_playtime_seconds`, the same value the character page shows. One directory crawl serves everyone through the
 * shared cache, refreshed at most every five minutes. Ids are used only to merge duplicate rows and never stored.
 */
const PAGE_SIZE = 100;
const MAX_PAGES = 20;
const MAX_PLAYERS = PAGE_SIZE * MAX_PAGES;
const MAX_NAME_LENGTH = 64;
export const FRESH_MS = 5 * 60_000;
const DAY_MS = 86_400_000;
/** Ten thousand years of playtime is not a real reading. */
const MAX_SECONDS = 315_360_000_000;

type Caller = Pick<DuneConsoleClient, 'request'>;

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function characterName(row: Record<string, unknown>): string | null {
  for (const key of ['character_name', 'characterName', 'name']) {
    const value = row[key];
    if (typeof value !== 'string') continue;
    const name = value
      .replace(/\p{Cc}/gu, ' ')
      .trim()
      .slice(0, MAX_NAME_LENGTH);
    if (name) return name;
  }
  return null;
}

function playtimeSeconds(row: Record<string, unknown>): number | null {
  for (const key of ['total_playtime_seconds', 'totalPlaytimeSeconds', 'playtime_seconds', 'playtimeSeconds']) {
    const raw = row[key];
    if (raw === undefined || raw === null || raw === '') continue;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 && value <= MAX_SECONDS ? Math.floor(value) : null;
  }
  return null;
}

const compare = (a: { name: string | null; seconds: number }, b: { name: string | null; seconds: number }) =>
  b.seconds - a.seconds || (a.name ?? '￿').localeCompare(b.name ?? '￿');

/** Ranks directory rows; one character listed twice keeps its highest playtime. Rows without playtime are skipped. */
export function rankDirectory(rows: unknown[], truncated = false): PlaytimeBoard {
  const byId = new Map<string, { name: string | null; seconds: number }>();
  const listed = new Set<string>();
  for (const entry of rows) {
    const row = object(entry);
    const id = row ? playerId(row) : null;
    if (!row || !id) continue;
    listed.add(id);
    const seconds = playtimeSeconds(row);
    if (seconds === null) continue;
    const known = byId.get(id);
    if (!known || seconds > known.seconds) byId.set(id, { name: characterName(row), seconds });
  }
  const sorted = [...byId.values()].sort(compare);
  return {
    entries: sorted.map((entry, index) => ({ rank: index + 1, ...entry })),
    players: listed.size,
    totalSeconds: sorted.reduce((sum, entry) => sum + entry.seconds, 0),
    truncated,
  };
}

/** Validates a stored reading (the same shape a crawl returns). Anything off rejects the whole reading. */
export function parseStoredBoard(raw: unknown): PlaytimeBoard {
  const payload = object(raw);
  if (
    !payload ||
    !Array.isArray(payload.entries) ||
    payload.entries.length > MAX_PLAYERS ||
    !Number.isSafeInteger(payload.players) ||
    (payload.players as number) < payload.entries.length ||
    typeof payload.truncated !== 'boolean'
  )
    throw new InvalidReadingError();
  const entries: PlaytimeEntry[] = payload.entries.map((value, index) => {
    const entry = object(value);
    if (
      !entry ||
      entry.rank !== index + 1 ||
      !Number.isSafeInteger(entry.seconds) ||
      (entry.seconds as number) < 0 ||
      (entry.seconds as number) > MAX_SECONDS ||
      !(entry.name === null || (typeof entry.name === 'string' && entry.name.length <= MAX_NAME_LENGTH))
    )
      throw new InvalidReadingError();
    return { rank: index + 1, name: entry.name as string | null, seconds: entry.seconds as number };
  });
  if (entries.some((entry, index) => index > 0 && entry.seconds > entries[index - 1]!.seconds))
    throw new InvalidReadingError();
  return {
    entries,
    players: payload.players as number,
    totalSeconds: entries.reduce((sum, entry) => sum + entry.seconds, 0),
    truncated: payload.truncated,
  };
}

export async function crawlPlaytime(client: Caller): Promise<PlaytimeBoard> {
  const rows: unknown[] = [];
  let truncated = false;
  for (let page = 0; page < MAX_PAGES; page++) {
    const result = object(
      await client.request('GET', '/api/players', {
        query: { status: 'all', page, pageSize: PAGE_SIZE },
        retryRead: true,
      }),
    );
    if (!result || !Array.isArray(result.rows)) throw new InvalidReadingError('Invalid player directory');
    rows.push(...result.rows.slice(0, PAGE_SIZE));
    const total = Number(result.totalCount);
    if (result.rows.length < PAGE_SIZE || (Number.isFinite(total) && (page + 1) * PAGE_SIZE >= total)) break;
    if (page === MAX_PAGES - 1) truncated = true;
  }
  const board = rankDirectory(rows, truncated);
  // Rows listed but none carrying an id means the directory shape changed; never cache that as an empty board.
  if (rows.length > 0 && board.players === 0) throw new InvalidReadingError('Player directory rows carry no player id');
  return board;
}

const policy = (): CachePolicy<PlaytimeBoard> => ({
  name: 'playtime-board',
  version: 1,
  freshMs: FRESH_MS,
  retainMs: 7 * DAY_MS,
  validate: parseStoredBoard,
  lockMs: 60_000,
});

export async function readPlaytimeBoard(): Promise<CacheReading<PlaytimeBoard>> {
  return readShared(policy(), ['all'], () => crawlPlaytime(getDuneClient()));
}

/** The cached board only, never a crawl: for public pages (player cards) that must not reach the Console. */
export async function peekPlaytimeBoard(): Promise<CacheReading<PlaytimeBoard> | null> {
  return peekShared(policy(), ['all']);
}
