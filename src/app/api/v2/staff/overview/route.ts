import { route } from '../../../../../server/http';
import { getStaffOverview } from '../../../../../features/staff/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(getStaffOverview);
