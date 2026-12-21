import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { createListingReport } from '../../moderation/server/cases-store';
import { lifetimeDays, listingState, readListingStates, renewListing, setListingModeration } from './listing-state';
import { canModerateListings, getBase, getBaseSummary, listBases, listingAccess } from './marketplace';
import { ownerKeysForId } from './owner-key';

async function body<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send the request as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, 4096);
  if (!bytes) throw new AppError('Request is too large.', 413, 'PAYLOAD_TOO_LARGE', true);
  try {
    return schema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    throw new AppError('The request was not understood.', 400, 'INVALID_REQUEST', true);
  }
}

/** Owner renews a listing so it stays up for another full lifetime. */
export async function postRenewListing(request: Request, id: string) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  const summary = await getBaseSummary(id);
  if (!summary || !ownerKeysForId(session.user.id).includes(summary.ownerKey ?? ''))
    throw new AppError('Base not found.', 404, 'NOT_FOUND', true);
  if (lifetimeDays() <= 0) throw new AppError('Listings do not expire on this server.', 409, 'EXPIRY_OFF', true);
  await renewListing(id);
  const state = listingState(summary, await readListingStates());
  return json({ ok: true, expiresAt: state.expiresAt });
}

const reportSchema = z.object({ reason: z.string().trim().min(10).max(1000) }).strict();

/** Any member can report a listing they can see; the report becomes a moderator case. */
export async function postReportListing(request: Request, id: string) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  const limit = await checkRateLimit(`v2:bases:report:${session.user.id}`, { limit: 5, windowMs: 60 * 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError('You have sent several reports recently. Try again later.', 429, 'RATE_LIMITED', true);
  const input = await body(request, reportSchema);
  const record = await getBase(id);
  if (!record || !(await listingAccess(record, session)).allowed)
    throw new AppError('Base not found.', 404, 'NOT_FOUND', true);
  const name = (session.linkedPlayerName || session.user.global_name || session.user.username || 'Member').slice(
    0,
    100,
  );
  await createListingReport({ id, title: record.summary.title }, input.reason, session.user.id, name);
  void recordAudit({ event: 'marketplace.listing_reported', outcome: 'success', actor: session.user.id, data: { id } });
  return json({ ok: true }, 201);
}

const moderateSchema = z.discriminatedUnion('action', [
  z
    .object({
      id: z.string().regex(/^[a-f0-9]{24}$/),
      action: z.enum(['hide', 'remove']),
      reason: z.string().trim().min(5).max(500),
    })
    .strict(),
  z.object({ id: z.string().regex(/^[a-f0-9]{24}$/), action: z.literal('restore') }).strict(),
]);

async function requireListingModerator(request?: Request) {
  if (request) assertSameOrigin(request);
  const session = await requireApiSession();
  if (!(await canModerateListings(session)))
    throw new AppError('A current moderator or administrator Discord role is required.', 403, 'FORBIDDEN', true);
  const limit = await checkRateLimit(`v2:bases:moderate:${session.user.id}`, { limit: 60, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError('Moderation is temporarily limited. Try again shortly.', 429, 'RATE_LIMITED', true);
  return session;
}

/** Every listing with its moderation and expiry state, for the moderator screen. */
export async function moderationListings() {
  const [listings, states] = await Promise.all([listBases(), readListingStates()]);
  return listings.map((summary) => {
    const state = listingState(summary, states);
    return {
      id: summary.id,
      title: summary.title,
      author: summary.author,
      publishedAt: summary.publishedAt,
      moderation: state.moderation,
      expiresAt: state.expiresAt,
      expired: state.expired,
    };
  });
}

export async function getMarketplaceModeration() {
  await requireListingModerator();
  return json({ listings: await moderationListings() });
}

export async function postMarketplaceModeration(request: Request) {
  const session = await requireListingModerator(request);
  const input = await body(request, moderateSchema);
  const summary = await getBaseSummary(input.id);
  if (!summary) throw new AppError('Base not found.', 404, 'NOT_FOUND', true);
  if (input.action === 'restore') await setListingModeration(input.id, null);
  else
    await setListingModeration(input.id, {
      status: input.action === 'hide' ? 'hidden' : 'removed',
      reason: input.reason,
      at: new Date().toISOString(),
    });
  void recordAudit({
    event: `marketplace.listing_${input.action === 'restore' ? 'restored' : input.action === 'hide' ? 'hidden' : 'removed'}`,
    outcome: 'success',
    actor: session.user.id,
    data: { id: input.id },
  });
  return json({ listings: await moderationListings() });
}
