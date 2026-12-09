import '../../../lib/assert-server';
import { staffPageGate, type StaffPage } from '../../staff/server/page-gate';

/** Every admin page re-checks the role itself; layouts are skipped on client navigation. Owners pass too. */
export async function adminPageGate(): Promise<StaffPage | { denied: React.ReactElement }> {
  return staffPageGate('admin');
}
