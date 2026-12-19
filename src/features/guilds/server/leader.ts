import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getDuneClient } from '../../../server/integrations/dune';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { getGuildSession } from './common';
import { guildMemberRole } from '../member-identity';
import { GUILD_LEADER_ROLE, GUILD_PERMISSION_LABELS, type GuildPermission, type GuildPermissionSet } from '../ranks';
import { guildPermissionsFor } from './ranks-store';

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

/**
 * The in-game role of the session's freshly linked character in this roster response, or null when the character is
 * not linked or not on the roster. Matches pawn and controller IDs only; names never identify anyone.
 * @throws AppError 503 when the linked character cannot be verified right now.
 */
export async function verifiedGuildRole(session, guildId: string, response: unknown): Promise<number | null> {
  let player;
  try {
    player = await getLinkedPlayer({
      guildId: session.guildId,
      channelId: 'dashboard',
      userId: session.user.id,
      username: session.user.username,
      roleIds: session.roleIds,
      interactionId: 'guild-settings-' + guildId,
      commandName: 'portal',
    });
  } catch {
    throw new AppError(
      'Your linked character could not be verified right now. Refresh the dashboard and try again.',
      503,
      'PLAYER_VERIFICATION_UNAVAILABLE',
      true,
    );
  }
  if (!player.linked) return null;
  // Dev note: the pawn and controller share a player, but they did not share an ID badge.
  const ids = new Set([player.pawnId, player.controllerId].filter((id) => id != null && String(id) !== '').map(String));
  const data = record(response);
  const rows = Array.isArray(response)
    ? response
    : Array.isArray(data.rows)
      ? data.rows
      : Array.isArray(data.data)
        ? data.data
        : [];
  const roles = rows.flatMap((value: unknown) => {
    const member = record(value);
    const memberIds = [
      member.player_id,
      member.playerId,
      member.pawnId,
      member.pawn_id,
      member.controllerId,
      member.controller_id,
    ];
    return memberIds.some((id) => id != null && ids.has(String(id))) ? [guildMemberRole(member)] : [];
  });
  // A character listed twice (pawn and controller rows) keeps its highest reported rank, as before.
  const valid = roles.filter((role): role is number => role !== null);
  return valid.length ? Math.max(...valid) : null;
}

export async function isGuildLeader(session, guildId: string, response: unknown): Promise<boolean> {
  return (await verifiedGuildRole(session, guildId, response)) === GUILD_LEADER_ROLE;
}

export async function requireGuildLeader(req, res, guildId: string) {
  const session = await getGuildSession(req, res);
  if (!session) throw new AppError('Unauthorized', 401, 'UNAUTHORIZED', true);
  const response = await getDuneClient().request('GET', '/api/guilds/' + encodeURIComponent(guildId) + '/members');
  if (!(await isGuildLeader(session, guildId, response)))
    throw new AppError('Only the guild leader can change guild settings.', 403, 'GUILD_LEADER_REQUIRED', true);
  return response;
}

/**
 * Pages Router guard for a delegable guild tool (#116): the freshly verified linked character's rank must hold
 * `permission` under the guild's rank settings (the leader always does). Returns the fresh roster response, like
 * `requireGuildLeader`, plus the actor's role and full permission set.
 */
export async function requireGuildPermission(
  req,
  res,
  guildId: string,
  permission: GuildPermission,
): Promise<{ roster: unknown; role: number; permissions: GuildPermissionSet }> {
  const session = await getGuildSession(req, res);
  if (!session) throw new AppError('Unauthorized', 401, 'UNAUTHORIZED', true);
  const response = await getDuneClient().request('GET', '/api/guilds/' + encodeURIComponent(guildId) + '/members');
  const role = await verifiedGuildRole(session, guildId, response);
  const permissions = await guildPermissionsFor(guildId, role);
  if (role === null || !permissions[permission])
    throw new AppError(
      `Your guild rank cannot manage ${GUILD_PERMISSION_LABELS[permission].label.toLowerCase()}. Ask your guild leader.`,
      403,
      'GUILD_PERMISSION_REQUIRED',
      true,
    );
  return { roster: response, role, permissions };
}
