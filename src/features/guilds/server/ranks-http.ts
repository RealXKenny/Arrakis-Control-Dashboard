import '../../../lib/assert-server';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { spendReadBudget } from '../../../server/read-budget';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { rankGuildIdSchema, rankPermissionsInputSchema, type RankPermissionsView } from '../ranks';
import { requireGuildMember } from './member-access';
import { readRankPermissions, saveRankPermissions, type RankPermissionsRecord } from './ranks-store';

/**
 * `/api/v2/guilds/[guildId]/ranks` (#116). Any current member may read the guild's rank settings and what their own
 * rank allows; only the freshly verified leader (role 100) may change them. Officers can never widen their own
 * permissions, and nobody can change the leader's.
 */

type Context = { params: Promise<{ guildId: string }> };
async function context(ctx: Context, write: boolean) {
  const session = await requireApiSession();
  const guild = rankGuildIdSchema.safeParse((await ctx.params).guildId);
  if (!guild.success) throw new AppError('Invalid guild ID.', 400, 'INVALID_GUILD_ID', true);
  const limit = await checkRateLimit(`guild:ranks:${write ? 'write' : 'read'}:${session.user.id}`, {
    limit: write ? 10 : 60,
    windowMs: 60_000,
  });
  if (!limit.allowed)
    throw new AppError(
      'Rank settings requests are temporarily limited.',
      limit.storageUnavailable ? 503 : 429,
      'GUILD_RANKS_LIMITED',
      true,
    );
  if (!(await spendReadBudget()).allowed)
    throw new AppError('Guild verification is temporarily limited.', 429, 'GUILD_RANKS_LIMITED', true);
  const member = await requireGuildMember(session, guild.data);
  return { session, guildId: guild.data, ...member };
}

function view(record: RankPermissionsRecord, access: Awaited<ReturnType<typeof context>>): RankPermissionsView {
  return {
    revision: record.revision,
    ranks: record.ranks,
    updatedAt: record.updatedAt,
    // Only the leader sees who saved last; members see the rules, not the edit history.
    updatedBy: access.canEdit ? record.updatedBy : null,
    canEdit: access.canEdit,
    own: access.permissions,
  };
}

export async function getGuildRanks(_request: Request, ctx: Context) {
  const access = await context(ctx, false);
  return json({ ok: true, data: view(await readRankPermissions(access.guildId), access) });
}

export async function saveGuildRanks(request: Request, ctx: Context) {
  assertSameOrigin(request);
  const access = await context(ctx, true);
  if (!access.canEdit)
    throw new AppError('Only the guild leader can change rank permissions.', 403, 'GUILD_LEADER_REQUIRED', true);
  const bytes = await readBoundedBody(request, 4_096);
  if (!bytes) throw new AppError('Rank settings are too large.', 413, 'GUILD_RANKS_BODY_TOO_LARGE', true);
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new AppError('Enter valid rank settings.', 400, 'INVALID_GUILD_RANKS', true);
  }
  const input = rankPermissionsInputSchema.safeParse(raw);
  if (!input.success) throw new AppError('Choose permissions from the list only.', 400, 'INVALID_GUILD_RANKS', true);
  const saved = await saveRankPermissions(access.guildId, input.data, access.authorName);
  void recordAudit({
    event: 'guild.ranks_updated',
    outcome: 'success',
    actor: access.session.user.id,
    data: { guildId: access.guildId, officer: saved.ranks.officer.join(','), member: saved.ranks.member.join(',') },
  });
  return json({ ok: true, data: view(saved, access) });
}
