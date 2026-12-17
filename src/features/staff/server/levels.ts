import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { parseRoleIds, readGuildMember, readMemberRoles } from '../../auth/server/discord-roles';
import type { DashboardSession } from '../../auth/server/session-store';
import type { StaffLevel } from '../model';
import { canOpenPage, STAFF_PAGES } from '../pages';
import { readGrant, readSiteSettings } from './store';

const snowflake = /^\d{15,25}$/;

function ownerIds(): string[] {
  return (getServerEnv().OWNER_DISCORD_USER_IDS ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter((id) => snowflake.test(id));
}

/** True when the member is named in OWNER_DISCORD_USER_IDS. */
export function isConfiguredOwner(discordId: string): boolean {
  return ownerIds().includes(discordId);
}

/** Highest tier a role list and a dashboard grant give. Pure, so it is shared by the fresh check and the menu hint. */
export function levelFrom(discordId: string, roles: readonly string[], grant: StaffLevel | null): StaffLevel {
  const env = getServerEnv();
  const has = (configured: string | undefined) => {
    const ids = parseRoleIds(configured);
    return Boolean(ids && ids.some((role) => roles.includes(role)));
  };
  if (isConfiguredOwner(discordId) || has(env.OWNER_DISCORD_ROLE_IDS)) return 'owner';
  if (has(env.ADMINISTRATOR_DISCORD_ROLE_IDS) || grant === 'admin') return 'admin';
  if (has(env.MODERATOR_DISCORD_ROLE_IDS) || grant === 'moderator') return 'moderator';
  return 'member';
}

/**
 * The member's staff tier, verified now: one fresh Discord member read for roles plus the dashboard grant. A member
 * Discord cannot confirm is in the guild gets no staff access, a grant included. Owners named by user id still need
 * a session for the configured guild.
 */
export async function staffLevel(session: DashboardSession): Promise<StaffLevel> {
  try {
    const guildId = getServerEnv().DISCORD_GUILD_ID;
    if (!guildId || session.guildId !== guildId || !snowflake.test(session.user.id)) return 'member';
    if (isConfiguredOwner(session.user.id)) return 'owner';
    const [roles, grant] = await Promise.all([readMemberRoles(session), readGrant(session.user.id).catch(() => null)]);
    if (!roles) return 'member';
    return levelFrom(session.user.id, roles, grant?.level ?? null);
  } catch {
    return 'member';
  }
}

/**
 * The tier that counts for access right now: during an owner lockdown everyone below owner is treated as a member.
 */
export async function effectiveStaffLevel(session: DashboardSession): Promise<StaffLevel> {
  const level = await staffLevel(session);
  if (level === 'owner' || level === 'member') return level;
  const settings = await readSiteSettings();
  return settings.lockdown ? 'member' : level;
}

/**
 * The effective tier of a Discord member who acts through the bot (no dashboard session): the same fresh Discord role
 * read, dashboard grant and owner lockdown as a signed-in member. Anyone Discord cannot confirm is a member.
 */
export async function discordMemberStaffLevel(discordId: string): Promise<StaffLevel> {
  try {
    if (!snowflake.test(discordId) || !getServerEnv().DISCORD_GUILD_ID) return 'member';
    let level: StaffLevel;
    if (isConfiguredOwner(discordId)) level = 'owner';
    else {
      const [member, grant] = await Promise.all([readGuildMember(discordId), readGrant(discordId).catch(() => null)]);
      if (!member) return 'member';
      level = levelFrom(discordId, member.roles, grant?.level ?? null);
    }
    if (level === 'owner' || level === 'member') return level;
    return (await readSiteSettings()).lockdown ? 'member' : level;
  } catch {
    return 'member';
  }
}

/**
 * Menu hint only, never authorization: the roles stored on the session at the last Discord check (at most 30 minutes
 * old) plus the dashboard grant. Every staff page and API call re-checks with `staffLevel`.
 */
export async function staffMenuLevel(session: DashboardSession | null): Promise<StaffLevel> {
  if (!session) return 'member';
  try {
    const grant = await readGrant(session.user.id).catch(() => null);
    const level = levelFrom(session.user.id, session.roleIds, grant?.level ?? null);
    if (level === 'owner' || level === 'member') return level;
    return (await readSiteSettings()).lockdown ? 'member' : level;
  } catch {
    return 'member';
  }
}

/**
 * Menu hint only (#173): which owner-editable staff pages `level` opens under the current page-tier choices, keyed by
 * path for the Staff menu. Members get nothing; a settings read failure falls back to the defaults (readSiteSettings
 * never throws). The pages and their APIs re-check through `staffPageGateFor` / `requireStaffPageApi`.
 */
export async function staffMenuPages(level: StaffLevel): Promise<Record<string, boolean> | undefined> {
  if (level === 'member') return undefined;
  const { pageTiers } = await readSiteSettings();
  return Object.fromEntries(STAFF_PAGES.map((page) => [page.path, canOpenPage(level, page.id, pageTiers)]));
}
