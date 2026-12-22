import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { currentSession } from '../../auth/server/session';
import { id } from '../../player/server/item-finder';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readJson } from '../../admin/server/http';
import type { DashboardSession } from '../../auth/server/session-store';
import { recapYear, type PersonalRecap } from '../model';
import { memberExtras } from './member';
import { personalRecap, serverRecap } from './recap';
import { deleteShare, readOwnShare, saveShare } from './share';

const VIEWS = new Set(['server', 'personal']);

/**
 * `GET /api/v2/unwrapped?view=server|personal`. Members only. The server recap is composed from shared cached
 * readings; the personal recap resolves the member's own linked character freshly on every request and never
 * accepts a client-supplied player or character id.
 */
export async function unwrappedApi(request: Request): Promise<Response> {
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to see Unwrapped.', 401, 'UNAUTHORIZED', true);
  const view = new URL(request.url).searchParams.get('view') ?? 'server';
  if (!VIEWS.has(view)) throw new AppError('Invalid view.', 400, 'INVALID_QUERY', true);

  const limit = await checkRateLimit(`unwrapped:${view}:${session.user.id}`, {
    limit: view === 'personal' ? 10 : 30,
    windowMs: 60_000,
  });
  if (!limit.allowed)
    return json(
      { ok: false, error: 'Too many requests. Try again shortly.', code: 'RATE_LIMITED' },
      limit.storageUnavailable ? 503 : 429,
      { 'Retry-After': String(Math.max(1, limit.retryAfter)) },
    );

  if (view === 'server') return json({ ok: true, recap: await serverRecap() });

  const recap = await ownRecap(session);
  if (!recap)
    return json(
      { ok: false, error: 'Your linked character could not be checked right now.', code: 'UNAVAILABLE' },
      503,
    );
  return json({ ok: true, recap });
}

/** The member's own year from a fresh character link, or null when the link cannot be checked. */
async function ownRecap(session: DashboardSession): Promise<PersonalRecap | null> {
  const linked = await getLinkedPlayer(
    {
      guildId: session.guildId,
      channelId: 'dashboard',
      userId: session.user.id,
      username: session.user.username,
      roleIds: session.roleIds ?? [],
      interactionId: `unwrapped-${Date.now()}`,
      commandName: 'portal',
    },
    { timeout: 5000 },
  ).catch(() => null);
  if (!linked) return null;
  const playerId = linked.pawnId == null ? null : String(linked.pawnId);
  const pawn = playerId && /^\d{1,20}$/.test(playerId) ? playerId : null;
  if (!linked.linked || !pawn) {
    const year = recapYear(Date.now());
    return { year, linked: false, character: null, dungeons: null, solaris: null, journey: null, tracking: null };
  }
  // Same character key the progression planner uses, so the journal read is the member's own.
  const character = id(linked.controllerId) ? id(linked.pawnId ?? linked.controllerId) : null;
  const name = linked.characterName?.trim().slice(0, 64) || null;
  const recap = await personalRecap(session.user.id, { playerId: pawn, character, name });
  return { ...recap, ...(await memberExtras(session, recap)) };
}

const shareSchema = z.object({ action: z.enum(['enable', 'disable']) }).strict();

/** `GET`/`PUT /api/v2/unwrapped/share`: the member's own share link. */
export async function getUnwrappedShare(): Promise<Response> {
  const session = await requireApiSession();
  const share = await readOwnShare(session.user.id);
  return json({ ok: true, slug: share?.slug ?? null });
}

export async function putUnwrappedShare(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await requireApiSession();
  const owner = session.user.id;
  const limit = await checkRateLimit(`unwrapped:share:${owner}`, { limit: 10, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      'Too many requests. Try again shortly.',
      limit.storageUnavailable ? 503 : 429,
      'RATE_LIMITED',
      true,
    );
  const { action } = await readJson(request, shareSchema, 256);
  if (action === 'disable') {
    await deleteShare(owner);
    void recordAudit({ event: 'unwrapped.share_off', outcome: 'success', actor: owner });
    return json({ ok: true, slug: null });
  }
  const recap = await ownRecap(session);
  if (!recap?.linked)
    throw new AppError('Link your character first, then share your year.', 409, 'CHARACTER_NOT_LINKED', true);
  const share = await saveShare(owner, recap);
  void recordAudit({ event: 'unwrapped.share_on', outcome: 'success', actor: owner });
  return json({ ok: true, slug: share.slug });
}
