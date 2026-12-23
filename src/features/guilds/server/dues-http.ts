import '../../../lib/assert-server';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { spendReadBudget } from '../../../server/read-budget';
import { duesInputSchema } from '../dues';
import { noticeboardGuildId } from '../noticeboard';
import { requireGuildMember } from './member-access';
import { readDues, saveDues } from './dues-store';

type Context = { params: Promise<{ guildId: string }> };
async function context(ctx: Context, write: boolean) {
  const session = await requireApiSession();
  const parsed = noticeboardGuildId.safeParse((await ctx.params).guildId);
  if (!parsed.success) throw new AppError('Invalid guild ID.', 400, 'INVALID_GUILD_ID', true);
  const limit = await checkRateLimit(`guild:dues:${write ? 'write' : 'read'}:${session.user.id}`, {
    limit: write ? 40 : 60,
    windowMs: 60_000,
  });
  if (!limit.allowed)
    throw new AppError(
      'Dues requests are temporarily limited. Try again shortly.',
      limit.storageUnavailable ? 503 : 429,
      'DUES_LIMITED',
      true,
    );
  const budget = await spendReadBudget();
  if (!budget.allowed)
    throw new AppError('Guild verification is temporarily limited. Try again shortly.', 429, 'DUES_LIMITED', true);
  const membership = await requireGuildMember(session, parsed.data);
  return { session, guildId: parsed.data, ...membership };
}
export async function getGuildDues(_request: Request, ctx: Context) {
  const access = await context(ctx, false);
  return json({ ok: true, data: { dues: await readDues(access.guildId), canEdit: access.canEdit } });
}
export async function mutateGuildDues(request: Request, ctx: Context) {
  assertSameOrigin(request);
  const access = await context(ctx, true);
  if (!access.canEdit) throw new AppError('Only the guild leader can change dues.', 403, 'GUILD_LEADER_REQUIRED', true);
  const bytes = await readBoundedBody(request, 4_096);
  let raw: unknown;
  try {
    raw = bytes && JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    raw = null;
  }
  const parsed = duesInputSchema.safeParse(raw);
  if (!parsed.success) throw new AppError('Check the details.', 400, 'INVALID_DUES', true);
  const dues = await saveDues(access.guildId, parsed.data);
  void recordAudit({
    event: 'guild.dues_updated',
    outcome: 'success',
    actor: access.session.user.id,
    data: { guildId: access.guildId, action: parsed.data.action },
  });
  return json({ ok: true, data: { dues, canEdit: access.canEdit } });
}
