import '../../../lib/assert-server';
import { getDuneClient } from '../../../server/integrations/dune';
import { findGuildDetails, reportedGuild, type GuildDetails } from '../details';
import { memberRows, toMemberView, type GuildMemberView } from '../members';
import { AppError } from '../../../lib/errors';
import { LastGood, type StaleReading } from '../../../lib/cache/last-good';
import { logger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import type { DashboardSession } from '../../auth/server/session-store';
import type { GuildApplicationSummary } from '../applications';
import type { GuildRequirement, GuildRequirementListing } from '../requirements';
import { readApplicationSummaries } from './application-status';
import { verifiedGuildRole } from './leader';
import { guildPermissionsFor } from './ranks-store';
import { GUILD_LEADER_ROLE, NO_GUILD_PERMISSIONS, type GuildPermissionSet } from '../ranks';
import { listRecruitingGuilds, readGuildRequirement } from './requirements';
import { displayGuildName } from './guild-registry';
import { guildStanding } from '../../guild-leaderboards/server/board';
import type { GuildBoardRow } from '../../guild-leaderboards/model';
import { spendReadBudget } from '../../../server/read-budget';

export type GuildDirectoryResult =
  | {
      status: 'ok';
      page: number;
      hasMore: boolean;
      rows: GuildRequirementListing[];
      applications: Record<string, GuildApplicationSummary | null>;
    }
  | { status: 'limited'; retryAfter: number }
  | { status: 'unavailable'; message: string };

/** Recruitment directory: published listings plus this member's own application status for each. */
export async function loadGuildDirectory(session: DashboardSession, page: number): Promise<GuildDirectoryResult> {
  const budget = await spendReadBudget();
  if (!budget.allowed) return { status: 'limited', retryAfter: budget.retryAfter };

  try {
    const redis = getRedisClient();
    if (!redis) return { status: 'unavailable', message: 'Guild listings are unavailable right now.' };
    const { rows, hasMore } = await listRecruitingGuilds(redis, page);
    const applications = rows.length
      ? await readApplicationSummaries(
          redis,
          session.user.id,
          rows.map((row) => row.guildId),
        )
      : {};
    return { status: 'ok', page, hasMore, rows, applications };
  } catch (error) {
    if (error instanceof AppError && error.expose) return { status: 'unavailable', message: error.message };
    logger.error('Unable to load guild directory', error);
    return { status: 'unavailable', message: 'Guild listings are unreachable right now. Try again shortly.' };
  }
}

export type GuildPageResult =
  | {
      status: 'ok';
      guildId: string;
      /** The Console's name for the guild when known, else the listing's or the board's. Null when nothing names it. */
      name: string | null;
      /** The published recruitment listing, or null when the guild is not recruiting. */
      listing: GuildRequirementListing | null;
      applications: Record<string, GuildApplicationSummary | null>;
      standing: { weekly: GuildBoardRow | null; all: GuildBoardRow | null; updatedAt: number | null };
    }
  | { status: 'limited'; retryAfter: number }
  | { status: 'unavailable'; message: string };

/**
 * One guild's page (`/guilds?guild=<id>`, linked from the guild leaderboards, #149): its published recruitment
 * listing (if any) and its place on both guild leaderboards. Public within the dashboard, like the directory; it
 * shows nothing the directory and the leaderboards do not already show.
 */
export async function loadGuildPage(session: DashboardSession, guildId: string): Promise<GuildPageResult> {
  const budget = await spendReadBudget();
  if (!budget.allowed) return { status: 'limited', retryAfter: budget.retryAfter };
  try {
    const redis = getRedisClient();
    if (!redis) return { status: 'unavailable', message: 'Guild pages are unavailable right now.' };
    const [requirement, standing] = await Promise.all([readGuildRequirement(redis, guildId), guildStanding(guildId)]);
    const listing: GuildRequirementListing | null =
      requirement?.published === true
        ? { ...requirement, guildName: await displayGuildName(guildId, requirement.guildName), guildId }
        : null;
    const applications = listing ? await readApplicationSummaries(redis, session.user.id, [guildId]) : {};
    const name = listing?.guildName ?? standing.all?.guild ?? standing.weekly?.guild ?? null;
    return { status: 'ok', guildId, name, listing, applications, standing };
  } catch (error) {
    if (error instanceof AppError && error.expose) return { status: 'unavailable', message: error.message };
    logger.error('Unable to load guild page', error);
    return { status: 'unavailable', message: 'This guild page is unreachable right now. Try again shortly.' };
  }
}

export type MyGuildResult =
  | {
      status: 'ok';
      guild: GuildDetails;
      members: GuildMemberView[];
      self: GuildMemberView | null;
      /** True only when the server verified the linked character holds the leader rank. */
      canEdit: boolean;
      /** What the viewer's verified rank may manage (#116); all false when unverified or stale. */
      permissions: GuildPermissionSet;
      /** False when leader verification could not run, so controls are hidden rather than guessed. */
      leaderCheck: boolean;
      /** Saved recruitment settings; only read once leadership is verified. */
      requirement: GuildRequirement | null;
      /** Set when the fresh read failed and this is the member's last good roster (leader controls stay off). */
      stale?: StaleReading;
    }
  | { status: 'none' }
  | { status: 'limited'; retryAfter: number }
  | { status: 'unavailable'; message: string };

type GuildView = Extract<MyGuildResult, { status: 'ok' }>;
const lastGuilds = new LastGood<GuildView>();

function sameCharacter(member: GuildMemberView, row: Record<string, unknown>, character: Record<string, unknown>) {
  const playerId = character.playerId;
  const memberIds = [row.player_id, row.playerId, row.pawnId, row.pawn_id, row.controllerId, row.controller_id];
  if (playerId != null && memberIds.some((id) => id != null && String(id) === String(playerId))) return true;
  const name = typeof character.name === 'string' ? character.name.trim().toLowerCase() : '';
  return Boolean(name) && member.name.toLowerCase() === name;
}

/**
 * The signed-in player's guild. Leadership comes from the Console roster matched against the
 * server-verified linked character (`isGuildLeader`), never from anything the browser sends.
 */
export async function loadMyGuild(session: DashboardSession, character: unknown): Promise<MyGuildResult> {
  const reported = reportedGuild(character);
  if (!reported) return { status: 'none' };

  const budget = await spendReadBudget();
  if (!budget.allowed) return { status: 'limited', retryAfter: budget.retryAfter };

  try {
    const client = getDuneClient();
    const [guilds, roster] = await Promise.all([
      client.request('GET', '/api/guilds?page=0&pageSize=100'),
      client.request('GET', `/api/guilds/${encodeURIComponent(reported.id)}/members`),
    ]);
    const details = findGuildDetails(memberRows(guilds), reported) ?? {
      id: reported.id,
      name: reported.name || 'Your guild',
      faction: 'Not reported',
      description: '',
      memberCount: null,
    };
    const rows = memberRows(roster);
    const members = rows.map(toMemberView);

    let canEdit = false;
    let permissions: GuildPermissionSet = { ...NO_GUILD_PERMISSIONS };
    let leaderCheck = true;
    try {
      const role = await verifiedGuildRole(session, reported.id, roster);
      canEdit = role === GUILD_LEADER_ROLE;
      permissions = await guildPermissionsFor(reported.id, role);
    } catch {
      // The roster stays readable; leader controls stay hidden until verification works again.
      leaderCheck = false;
    }

    const ownCharacter = character && typeof character === 'object' ? (character as Record<string, unknown>) : {};
    const selfIndex = members.findIndex((member, index) => sameCharacter(member, rows[index], ownCharacter));
    const redis = canEdit ? getRedisClient() : null;
    const requirement = redis ? await readGuildRequirement(redis, reported.id) : null;
    const view: GuildView = {
      status: 'ok',
      guild: details,
      members,
      self: members[selfIndex] ?? null,
      canEdit,
      permissions,
      leaderCheck,
      requirement,
    };
    lastGuilds.remember(`${session.user.id}:${reported.id}`, view);
    return view;
  } catch (error) {
    const exposed = error instanceof AppError && error.expose;
    if (!exposed) logger.error('Unable to load guild', error);
    const message = exposed ? (error as AppError).message : 'Guild data is unreachable right now. Try again shortly.';
    const last = lastGuilds.recall(`${session.user.id}:${reported.id}`);
    // An old roster is fine to read, but leadership is never assumed from it.
    if (last)
      return {
        ...last.data,
        canEdit: false,
        permissions: { ...NO_GUILD_PERMISSIONS },
        leaderCheck: false,
        stale: { savedAt: last.savedAt, message },
      };
    return { status: 'unavailable', message };
  }
}
