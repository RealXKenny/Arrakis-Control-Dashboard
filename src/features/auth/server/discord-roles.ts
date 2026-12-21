import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { readBoundedText } from '../../../lib/http/response';
import type { DashboardSession } from './session-store';

const snowflake = /^\d{15,25}$/;

export type GuildMember = {
  id: string;
  username: string | null;
  globalName: string | null;
  nick: string | null;
  avatar: string | null;
  roles: string[];
  joinedAt: string | null;
};

/**
 * One guild member, read fresh from Discord with the bot token. null when the member is not in the guild, the bot
 * cannot read members, or the answer is malformed. Never cached: staff authorization depends on it.
 */
export async function readGuildMember(userId: string): Promise<GuildMember | null> {
  try {
    const env = getServerEnv();
    const guildId = env.DISCORD_GUILD_ID;
    const token = env.DISCORD_BOT_TOKEN;
    if (!guildId || !snowflake.test(guildId) || !snowflake.test(userId) || !token) return null;
    const response = await fetch(`https://discord.com/api/guilds/${guildId}/members/${userId}`, {
      headers: { Authorization: `Bot ${token}` },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      return null;
    }
    const value: unknown = JSON.parse(await readBoundedText(response, 32768));
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const record = value as Record<string, unknown>;
    const memberRoles = record.roles;
    if (
      !Array.isArray(memberRoles) ||
      memberRoles.length > 250 ||
      !memberRoles.every((role) => typeof role === 'string' && snowflake.test(role))
    )
      return null;
    const user = record.user && typeof record.user === 'object' ? (record.user as Record<string, unknown>) : {};
    const text = (input: unknown, max: number) => (typeof input === 'string' ? input.slice(0, max) : null);
    return {
      id: userId,
      username: text(user.username, 100),
      globalName: text(user.global_name, 100),
      nick: text(record.nick, 100),
      avatar: typeof user.avatar === 'string' && /^(a_)?[a-f0-9]{32}$/.test(user.avatar) ? user.avatar : null,
      roles: memberRoles as string[],
      joinedAt: text(record.joined_at, 40),
    };
  } catch {
    return null;
  }
}

/** Parse a comma-separated role list; null when it is missing or malformed. */
export function parseRoleIds(configuredRoles: string | undefined): string[] | null {
  const roles = configuredRoles
    ?.split(',')
    .map((role) => role.trim())
    .filter(Boolean);
  if (!roles?.length || roles.length > 20 || !roles.every((role) => snowflake.test(role))) return null;
  return roles;
}

/** The session member's current guild roles, verified with Discord; null when they cannot be confirmed. */
export async function readMemberRoles(session: DashboardSession): Promise<string[] | null> {
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || session.guildId !== guildId || !snowflake.test(session.user.id)) return null;
  return (await readGuildMember(session.user.id))?.roles ?? null;
}

/** Verify current roles directly with Discord; never use the session's cached role list. */
export async function hasDiscordRole(session: DashboardSession, configuredRoles: string | undefined): Promise<boolean> {
  try {
    const roles = parseRoleIds(configuredRoles);
    if (!roles) return false;
    const memberRoles = await readMemberRoles(session);
    return Boolean(memberRoles && roles.some((role) => memberRoles.includes(role)));
  } catch {
    return false;
  }
}
