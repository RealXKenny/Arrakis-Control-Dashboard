import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { json } from '../../../server/http';
import { readBotGuild } from '../../bot/server/control-store';
import { boostSchema, levelRoleSchema, readCommunityXp, saveCommunityXp } from '../../bot/server/community-xp-store';
import { MAX_BOOSTS, MAX_LEVEL_ROLES, communityXpProblem, type CommunityXpView } from '../../bot/community-xp';
import { requireAdminPageApi } from './authorization';
import { readJson } from './http';
import { requireStepUp } from './step-up';

const saveSchema = z
  .object({
    revision: z.number().int().min(0),
    boosts: z.array(boostSchema).max(MAX_BOOSTS),
    levelRoles: z.array(levelRoleSchema).max(MAX_LEVEL_ROLES),
  })
  .strict();

/** Roles a level may grant: never @everyone, a managed role or one with moderation or admin power. */
async function grantableRoles() {
  const guild = await readBotGuild();
  return (guild?.roles ?? [])
    .filter((role) => role.id !== guild?.guildId && !role.managed && !role.elevated)
    .map(({ id, name }) => ({ id, name }));
}

async function view(): Promise<CommunityXpView> {
  const [settings, roles] = await Promise.all([readCommunityXp(), grantableRoles()]);
  return { ...settings, roles };
}

export async function getCommunityXp() {
  await requireAdminPageApi('admin-bot');
  return json(await view());
}

export async function postCommunityXp(request: Request) {
  const { session, sessionId } = await requireAdminPageApi('admin-bot', request, 20);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, saveSchema, 8192);
  const problem = communityXpProblem(input.boosts, input.levelRoles);
  if (problem) throw new AppError(problem, 400, 'INVALID_COMMUNITY_XP', true);
  const roles = new Set((await grantableRoles()).map((role) => role.id));
  if (input.levelRoles.some((entry) => !roles.has(entry.roleId)))
    throw new AppError('Pick a role from the list.', 400, 'UNKNOWN_ROLE', true);
  await saveCommunityXp(input, input.revision);
  await recordAudit({
    event: 'admin.bot_community_xp',
    outcome: 'success',
    actor: session.user.id,
    data: { boosts: input.boosts.length, levelRoles: input.levelRoles.length },
  });
  return json(await view());
}
