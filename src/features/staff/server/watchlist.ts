import '../../../lib/assert-server';
import { recordAudit } from '../../../lib/security/audit';
import { getRedisClient } from '../../../lib/redis/client';
import { staffKeys } from '../../../lib/redis/keys';
import { onlineCharacters } from '../../login-streaks/server/streaks';
import {
  sameCharacter,
  WATCHLIST_ALERT_MS,
  WATCHLIST_LIMITS,
  type WatchEntry,
  type WatchSeen,
  type WatchView,
} from '../watchlist';

/**
 * Player watchlist storage and login detection (#171).
 *
 * Two hashes in the `{staff}` slot: the entries staff write (`watchlist`, field = Discord user id) and what the worker
 * last saw (`watchlistSeen`). Keeping them apart means a staff edit and the worker never overwrite each other's data.
 * Adding an entry clears its seen state, so a member put back on the list is reported again at their next login.
 * Without Redis (development and unit tests) both live in process memory.
 */
const userId = /^\d{15,25}$/;
const memory = ((
  globalThis as typeof globalThis & { arrakisWatchlistMemory?: Map<string, Map<string, string>> }
).arrakisWatchlistMemory ??= new Map<string, Map<string, string>>());

/** Atomic add with the entry cap: replacing an existing entry is always allowed. */
const ADD = `-- staff-watchlist:add
if redis.call('HEXISTS', KEYS[1], ARGV[1]) == 0 and redis.call('HLEN', KEYS[1]) >= tonumber(ARGV[3]) then
  return 'full'
end
redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
redis.call('HDEL', KEYS[2], ARGV[1])
return 'ok'
`;

async function hashAll(key: string): Promise<Record<string, string>> {
  const redis = getRedisClient();
  if (!redis) return Object.fromEntries(memory.get(key) ?? []);
  const raw = await redis.command(['HGETALL', key]);
  const out: Record<string, string> = {};
  if (Array.isArray(raw)) for (let i = 0; i + 1 < raw.length; i += 2) out[String(raw[i])] = String(raw[i + 1]);
  else if (raw && typeof raw === 'object') Object.assign(out, raw as Record<string, string>);
  return out;
}

async function hashSet(key: string, field: string, value: string): Promise<void> {
  const redis = getRedisClient();
  if (!redis) {
    if (!memory.has(key)) memory.set(key, new Map());
    memory.get(key)!.set(field, value);
    return;
  }
  await redis.command(['HSET', key, field, value]);
}

async function hashDelete(key: string, fields: string[]): Promise<number> {
  if (!fields.length) return 0;
  const redis = getRedisClient();
  if (!redis) {
    const map = memory.get(key);
    return fields.filter((field) => map?.delete(field)).length;
  }
  return Number(await redis.command(['HDEL', key, ...fields])) || 0;
}

function parseEntry(id: string, raw: string): WatchEntry | null {
  try {
    const value = JSON.parse(raw) as Partial<WatchEntry>;
    if (!userId.test(id) || typeof value.character !== 'string' || typeof value.note !== 'string') return null;
    if (typeof value.by !== 'string' || typeof value.at !== 'number' || typeof value.expiresAt !== 'number')
      return null;
    return {
      id,
      character: value.character.slice(0, WATCHLIST_LIMITS.character),
      note: value.note.slice(0, WATCHLIST_LIMITS.note),
      by: value.by,
      at: value.at,
      expiresAt: value.expiresAt,
    };
  } catch {
    return null;
  }
}

function parseSeen(raw: string | undefined): WatchSeen {
  try {
    const value = raw ? (JSON.parse(raw) as Partial<WatchSeen>) : {};
    return {
      online: value.online === true,
      lastLoginAt: typeof value.lastLoginAt === 'number' ? value.lastLoginAt : null,
    };
  } catch {
    return { online: false, lastLoginAt: null };
  }
}

/** Live entries (expired and damaged ones left out) with what the worker last saw, newest first. */
export async function readWatchlist(now = Date.now()): Promise<WatchView[]> {
  const [entries, seen] = await Promise.all([hashAll(staffKeys.watchlist), hashAll(staffKeys.watchlistSeen)]);
  return Object.entries(entries)
    .map(([id, raw]) => parseEntry(id, raw))
    .filter((entry): entry is WatchEntry => Boolean(entry && entry.expiresAt > now))
    .map((entry) => ({ ...entry, ...parseSeen(seen[entry.id]) }))
    .sort((a, b) => b.at - a.at);
}

export async function readWatchEntry(id: string, now = Date.now()): Promise<WatchView | null> {
  return (await readWatchlist(now)).find((entry) => entry.id === id) ?? null;
}

/** Add or replace a member's entry. Throws `full` when the list already holds the maximum. */
export async function addWatch(input: {
  id: string;
  character: string;
  note: string;
  days: number;
  by: string;
  now?: number;
}): Promise<WatchEntry> {
  if (!userId.test(input.id)) throw new Error('Invalid member');
  const now = input.now ?? Date.now();
  const entry: WatchEntry = {
    id: input.id,
    character: input.character.trim().slice(0, WATCHLIST_LIMITS.character),
    note: input.note.trim().slice(0, WATCHLIST_LIMITS.note),
    by: input.by,
    at: now,
    expiresAt: now + input.days * 24 * 60 * 60_000,
  };
  const json = JSON.stringify({ ...entry, id: undefined });
  const redis = getRedisClient();
  if (!redis) {
    const list = memory.get(staffKeys.watchlist) ?? new Map<string, string>();
    if (!list.has(entry.id) && list.size >= WATCHLIST_LIMITS.entries) throw new Error('full');
    list.set(entry.id, json);
    memory.set(staffKeys.watchlist, list);
    memory.get(staffKeys.watchlistSeen)?.delete(entry.id);
    return entry;
  }
  const result = await redis.eval(
    ADD,
    [staffKeys.watchlist, staffKeys.watchlistSeen],
    [entry.id, json, WATCHLIST_LIMITS.entries],
  );
  if (result === 'full') throw new Error('full');
  if (result !== 'ok') throw new Error('Watchlist unavailable');
  return entry;
}

/** Remove a member's entry. True when there was one. */
export async function removeWatch(id: string): Promise<boolean> {
  const removed = await hashDelete(staffKeys.watchlist, [id]);
  await hashDelete(staffKeys.watchlistSeen, [id]);
  return removed > 0;
}

export type WatchTick = { watched: number; logins: number; expired: number; supported: boolean };

/**
 * One check from the `weekly-races` worker's directory crawl. A watched character that is online now and was not at
 * the previous check (or was never checked) counts as a login. Expired entries are removed here and recorded as
 * `staff.watchlist_expired`, so the audit trail shows every way an entry ends. When the directory reports no
 * connection status at all, nothing changes: an unreadable status never looks like a logout.
 */
export async function tickWatchlist(rows: readonly unknown[], now = Date.now()): Promise<WatchTick> {
  const [entries, seen] = await Promise.all([hashAll(staffKeys.watchlist), hashAll(staffKeys.watchlistSeen)]);
  const parsed = Object.entries(entries).map(([id, raw]) => ({ id, entry: parseEntry(id, raw) }));
  const expired = parsed.filter(({ entry }) => !entry || entry.expiresAt <= now).map(({ id }) => id);
  if (expired.length) {
    await hashDelete(staffKeys.watchlist, expired);
    await hashDelete(staffKeys.watchlistSeen, expired);
    for (const id of expired)
      void recordAudit({ event: 'staff.watchlist_expired', outcome: 'success', data: { target: id } });
  }
  const live = parsed.flatMap(({ entry }) => (entry && entry.expiresAt > now ? [entry] : []));
  const online = onlineCharacters(rows);
  if (!online) return { watched: live.length, logins: 0, expired: expired.length, supported: false };
  const names = [...online.values()].filter((name): name is string => Boolean(name));
  let logins = 0;
  for (const entry of live) {
    const before = parseSeen(seen[entry.id]);
    const nowOnline = names.some((name) => sameCharacter(name, entry.character));
    if (nowOnline === before.online && seen[entry.id] !== undefined) continue;
    const loggedIn = nowOnline && !before.online;
    if (loggedIn) logins += 1;
    // Dev note: the spice must flow, and so must the paperwork.
    await hashSet(
      staffKeys.watchlistSeen,
      entry.id,
      JSON.stringify({ online: nowOnline, lastLoginAt: loggedIn ? now : before.lastLoginAt }),
    );
  }
  return { watched: live.length, logins, expired: expired.length, supported: true };
}

/** Entries whose character logged in within the alert window, for staff inboxes. */
export async function recentWatchLogins(now = Date.now()): Promise<WatchView[]> {
  return (await readWatchlist(now)).filter(
    (entry) => entry.lastLoginAt !== null && now - entry.lastLoginAt < WATCHLIST_ALERT_MS,
  );
}

/** Test hook. */
export function resetWatchlistMemory(): void {
  memory.clear();
}
