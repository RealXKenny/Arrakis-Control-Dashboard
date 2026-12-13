import { route } from '../../../../../../../server/http';
import { getAdminAttendance, postAdminAttendance } from '../../../../../../../features/admin/server/events-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminAttendance);
export const POST = route(postAdminAttendance);
