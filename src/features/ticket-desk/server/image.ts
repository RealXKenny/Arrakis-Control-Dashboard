import '../../../lib/assert-server';
import { requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { AppError } from '../../../lib/errors';
import { discordFileUrl } from '../messages';

const MAX_BYTES = 8 * 1024 * 1024;
// No SVG: it can carry script.
const TYPES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp']);

const unavailable = () => new AppError('That picture is not available.', 404, 'PICTURE_UNAVAILABLE', true);

/** An avatar or attached picture from Discord's file hosts, for signed-in members. No other address is fetched. */
export async function getTicketImage(request: Request) {
  const session = await requireApiSession();
  const url = discordFileUrl(new URL(request.url).searchParams.get('url'));
  if (!url) throw unavailable();
  const limit = await checkRateLimit(`tickets:image:${session.user.id}`, { limit: 240, windowMs: 60_000 });
  if (!limit.allowed) throw new AppError('Too many pictures at once.', 429, 'PICTURES_LIMITED', true);
  const response = await fetch(url, {
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  const type = response?.headers.get('content-type')?.split(';')[0]?.trim() ?? '';
  if (!response?.ok || !TYPES.has(type) || Number(response.headers.get('content-length')) > MAX_BYTES) {
    await response?.body?.cancel().catch(() => undefined);
    throw unavailable();
  }
  const bytes = await readBoundedBody(response, MAX_BYTES);
  if (!bytes) throw unavailable();
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
