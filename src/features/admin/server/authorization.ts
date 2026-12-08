import '../../../lib/assert-server';
import type { DashboardSession } from '../../auth/server/session-store';
import { atLeast } from '../../staff/model';
import { requireStaffApi, type StaffAccess } from '../../staff/server/access';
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
