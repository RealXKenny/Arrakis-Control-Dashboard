import { json, requireApiSession, route } from '../../../../server/http';
import { checkRateLimit } from '../../../../lib/security/rate-limit';
import { AppError } from '../../../../lib/errors';
import { readStatusPage } from '../../../../features/server-status/server/history';

export const dynamic = 'force-dynamic';
export const GET = route(async () => {
  const session = await requireApiSession();
  const limit = await checkRateLimit(`v2:status:${session.user.id}`, { limit: 30, windowMs: 60000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      'Service status is temporarily limited.',
      limit.storageUnavailable ? 503 : 429,
      'STATUS_LIMITED',
      true,
    );
  try {
    return json(await readStatusPage());
  } catch {
    throw new AppError('Service status is unavailable.', 503, 'STATUS_UNAVAILABLE', true);
  }
});
