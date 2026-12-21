import '../../../lib/assert-server';
import type { DashboardSession } from '../../auth/server/session-store';
import { atLeast } from '../../staff/model';
import type { StaffPageId } from '../../staff/pages';
import { requireStaffApi, requireStaffPageApi, type StaffAccess } from '../../staff/server/access';
import { effectiveStaffLevel } from '../../staff/server/levels';

/**
 * Dashboard administrators: a freshly verified `ADMINISTRATOR_DISCORD_ROLE_IDS` role, an owner-given dashboard grant,
 * or owner access (see features/staff). Event-reviewer and backup-viewer roles never imply it, and it implies neither.
 */
export async function isAdministrator(session: DashboardSession): Promise<boolean> {
  try {
    return atLeast(await effectiveStaffLevel(session), 'admin');
  } catch {
    return false;
  }
}

export type AdminAccess = StaffAccess;

/** API gate for every admin route: session, fresh admin tier, same origin for writes and a per-admin budget. */
export async function requireAdminApi(request?: Request, budget = 60): Promise<AdminAccess> {
  return requireStaffApi('admin', request, budget);
}

/**
 * API gate for the routes behind one `/admin` page: administrator by default, or the tier an owner chose for that page
 * on /owner/staff (#173). Same session, origin and budget checks as {@link requireAdminApi}.
 */
export async function requireAdminPageApi(page: StaffPageId, request?: Request, budget = 60): Promise<AdminAccess> {
  return requireStaffPageApi(page, request, budget);
}
