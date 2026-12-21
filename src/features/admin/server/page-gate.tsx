import '../../../lib/assert-server';
import type { StaffPageId } from '../../staff/pages';
import { staffPageGateFor, type StaffPage } from '../../staff/server/page-gate';

/**
 * Every admin page re-checks the role itself; layouts are skipped on client navigation. Owners pass too. The tier is
 * administrator unless an owner chose another for this page on /owner/staff (#173).
 */
export async function adminPageGate(page: StaffPageId): Promise<StaffPage | { denied: React.ReactElement }> {
  return staffPageGateFor(page);
}
