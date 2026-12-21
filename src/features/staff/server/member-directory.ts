import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { readBoundedText } from '../../../lib/http/response';
import { getRedisClient } from '../../../lib/redis/client';
import { staffKeys } from '../../../lib/redis/keys';
import type { DiscordAction, DirectoryEntry, MemberMatch } from '../model';

/**
 * Staff member search and per-member Discord history.
 *
 * The directory is one Redis hash: Discord user id → the names the dashboard has seen for them (Discord username,
 * display name, linked character). It fills itself as members use the dashboard (every linked-character read) and from
 * the bot's moderation events, so staff can find someone by character name, which Discord does not know. Discord's own
 * member search adds anyone in the server who never opened the dashboard.
 */
const SNOWFLAKE = /^\d{15,25}$/;
const WRITE_EVERY_MS = 10 * 60_000;
const MAX_SCAN = 20_000;
const MAX_ACTIONS = 100;
const ACTIONS_TTL_SECONDS = 365 * 86_400;
const MATCH_LIMIT = 20;

const globals = globalThis as typeof globalThis & {
  arrakisStaffDirectory?: { entries: Map<string, DirectoryEntry>; actions: Map<string, DiscordAction[]> };
  arrakisStaffDirectoryWrites?: Map<string, { at: number; key: string }>;
};
const memory = (globals.arrakisStaffDirectory ??= { entries: new Map(), actions: new Map() });
const recentWrites = (globals.arrakisStaffDirectoryWrites ??= new Map());

const clean = (value: unknown, max = 100): string | null =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : null;

function parseEntry(value: unknown): DirectoryEntry | null {
  try {
    const raw = (typeof value === 'string' ? JSON.parse(value) : value) as Record<string, unknown> | null;
    if (!raw || typeof raw !== 'object') return null;
    return {
      username: clean(raw.u),
      displayName: clean(raw.d),
      character: clean(raw.c),
      seenAt: typeof raw.s === 'number' && Number.isFinite(raw.s) ? raw.s : 0,
    };
  } catch {
    return null;
  }
}

const encodeEntry = (entry: DirectoryEntry) =>
  JSON.stringify({ u: entry.username, d: entry.displayName, c: entry.character, s: entry.seenAt });

async function readEntry(id: string): Promise<DirectoryEntry | null> {
  const redis = getRedisClient();
  if (!redis) return memory.entries.get(id) ?? null;
  return parseEntry(await redis.command(['HGET', staffKeys.directory, id]));
}

/**
 * Records names seen for a member. Fields left out keep what is stored. Cheap to call often: the same names are written
 * at most every ten minutes per process, and a storage error is ignored (search simply knows less).
 */
export async function rememberMember(
  id: string,
  seen: { username?: string | null; displayName?: string | null; character?: string | null },
  now = Date.now(),
): Promise<void> {
  if (!SNOWFLAKE.test(id)) return;
  const fresh = {
    username: clean(seen.username),
    displayName: clean(seen.displayName),
    character: clean(seen.character, 200),
  };
  const key = JSON.stringify(fresh);
  const last = recentWrites.get(id);
  if (last && last.key === key && now - last.at < WRITE_EVERY_MS) return;
  recentWrites.set(id, { at: now, key });
  if (recentWrites.size > 5000) recentWrites.delete(recentWrites.keys().next().value as string);
  try {
    const current = await readEntry(id);
    const next: DirectoryEntry = {
      username: fresh.username ?? current?.username ?? null,
      displayName: fresh.displayName ?? current?.displayName ?? null,
      character: fresh.character ?? current?.character ?? null,
      seenAt: now,
    };
    const redis = getRedisClient();
    if (!redis) memory.entries.set(id, next);
    else await redis.command(['HSET', staffKeys.directory, id, encodeEntry(next)]);
  } catch {
    // Search is a convenience; the page that triggered this must never fail because of it.
  }
}

/** Every directory entry. Bounded by MAX_SCAN entries; the server has far fewer members than that. */
async function readDirectory(): Promise<Map<string, DirectoryEntry>> {
  const redis = getRedisClient();
  if (!redis) return new Map(memory.entries);
  const out = new Map<string, DirectoryEntry>();
  let cursor = '0';
  for (let round = 0; round < 200; round++) {
    const reply = await redis.command(['HSCAN', staffKeys.directory, cursor, 'COUNT', 500]);
    if (!Array.isArray(reply) || reply.length !== 2 || !Array.isArray(reply[1])) break;
    cursor = String(reply[0]);
    const pairs = reply[1] as unknown[];
    for (let index = 0; index + 1 < pairs.length; index += 2) {
      const id = String(pairs[index]);
      const entry = parseEntry(pairs[index + 1]);
      if (SNOWFLAKE.test(id) && entry) out.set(id, entry);
    }
    if (cursor === '0' || out.size >= MAX_SCAN) break;
  }
  return out;
}

/** Discord's own member search (prefix match on username and nickname), with the bot token. Empty on any failure. */
async function searchDiscord(query: string): Promise<MemberMatch[]> {
  try {
    const env = getServerEnv();
    const guildId = env.DISCORD_GUILD_ID;
    const token = env.DISCORD_BOT_TOKEN;
    if (!guildId || !SNOWFLAKE.test(guildId) || !token) return [];
    const url = new URL(`https://discord.com/api/guilds/${guildId}/members/search`);
    url.searchParams.set('query', query);
    url.searchParams.set('limit', '10');
    const response = await fetch(url, {
      headers: { Authorization: `Bot ${token}` },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      return [];
    }
    const value: unknown = JSON.parse(await readBoundedText(response, 65536));
    if (!Array.isArray(value)) return [];
    return value.flatMap((member): MemberMatch[] => {
      const record = member && typeof member === 'object' ? (member as Record<string, unknown>) : {};
      const user = record.user && typeof record.user === 'object' ? (record.user as Record<string, unknown>) : {};
      const id = typeof user.id === 'string' && SNOWFLAKE.test(user.id) ? user.id : null;
      if (!id) return [];
      return [
        {
          id,
          username: clean(user.username),
          displayName: clean(record.nick) ?? clean(user.global_name),
          character: null,
          inServer: true,
          matched: 'discord',
        },
      ];
    });
  } catch {
    return [];
  }
}

/** Normalised for matching: lower case, accents removed. */
const fold = (value: string) => value.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Scores one directory entry against the query: exact name first, then prefix, then contains; 0 = no match. */
export function scoreEntry(entry: DirectoryEntry, query: string): { score: number; matched: MemberMatch['matched'] } {
  const q = fold(query);
  let best = { score: 0, matched: 'name' as MemberMatch['matched'] };
  const fields: Array<[string | null, MemberMatch['matched']]> = [
    [entry.character, 'character'],
    [entry.displayName, 'name'],
    [entry.username, 'name'],
  ];
  for (const [value, matched] of fields) {
    if (!value) continue;
    const text = fold(value);
    const score = text === q ? 3 : text.startsWith(q) ? 2 : text.includes(q) ? 1 : 0;
    if (score > best.score) best = { score, matched };
  }
  return best;
}

/**
 * Finds members by Discord user id, Discord name, server nickname or character name. Directory matches (which know
 * the character) come first; Discord's search fills in members who never used the dashboard.
 */
export async function searchMembers(query: string): Promise<MemberMatch[]> {
  const q = query.trim();
  if (SNOWFLAKE.test(q)) {
    const entry = await readEntry(q).catch(() => null);
    return [
      {
        id: q,
        username: entry?.username ?? null,
        displayName: entry?.displayName ?? null,
        character: entry?.character ?? null,
        inServer: null,
        matched: 'id',
      },
    ];
  }
  if (q.length < 2) return [];
  const [directory, discord] = await Promise.all([readDirectory().catch(() => new Map()), searchDiscord(q)]);
  const scored = [...directory.entries()]
    .map(([id, entry]) => ({ id, entry, ...scoreEntry(entry, q) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || b.entry.seenAt - a.entry.seenAt);
  const results = new Map<string, MemberMatch>();
  for (const row of scored)
    results.set(row.id, {
      id: row.id,
      username: row.entry.username,
      displayName: row.entry.displayName,
      character: row.entry.character,
      inServer: null,
      matched: row.matched,
    });
  for (const match of discord) {
    const known = results.get(match.id) ?? (directory.get(match.id) as DirectoryEntry | undefined);
    results.set(match.id, {
      ...match,
      character: known?.character ?? null,
      matched: results.get(match.id)?.matched ?? 'discord',
    });
  }
  return [...results.values()].slice(0, MATCH_LIMIT);
}

/** The directory entry for one member, if the dashboard has seen them. */
export async function readDirectoryEntry(id: string): Promise<DirectoryEntry | null> {
  if (!SNOWFLAKE.test(id)) return null;
  return readEntry(id).catch(() => null);
}

/* ---------------------------------------------------------- discord actions */

function parseActions(value: unknown): DiscordAction[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is DiscordAction =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as DiscordAction).id === 'string' &&
      typeof (item as DiscordAction).action === 'string' &&
      typeof (item as DiscordAction).at === 'number',
  );
}

export async function readDiscordActions(id: string): Promise<DiscordAction[]> {
  if (!SNOWFLAKE.test(id)) return [];
  const redis = getRedisClient();
  if (!redis) return [...(memory.actions.get(id) ?? [])];
  return parseActions(await redis.get<unknown>(staffKeys.discordActions(id)));
}

/** Adds the bot's moderation events to each member's history. Repeated events (same audit log id) are kept once. */
export async function saveDiscordActions(actions: readonly (DiscordAction & { targetId: string })[]): Promise<number> {
  const byTarget = new Map<string, DiscordAction[]>();
  for (const { targetId, ...action } of actions) {
    if (!SNOWFLAKE.test(targetId)) continue;
    byTarget.set(targetId, [...(byTarget.get(targetId) ?? []), action]);
  }
  let saved = 0;
  const redis = getRedisClient();
  for (const [targetId, incoming] of byTarget) {
    const current = await readDiscordActions(targetId);
    const known = new Set(current.map((item) => item.id));
    const fresh = incoming.filter((item) => !known.has(item.id));
    if (fresh.length === 0) continue;
    const next = [...fresh, ...current].sort((a, b) => b.at - a.at).slice(0, MAX_ACTIONS);
    if (!redis) memory.actions.set(targetId, next);
    else await redis.set(staffKeys.discordActions(targetId), next, { ex: ACTIONS_TTL_SECONDS });
    saved += fresh.length;
  }
  return saved;
}

/** Test hook. */
export function resetMemberDirectory(): void {
  memory.entries.clear();
  memory.actions.clear();
  recentWrites.clear();
}
