import '../../../lib/assert-server';
import type { DashboardSession } from '../../auth/server/session-store';
import { atLeast } from '../../staff/model';
import { effectiveStaffLevel } from '../../staff/server/levels';

/**
 * Moderators: a freshly verified `MODERATOR_DISCORD_ROLE_IDS` role, an owner-given grant, or a higher staff tier
 * (administrators and owners moderate too). Moderation confers no access outside moderation.
 */
export async function isModerator(session: DashboardSession): Promise<boolean> {
  try {
    return atLeast(await effectiveStaffLevel(session), 'moderator');
  } catch {
    return false;
  }
}
