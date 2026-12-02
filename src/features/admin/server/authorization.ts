import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { requireApiSession, assertSameOrigin } from '../../../server/http';
import { hasDiscordRole } from '../../auth/server/discord-roles';
import { currentSessionId } from '../../auth/server/session';
import type { DashboardSession } from '../../auth/server/session-store';
import { checkRateLimit } from '../../../lib/security/rate-limit';

/**
 * Dashboard administrators hold a freshly verified `ADMINISTRATOR_DISCORD_ROLE_IDS` role. Moderator, reviewer and
 * backup-viewer roles never imply it, and it implies none of them.
 */
export async function isAdministrator(session: DashboardSession): Promise<boolean> {
  try {
    return await hasDiscordRole(session, getServerEnv().ADMINISTRATOR_DISCORD_ROLE_IDS);
  } catch {
    return false;
  }
}

export type AdminAccess = { session: DashboardSession; sessionId: string };

/** API gate for every admin route: session, fresh admin role, same origin for writes and a per-admin budget. */
export async function requireAdminApi(request?: Request, budget = 60): Promise<AdminAccess> {
  if (request && request.method !== 'GET' && request.method !== 'HEAD') assertSameOrigin(request);
  const session = await requireApiSession();
  const sessionId = await currentSessionId();
  if (!sessionId) throw new AppError('Sign in to continue.', 401, 'UNAUTHORIZED', true);
  if (!(await isAdministrator(session)))
    throw new AppError('A current administrator Discord role is required.', 403, 'ADMIN_REQUIRED', true);
  const limit = await checkRateLimit(`v2:admin:${session.user.id}`, { limit: budget, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      'Administrator tools are temporarily limited. Try again shortly.',
      limit.storageUnavailable ? 503 : 429,
      'ADMIN_LIMITED',
      true,
    );
  return { session, sessionId };
}
