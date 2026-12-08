import { route } from '../../../../../server/http';
import { getStaffSite, postStaffSite } from '../../../../../features/staff/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(getStaffSite);
export const POST = route(postStaffSite);
