import '../../../lib/assert-server';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { spendReadBudget } from '../../../server/read-budget';
import { checklistInputSchema } from '../checklists';
import { noticeboardGuildId } from '../noticeboard';
import { requireGuildMember } from './member-access';
import { readChecklists, saveChecklists } from './checklists-store';

type Context = { params: Promise<{ guildId: string }> };
async function context(ctx: Context, write: boolean) {
  const session = await requireApiSession();
  const parsed = noticeboardGuildId.safeParse((await ctx.params).guildId);
  if (!parsed.success) throw new AppError('Invalid guild ID.', 400, 'INVALID_GUILD_ID', true);
  const limit = await checkRateLimit(`guild:checklists:${write ? 'write' : 'read'}:${session.user.id}`, {
    limit: write ? 40 : 60,
    windowMs: 60_000,
  });
  if (!limit.allowed)
    throw new AppError(
      'Checklist requests are temporarily limited. Try again shortly.',
      limit.storageUnavailable ? 503 : 429,
      'CHECKLISTS_LIMITED',
      true,
    );
  const budget = await spendReadBudget();
  if (!budget.allowed)
    throw new AppError(
      'Guild verification is temporarily limited. Try again shortly.',
      429,
      'CHECKLISTS_LIMITED',
      true,
    );
  const membership = await requireGuildMember(session, parsed.data);
  return { session, guildId: parsed.data, ...membership };
}
export async function getGuildChecklists(_request: Request, ctx: Context) {
  const access = await context(ctx, false);
  return json({ ok: true, data: { board: await readChecklists(access.guildId), canEdit: access.canEdit } });
}
export async function mutateGuildChecklists(request: Request, ctx: Context) {
  assertSameOrigin(request);
  const access = await context(ctx, true);
  const bytes = await readBoundedBody(request, 16_384);
  if (!bytes) throw new AppError('Checklist details are too large.', 413, 'CHECKLISTS_BODY_TOO_LARGE', true);
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new AppError('Enter valid checklist details.', 400, 'INVALID_CHECKLIST', true);
  }
  const parsed = checklistInputSchema.safeParse(raw);
  if (!parsed.success)
    throw new AppError('Check the checklist text and length limits.', 400, 'INVALID_CHECKLIST', true);
  // Any member can tick an item; only the leader changes what is on the lists.
  if (parsed.data.action !== 'tick' && !access.canEdit)
    throw new AppError('Only the guild leader can change checklists.', 403, 'GUILD_LEADER_REQUIRED', true);
  const board = await saveChecklists(access.guildId, parsed.data, access.authorName);
  void recordAudit({
    event: 'guild.checklists_updated',
    outcome: 'success',
    actor: access.session.user.id,
    data: { guildId: access.guildId, action: parsed.data.action },
  });
  return json({ ok: true, data: { board, canEdit: access.canEdit } });
}
