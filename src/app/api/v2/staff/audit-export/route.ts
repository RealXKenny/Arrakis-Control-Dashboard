import { route } from '../../../../../server/http';
import { exportStaffAudit } from '../../../../../features/staff/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(exportStaffAudit);
