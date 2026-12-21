import { route } from '../../../../../server/http';
import { getStaffMember, postStaffMember } from '../../../../../features/staff/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(getStaffMember);
export const POST = route(postStaffMember);
