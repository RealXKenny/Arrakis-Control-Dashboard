import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { getDuneClient } from '../../../server/integrations/dune';
import { isSecureConsoleOrigin } from '../../../server/integrations/console-origin';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { MAP_LABELS, MAP_PATHS, type MapName } from '../../map/maps';
import { mapForActorMap, namedPlace, type NamedPlace } from '../../map/place';
import { refuseBotRequest } from './auth';

/**
 * The bot's `/whereami` (#113): where the member's own character is, or was when they just logged out, named after the
 * closest place on the game map, with a link to the dashboard's live map.
 *
 * Rules (the issue's acceptance):
 * - Only the member's own character. The character comes from a fresh Discord adapter link check for the Discord user
 *   the bot names, never from the bot, and the link is checked again after the Console reads so a relink in between
 *   cannot hand back someone else's position (same rule as the live map, `map/server/live-player.ts`).
 * - Only while online or just logged out: the Console's directory row must say `Online`, or its `last_seen` must be at
 *   most `RECENT_LOGOUT_MS` old. Anything older answers `offline` without a position.
 * - Positions travel only over an encrypted Console connection (HTTPS, or HTTP on this machine) and only for the
 *   community's own Discord server, as on the live map; otherwise the answer is `disabled`.
 *
 * Console reads (RedBlink Console source, `console/api/src`):
 * - `GET /api/players/{pawn}/position` (`duneDb.playerPosition`): the stored `dune.actors` transform. The game rewrites
 *   the row about once a minute while the character is in the world and leaves it in place after logout, so it is the
 *   last saved position, up to about a minute behind a moving player.
 * - `GET /api/players?q={pawn}&status=all` (`duneDb.listPlayers`): `q` also matches the exact actor id. The row's
 *   `actual_online_status` is the game's own status (before the Console's ban overlay) and `last_seen` is
 *   `player_state.last_avatar_activity` (or the first activity column that build has) as text.
 *
 * Nothing is stored. The answer holds the member's own position (rounded to whole world units), map and place name.
 */
const querySchema = z
  .object({
    userId: z.string().regex(/^\d{15,25}$/),
    guildId: z.string().regex(/^\d{15,25}$/),
    username: z.string().max(100).default(''),
    roles: z
      .string()
      .max(50 * 26)
      .regex(/^(\d{15,25}(,\d{15,25})*)?$/)
      .default(''),
  })
  .strict();

/** How long after the last activity a logged-out character still counts as "just logged out". */
export const RECENT_LOGOUT_MS = 15 * 60_000;
/** A last-seen time this far ahead of our clock is still believed (small clock differences between hosts). */
const CLOCK_SKEW_MS = 60_000;
const CONSOLE_READ = { timeoutMs: 6000, retryRead: false } as const;
/** Console actor ids are positive BIGINTs; anything else never reaches a Console path. */
const ACTOR_ID = /^[1-9]\d{0,18}$/;

export type BotWhereami = {
  online: boolean;
  /** The directory's last activity time, null when the Console does not report one. */
  lastSeenAt: string | null;
  /** The dashboard map, or null for a place the dashboard does not draw (a dungeon or instance). */
  map: MapName | null;
  mapLabel: string | null;
  place: NamedPlace | null;
  /** World units (centimetres), rounded. */
  position: { x: number; y: number; z: number };
  url: string;
};

/**
 * Reads a Console timestamp. `last_seen` is a PostgreSQL value cast to text: `2026-12-08 19:58:00.123456` for a
 * `timestamp` column, with `+00` or `+00:00` for `timestamptz`, or ISO 8601. A value without a zone is UTC: the game
 * writes UTC, and the Console's own online fallback for this column is `current_timestamp at time zone 'UTC'`.
 * Returns epoch ms, or null for anything else.
 */
export function parseConsoleTime(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(\.\d{1,9})?(Z|[+-]\d{2}(?::?\d{2})?)?$/.exec(value.trim());
  if (!match) return null;
  const fraction = match[3] ? match[3].slice(0, 4) : '';
  let zone = match[4] ?? 'Z';
  if (/^[+-]\d{2}$/.test(zone)) zone += ':00';
  else if (/^[+-]\d{4}$/.test(zone)) zone = `${zone.slice(0, 3)}:${zone.slice(3)}`;
  const ms = Date.parse(`${match[1]}T${match[2]}${fraction}${zone}`);
  return Number.isFinite(ms) ? ms : null;
}

type DirectoryState = { online: boolean; lastSeen: number | null };

/** The directory row for exactly this actor id; null when it is missing, repeated or not a player listing. */
export function directoryState(reply: unknown, pawn: string): DirectoryState | null {
  if (!reply || typeof reply !== 'object') return null;
  const rows = (reply as Record<string, unknown>).rows;
  if (!Array.isArray(rows)) return null;
  const own = rows.filter(
    (row): row is Record<string, unknown> =>
      !!row &&
      typeof row === 'object' &&
      !Array.isArray(row) &&
      String((row as { actor_id?: unknown }).actor_id) === pawn,
  );
  if (own.length !== 1) return null;
  const row = own[0]!;
  // The game's own status first: a banned character's `online_status` reads "Banned" even while it is in the world.
  const status = row.actual_online_status ?? row.online_status;
  return {
    online: typeof status === 'string' && status.trim().toLowerCase() === 'online',
    lastSeen: parseConsoleTime(row.last_seen),
  };
}

/** True while the character is online, or logged out at most `RECENT_LOGOUT_MS` ago. */
export function recentEnough(state: DirectoryState, now: number): boolean {
  if (state.online) return true;
  if (state.lastSeen === null || state.lastSeen > now + CLOCK_SKEW_MS) return false;
  return now - state.lastSeen <= RECENT_LOGOUT_MS;
}

type StoredPosition = { map: unknown; x: number; y: number; z: number };

/** The stored position from `/api/players/{pawn}/position`, or null without a usable one. */
export function storedPosition(reply: unknown, pawn: string): StoredPosition | null {
  if (!reply || typeof reply !== 'object') return null;
  const body = reply as Record<string, unknown>;
  const capabilities = body.capabilities as Record<string, unknown> | undefined;
  const position = body.position as Record<string, unknown> | null | undefined;
  if (capabilities?.position !== true || !position || typeof position !== 'object') return null;
  if (String(position.actor_id) !== pawn) return null;
  const [x, y, z] = [position.x, position.y, position.z].map(Number);
  if (![x, y, z].every((n) => Number.isFinite(n))) return null;
  return { map: position.map, x: x!, y: y!, z: z! };
}

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

async function linkedPawn(actor: Parameters<typeof getLinkedPlayer>[0]): Promise<string | null> {
  const linked = await getLinkedPlayer(actor, { timeout: 6000 });
  const pawn = String(linked?.pawnId ?? '').trim();
  return linked?.linked && ACTOR_ID.test(pawn) ? pawn : null;
}

export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:whereami', limit: 60 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return answer({ error: 'Send userId and guildId as Discord IDs.' }, 400);
  const { userId, guildId, username, roles } = parsed.data;
  const env = getServerEnv();
  // Positions only for the community's own server and only over an encrypted Console connection (the live map's rule).
  if (guildId !== env.DISCORD_GUILD_ID || !isSecureConsoleOrigin(env.DUNE_API_URL))
    return answer({ status: 'disabled' });
  // Each member gets a few lookups a minute, so one person cannot spend the Console budget for everyone.
  const limit = await checkRateLimit(`bot:v1:whereami:${userId}`, { limit: 4, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited', retryAfter: limit.retryAfter }, 429);
  const now = Date.now();
  const actor = {
    guildId,
    channelId: 'discord',
    userId,
    username,
    roleIds: roles ? roles.split(',') : [],
    interactionId: `bot-whereami-${now}`,
    commandName: 'whereami',
  };
  let pawn: string | null;
  try {
    pawn = await linkedPawn(actor);
  } catch {
    return answer({ status: 'unavailable' });
  }
  if (!pawn) return answer({ status: 'unlinked' });
  let directory: unknown;
  let position: unknown;
  try {
    const client = getDuneClient();
    [directory, position] = await Promise.all([
      client.request('GET', '/api/players', {
        ...CONSOLE_READ,
        query: { q: pawn, status: 'all', page: 0, pageSize: 10 },
      }),
      client.request('GET', `/api/players/${encodeURIComponent(pawn)}/position`, CONSOLE_READ),
    ]);
    // Checked again after the reads: a relink in between must not return the previous character's position.
    if ((await linkedPawn(actor)) !== pawn) return answer({ status: 'unavailable' });
  } catch {
    return answer({ status: 'unavailable' });
  }
  const state = directoryState(directory, pawn);
  if (!state) return answer({ status: 'unavailable' });
  const lastSeenAt = state.lastSeen === null ? null : new Date(state.lastSeen).toISOString();
  if (!recentEnough(state, now)) return answer({ status: 'offline', lastSeenAt });
  const stored = storedPosition(position, pawn);
  if (!stored) return answer({ status: 'unavailable' });
  const map = mapForActorMap(stored.map);
  const base = env.APP_URL ?? 'http://localhost:3000';
  const whereami: BotWhereami = {
    online: state.online,
    lastSeenAt,
    map,
    mapLabel: map ? MAP_LABELS[map] : null,
    place: map ? namedPlace(map, stored.x, stored.y) : null,
    position: { x: Math.round(stored.x), y: Math.round(stored.y), z: Math.round(stored.z) },
    url: new URL(map ? MAP_PATHS[map] : '/map', base).toString(),
  };
  return answer({ status: 'ok', ...whereami });
}
