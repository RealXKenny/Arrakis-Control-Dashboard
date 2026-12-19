import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, requireApiSession } from '../../../server/http';
import { currentSessionId } from '../../auth/server/session';
import type { DashboardSession } from '../../auth/server/session-store';
import { atLeast, STAFF_LABELS, type StaffLevel, type StaffTier } from '../model';
import { pageTier, type StaffPageId } from '../pages';
import { staffLevel } from './levels';
import { readSiteSettings } from './store';

export { effectiveStaffLevel, isConfiguredOwner, levelFrom, staffLevel, staffMenuLevel } from './levels';

export type StaffAccess = { session: DashboardSession; sessionId: string; level: StaffLevel };

const DENIED: Record<StaffTier, string> = {
  moderator: 'A current moderator, administrator or owner role is required.',
  admin: 'A current administrator Discord role is required.',
  owner: 'Dashboard owner access is required.',
};
const CODES: Record<StaffTier, string> = {
  moderator: 'MODERATOR_REQUIRED',
  admin: 'ADMIN_REQUIRED',
  owner: 'OWNER_REQUIRED',
};

/** API gate for every staff route: session, fresh tier, same origin for writes and a per-member budget. */
export async function requireStaffApi(tier: StaffTier, request?: Request, budget = 60): Promise<StaffAccess> {
  if (request && request.method !== 'GET' && request.method !== 'HEAD') assertSameOrigin(request);
  const session = await requireApiSession();
  const sessionId = await currentSessionId();
  if (!sessionId) throw new AppError('Sign in to continue.', 401, 'UNAUTHORIZED', true);
  const raw = await staffLevel(session);
  const level = raw === 'owner' || raw === 'member' ? raw : (await readSiteSettings()).lockdown ? 'member' : raw;
  if (!atLeast(level, tier)) {
    if (raw !== level) throw new AppError('Staff tools are locked by an owner right now.', 403, 'STAFF_LOCKDOWN', true);
    throw new AppError(DENIED[tier], 403, CODES[tier], true);
  }
  const limit = await checkRateLimit(`v2:admin:${session.user.id}`, { limit: budget, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      `${STAFF_LABELS[tier]} tools are temporarily limited. Try again shortly.`,
      limit.storageUnavailable ? 503 : 429,
      tier === 'admin' ? 'ADMIN_LIMITED' : 'STAFF_LIMITED',
      true,
    );
  return { session, sessionId, level };
}

/**
 * API gate for the routes behind one owner-editable staff page (#173): the same checks as {@link requireStaffApi} at
 * the tier the page currently needs, so a page and its API never disagree. Write routes keep their own step-up.
 */
export async function requireStaffPageApi(page: StaffPageId, request?: Request, budget = 60): Promise<StaffAccess> {
  return requireStaffApi(pageTier(page, (await readSiteSettings()).pageTiers), request, budget);
}
