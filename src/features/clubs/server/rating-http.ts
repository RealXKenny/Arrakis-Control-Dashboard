import '../../../lib/assert-server';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { AppError } from '../../../lib/errors';
import { loadBaseDetail } from '../../bases/server/marketplace';
import { ratingSummary, ratingsTool } from '../ratings';
import { runTool } from './store';

type Context = { params: Promise<{ id: string }> };

/** Only a member who can open the listing may see or give its rating, and never its owner. */
async function context(ctx: Context) {
  const session = await requireApiSession();
  const limit = await checkRateLimit(`base:rating:${session.user.id}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed) throw new AppError('Too many requests. Try again shortly.', 429, 'RATING_LIMITED', true);
  const { id } = await ctx.params;
  const detail = await loadBaseDetail(id, session);
  if (detail.status !== 'ok') throw new AppError('Base not found.', 404, 'BASE_NOT_FOUND', true);
  const actor = { id: session.user.id, name: session.user.username ?? 'Member', staff: false };
  return { id, actor, isOwner: detail.isOwner };
}

async function answer(input: Record<string, unknown>, access: Awaited<ReturnType<typeof context>>) {
  const { data } = await runTool('ratings', input, access.actor);
  return json({
    ok: true,
    data: { ...ratingSummary(ratingsTool.state.parse(data), access.id, access.actor), isOwner: access.isOwner },
  });
}

export async function getBaseRating(_request: Request, ctx: Context) {
  const access = await context(ctx);
  return answer({ action: 'show', id: access.id }, access);
}

export async function postBaseRating(request: Request, ctx: Context) {
  assertSameOrigin(request);
  const access = await context(ctx);
  if (access.isOwner) throw new AppError('You cannot rate your own base.', 403, 'RATING_OWN_BASE', true);
  const bytes = await readBoundedBody(request, 256);
  let stars: unknown;
  try {
    stars = bytes && (JSON.parse(new TextDecoder().decode(bytes)) as { stars?: unknown }).stars;
  } catch {
    stars = null;
  }
  return answer({ action: 'rate', id: access.id, stars }, access);
}
