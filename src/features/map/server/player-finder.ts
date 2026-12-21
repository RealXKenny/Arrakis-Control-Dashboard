import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { guildKeys } from '../../../lib/redis/keys';
import { logger } from '../../../lib/logger';
import { isSecureConsoleOrigin } from '../../../server/integrations/console-origin';
import type { DashboardSession } from '../../auth/server/session-store';
import { reportedGuild } from '../../guilds/details';
import { requireGuildMember } from '../../guilds/server/member-access';
import { loadPortalProfile } from '../../portal/server/load';
import { atLeast } from '../../staff/model';
import { effectiveStaffLevel } from '../../staff/server/levels';
import type { LiveMapName } from '../maps';
import {
  MAX_FINDABLE,
  SHARE_HOURS,
  type FindablePlayer,
  type FinderScope,
  type PlayerFinderView,
} from '../player-finder';
import { liveIdentity, readLiveRoster, sameLiveIdentity } from './live-player';

/**
 * Live map player finder (#101): who the viewer may find on a live map, and the opt-in that makes a member findable
 * by their guild.
 *
 * The Console roster (`/api/map/players`) lists every online player with a position. Before #101 the dashboard only
 * ever showed a member their own row. The finder widens that, but never by default:
 * - Staff (a fresh moderator, administrator or owner tier, lockdown respected) may find every online player on the
 *   map, for moderation checks.
 * - A member may find guild-mates who switched on "Share my position with my guild". The share is stored by pawn
 *   ID in `guildKeys.mapSharing`, lasts {@link SHARE_HOURS} hours, and only counts while that pawn is on the guild's
 *   fresh Console roster, so leaving the guild ends it at once.
 * - Everyone may find their own character.
 *
 * Names come from the roster; nothing else in a roster row (account IDs, platform IDs, partitions) leaves the server.
 */

const SHARE_MS = SHARE_HOURS * 60 * 60 * 1000;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const NAME_MAX = 64;

type RosterRow = Record<string, unknown>;

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Position sharing is unavailable right now.', 503, 'MAP_SHARING_UNAVAILABLE', true);
  return redis;
}

/** Live positions of other players need the community's Discord server and an encrypted Console connection. */
function assertFinderAvailable(session: DashboardSession) {
  const env = getServerEnv();
  if (session.guildId !== env.DISCORD_GUILD_ID || !isSecureConsoleOrigin(env.DUNE_API_URL))
    throw new AppError('The player finder is unavailable on this dashboard.', 503, 'MAP_FINDER_UNAVAILABLE', true);
}

/** The online player rows on this map, or an error when the Console cannot report positions. */
export function onlineRosterRows(roster: unknown, map: LiveMapName): RosterRow[] {
  const data = roster && typeof roster === 'object' && !Array.isArray(roster) ? (roster as RosterRow) : {};
  const capabilities = data.capabilities as RosterRow | undefined;
  if (capabilities?.players !== true || !Array.isArray(data.rows) || data.rows.length > 10_000)
    throw new AppError('Player positions are unavailable right now.', 503, 'MAP_FINDER_UNAVAILABLE', true);
  return data.rows.filter(
    (row): row is RosterRow =>
      !!row &&
      typeof row === 'object' &&
      !Array.isArray(row) &&
      (row as RosterRow).type === 'player' &&
      (row as RosterRow).map === map &&
      typeof (row as RosterRow).online_status === 'string' &&
      ((row as RosterRow).online_status as string).trim().toLowerCase() === 'online' &&
      ID_PATTERN.test(String((row as RosterRow).id ?? '')) &&
      [(row as RosterRow).x, (row as RosterRow).y].every((v) => typeof v === 'number' && Number.isFinite(v)),
  );
}

function rowName(row: RosterRow): string {
  const value = row.name ?? row.character_name ?? row.characterName;
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, NAME_MAX) : 'Unknown player';
}

/** Every ID a guild roster row carries, so a pawn ID matches whichever ID field the Console filled in. */
function rosterIds(rows: readonly RosterRow[]): Set<string> {
  const ids = new Set<string>();
  for (const row of rows)
    for (const value of [row.player_id, row.playerId, row.pawnId, row.pawn_id, row.controllerId, row.controller_id])
      if ((typeof value === 'string' || typeof value === 'number') && ID_PATTERN.test(String(value)))
        ids.add(String(value));
  return ids;
}

type GuildContext = { guildId: string; memberIds: Set<string> } | null;

/**
 * The viewer's freshly verified guild, or null when they have none. A Console failure while verifying is an error
 * (503), never "no guild", so the finder never shows less than it should without saying why.
 */
async function viewerGuild(session: DashboardSession): Promise<GuildContext> {
  const profile = await loadPortalProfile(session);
  if (profile.status === 'unlinked') return null;
  if (profile.status !== 'ok')
    throw new AppError('Your guild could not be checked right now.', 503, 'GUILD_VERIFICATION_UNAVAILABLE', true);
  const guild = reportedGuild(profile.profile.legacyCharacter);
  if (!guild) return null;
  try {
    const member = await requireGuildMember(session, guild.id);
    return { guildId: guild.id, memberIds: rosterIds(member.roster as RosterRow[]) };
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 403) return null;
    throw error;
  }
}

/** Pawn IDs currently sharing with this guild (expired shares are removed first). */
async function activeShares(guildId: string, now: number): Promise<Map<string, number>> {
  const redis = storage();
  const key = guildKeys.mapSharing(guildId);
  await redis.zremrangebyscore(key, 0, now);
  const flat = await redis.command(['ZRANGE', key, 0, -1, 'WITHSCORES']);
  if (!Array.isArray(flat)) throw new Error('Invalid Redis sorted-set response');
  const shares = new Map<string, number>();
  for (let index = 0; index + 1 < flat.length; index += 2) shares.set(String(flat[index]), Number(flat[index + 1]));
  return shares;
}

/**
 * The players the session may find on a live map right now.
 * @throws AppError 503 when the Console, the guild check or storage cannot answer.
 */
export async function loadPlayerFinder(session: DashboardSession, map: LiveMapName): Promise<PlayerFinderView> {
  assertFinderAvailable(session);
  const now = Date.now();
  const [level, identity] = await Promise.all([effectiveStaffLevel(session), liveIdentity(session)]);
  const staff = atLeast(level, 'moderator');
  const guild = identity ? await viewerGuild(session) : null;
  const scope: FinderScope = staff ? 'staff' : guild ? 'guild' : identity ? 'self' : 'none';

  let shares = new Map<string, number>();
  if (guild) {
    try {
      shares = await activeShares(guild.guildId, now);
    } catch (error) {
      // Staff still see everyone; a member's guild view must not silently drop to "only you".
      if (!staff) throw error;
      logger.warn('Map sharing could not be read for staff finder', { error });
    }
  }

  const rows = onlineRosterRows(await readLiveRoster(map), map);
  // The link is checked again after the provider read, as the live position does, so a relink mid-request cannot leak.
  if (identity && !(await sameLiveIdentity(session, identity)))
    throw new AppError('Your linked character changed. Refresh to try again.', 409, 'LINK_CHANGED', true);

  const ownPawn = identity?.pawn ?? null;
  const visible = (id: string) => {
    if (id === ownPawn) return true;
    if (staff) return true;
    return Boolean(guild && shares.has(id) && guild.memberIds.has(id));
  };

  // A share whose pawn is no longer on the guild roster has left the guild; forget it (best effort).
  if (guild && shares.size) {
    const departed = [...shares.keys()].filter((id) => !guild.memberIds.has(id));
    if (departed.length)
      void storage()
        .command(['ZREM', guildKeys.mapSharing(guild.guildId), ...departed])
        .catch(() => undefined);
  }

  const seen = new Set<string>();
  const players: FindablePlayer[] = [];
  for (const row of rows) {
    const id = String(row.id);
    // A pawn listed twice is ambiguous; the first row wins so following never jumps between two positions.
    if (seen.has(id) || !visible(id)) continue;
    seen.add(id);
    players.push({ id, name: rowName(row), x: row.x as number, y: row.y as number, self: id === ownPawn });
  }
  players.sort((a, b) => Number(b.self) - Number(a.self) || a.name.localeCompare(b.name));
  const ownShare = ownPawn ? shares.get(ownPawn) : undefined;

  return {
    scope,
    map,
    players: players.slice(0, MAX_FINDABLE),
    truncated: players.length > MAX_FINDABLE,
    sharingUntil: ownShare && ownShare > now ? new Date(ownShare).toISOString() : null,
    canShare: Boolean(guild && ownPawn),
    observedAt: new Date(now).toISOString(),
  };
}

/**
 * Switches the session's "Share my position with my guild" on (for {@link SHARE_HOURS} hours from now) or off.
 * Only a linked character on a freshly verified guild roster can share.
 * @returns when the share ends, or null after switching it off.
 */
export async function setPositionSharing(session: DashboardSession, share: boolean): Promise<string | null> {
  assertFinderAvailable(session);
  const identity = await liveIdentity(session);
  if (!identity)
    throw new AppError('Link your Dune character to share your position.', 403, 'PLAYER_LINK_REQUIRED', true);
  const guild = await viewerGuild(session);
  if (!guild || !guild.memberIds.has(identity.pawn))
    throw new AppError('Only guild members can share their position with a guild.', 403, 'GUILD_MEMBER_REQUIRED', true);
  const redis = storage();
  const key = guildKeys.mapSharing(guild.guildId);
  if (!share) {
    await redis.command(['ZREM', key, identity.pawn]);
    return null;
  }
  const until = Date.now() + SHARE_MS;
  // One script so the key's own expiry always covers its longest share: the set vanishes once every share has ended.
  await redis.eval(
    `
    -- map-sharing-on
    redis.call('ZREMRANGEBYSCORE', KEYS[1], 0, ARGV[3])
    redis.call('ZADD', KEYS[1], ARGV[1], ARGV[2])
    local ttl = redis.call('PTTL', KEYS[1])
    if ttl < tonumber(ARGV[4]) then redis.call('PEXPIRE', KEYS[1], ARGV[4]) end
    return 1
    `,
    [key],
    [until, identity.pawn, until - SHARE_MS, SHARE_MS + 60_000],
  );
  return new Date(until).toISOString();
}
