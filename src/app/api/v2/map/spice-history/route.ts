import { AppError } from '../../../../../lib/errors';
import { currentSession } from '../../../../../features/auth/server/session';
import { readSpiceHistory } from '../../../../../features/map/server/spice-history';
import { parseSpiceCycleId } from '../../../../../features/map/spice-history';
import { json, route } from '../../../../../server/http';
import { checkRateLimit } from '../../../../../lib/security/rate-limit';

export const dynamic = 'force-dynamic';
/**
 * Deep Desert spice field history (#123): the kept wipe cycles and, with `?cycle=<id>`, that cycle's fields by
 * sector. Signed-in members only, 30 reads per account per minute. Serves only what the `spice-history` worker
 * recorded (field id, sector, size); nothing about players.
 */
export const GET = route(async (request: Request) => {
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to view the map.', 401, 'UNAUTHORIZED', true);
  const raw = new URL(request.url).searchParams.get('cycle');
  const cycle = parseSpiceCycleId(raw);
  if (raw !== null && cycle === null) return json({ ok: false, error: 'Invalid cycle' }, 400);
  const limit = await checkRateLimit(`map-spice-history:${session.user.id}`, { limit: 30, windowMs: 60000 });
  if (!limit.allowed)
    return json({ ok: false, error: 'Spice history temporarily unavailable.' }, limit.storageUnavailable ? 503 : 429);
  return json(await readSpiceHistory(cycle));
});
