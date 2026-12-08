import { route } from '../../../../../server/http';
import { getStaffAudit } from '../../../../../features/staff/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(getStaffAudit);
