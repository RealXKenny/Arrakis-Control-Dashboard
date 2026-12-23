import { AppError } from '../../../../../lib/errors';
import { TWITCH_IMAGES } from '../../../../../features/streaming/model';
import { requireApiSession, route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 1_500_000;

/**
 * A Twitch preview frame or channel picture, served from this site. The content policy allows no third-party images,
 * and members' browsers never contact Twitch just by opening the page. Only Twitch's image host can be asked for.
 */
export const GET = route(async (request: Request) => {
  await requireApiSession();
  const source = new URL(request.url).searchParams.get('src') ?? '';
  if (!source.startsWith(`${TWITCH_IMAGES}/`) || source.length > 500)
    throw new AppError('Unknown picture.', 400, 'INVALID_PICTURE', true);
  const response = await fetch(source, { redirect: 'error', signal: AbortSignal.timeout(10_000), cache: 'no-store' });
  const type = response.headers.get('content-type') ?? '';
  const size = Number(response.headers.get('content-length') ?? 0);
  if (!response.ok || !/^image\/(jpeg|png|gif|webp)$/.test(type) || size > MAX_BYTES)
    throw new AppError('The picture is unavailable.', 404, 'NO_PICTURE', true);
  const picture = await response.arrayBuffer();
  if (picture.byteLength > MAX_BYTES) throw new AppError('The picture is unavailable.', 404, 'NO_PICTURE', true);
  return new Response(picture, {
    status: 200,
    headers: {
      'Cache-Control': 'private, max-age=120',
      'Content-Type': type,
      'X-Content-Type-Options': 'nosniff',
    },
  });
});
