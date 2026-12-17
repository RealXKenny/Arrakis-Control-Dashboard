import { AppError } from '../../../../../lib/errors';
import { currentSession } from '../../../../../features/auth/server/session';
import { readHeatmap } from '../../../../../features/map/server/heatmap';
import { isHeatmapMap } from '../../../../../features/map/heatmap';
import { json, route } from '../../../../../server/http';
import { checkRateLimit } from '../../../../../lib/security/rate-limit';

export const dynamic = 'force-dynamic';
/**
 * Resource heatmap (#122) of one live map: for each resource type, the cells where it was seen and in how many of
 * the recorded readings of the last four weeks. Signed-in members only, 20 reads per account per minute. Serves only
 * what the `resource-heatmap` worker recorded from the map's own Console reading.
 */
export const GET = route(async (request: Request) => {
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to view the map.', 401, 'UNAUTHORIZED', true);
  const map = new URL(request.url).searchParams.get('map');
  if (!isHeatmapMap(map)) return json({ ok: false, error: 'Invalid map' }, 400);
  const limit = await checkRateLimit(`map-heatmap:${session.user.id}`, { limit: 20, windowMs: 60000 });
  if (!limit.allowed)
    return json(
      { ok: false, error: 'Resource heatmap temporarily unavailable.' },
      limit.storageUnavailable ? 503 : 429,
    );
  return json({ ok: true, heatmap: await readHeatmap(map) });
});
