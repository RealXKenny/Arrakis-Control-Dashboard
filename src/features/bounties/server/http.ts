import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { json, requireApiSession } from '../../../server/http';
import { isAdministrator } from '../../admin/server/authorization';
import { requireAdminApi } from '../../admin/server/authorization';
import { requireStepUp } from '../../admin/server/step-up';
import type { DashboardSession } from '../../auth/server/session-store';
import { sessionMember } from '../../bank/server/service';
import { mutation } from '../../casino/server/request';
import { cancelBountyFor, claimBountyFor, loadBountyBoard, postBountyFor, searchBountyTargets } from './service';

const id = z.string().regex(/^bt_[a-f0-9]{32}$/);
const schema = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('post'),
      targetName: z.string().min(1).max(64),
      amount: z.string().regex(/^[1-9]\d{0,12}$/),
      idempotencyKey: z.string().regex(/^[A-Za-z0-9_.-]{8,64}$/),
    })
    .strict(),
  z.object({ action: z.literal('cancel'), id }).strict(),
  z.object({ action: z.literal('claim'), id }).strict(),
  z.object({ action: z.literal('remove'), id }).strict(),
]);

/** The member's name as other members see it on payouts. */
function displayName(session: DashboardSession): string {
  return (
    [session.user.guild_nickname, session.user.global_name, session.user.username]
      .find((value): value is string => typeof value === 'string' && value.trim().length > 0)
      ?.trim()
      .slice(0, 64) ?? 'A member'
  );
}

/** `GET /api/v2/bounties` (the board) or `GET /api/v2/bounties?q=<name>` (target names). Members only. */
export async function bountiesApi(request: Request): Promise<Response> {
  const session = await requireApiSession();
  const query = new URL(request.url).searchParams.get('q');
  if (query !== null) {
    if (query.length > 64) throw new AppError('Invalid query.', 400, 'INVALID_QUERY', true);
    return json({ ok: true, targets: await searchBountyTargets(sessionMember(session), query) });
  }
  const staff = await isAdministrator(session);
  return json(await loadBountyBoard(sessionMember(session), staff));
}

/**
 * Post, take down or collect a bounty. The body names no account: the poster or hunter comes from the session and the
 * target only by character name. `remove` is the administrators' take-down (fresh tier and admin step-up).
 */
export async function bountiesMutation(request: Request): Promise<Response> {
  if (request.headers.get('content-type')?.includes('json')) {
    const peek = (await request
      .clone()
      .json()
      .catch(() => null)) as { action?: unknown } | null;
    if (peek?.action === 'remove') {
      const { session, sessionId } = await requireAdminApi(request, 30);
      await requireStepUp(session, sessionId);
      const input = schema.parse(peek);
      if (input.action !== 'remove') throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
      return json({ ok: true, bounty: await cancelBountyFor(sessionMember(session), input.id, true) });
    }
  }
  const { session, input } = await mutation(request, schema, 2048);
  const member = sessionMember(session);
  switch (input.action) {
    case 'post':
      return json({ ok: true, bounty: await postBountyFor(member, displayName(session), input) });
    case 'cancel':
      return json({ ok: true, bounty: await cancelBountyFor(member, input.id, false) });
    case 'claim':
      return json({ ok: true, bounty: await claimBountyFor(member, displayName(session), input.id) });
    case 'remove':
      throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  }
}
