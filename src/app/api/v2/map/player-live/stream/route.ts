import { AppError } from '../../../../../../lib/errors';
import { getServerEnv } from '../../../../../../config/env';
import { currentSession, currentSessionId, getSession } from '../../../../../../features/auth/server/session';
import { isMapName } from '../../../../../../features/map/maps';
import { liveIdentity } from '../../../../../../features/map/server/live-player';
import { livePlayerStream, reserveStream } from '../../../../../../features/map/server/live-player-stream';
import { json, route } from '../../../../../../server/http';
import { checkRateLimit } from '../../../../../../lib/security/rate-limit';

export const dynamic = 'force-dynamic';

/** Server-sent events with the member's own live position (#33). Off unless CONSOLE_REALTIME_STREAM=true. */
export const GET = route(async (request: Request) => {
  if (!getServerEnv().CONSOLE_REALTIME_STREAM) return json({ ok: false, error: 'Live stream is off.' }, 404);
  const session = await currentSession();
  const sessionId = await currentSessionId();
  if (!session || !sessionId) throw new AppError('Sign in to view the map.', 401, 'UNAUTHORIZED', true);
  const map = new URL(request.url).searchParams.get('map') ?? '';
  if (!isMapName(map)) return json({ ok: false, error: 'Invalid map' }, 400);
  const limit = await checkRateLimit(`map-live-stream:${session.user.id}`, { limit: 12, windowMs: 60000 });
  if (!limit.allowed)
    return json({ ok: false, error: 'Live position temporarily unavailable.' }, limit.storageUnavailable ? 503 : 429);
  const identity = await liveIdentity(session);
  if (!identity) return json({ ok: false, error: 'No linked character for live positions.' }, 409);
  const release = reserveStream(session.user.id);
  if (!release) return json({ ok: false, error: 'Too many live map tabs. Close one and try again.' }, 429);
  const stream = livePlayerStream({
    session,
    refreshSession: () => getSession(sessionId),
    identity,
    map,
    signal: request.signal,
    release,
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'private, no-store, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
});
