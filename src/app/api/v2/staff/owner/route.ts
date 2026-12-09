import { route } from '../../../../../server/http';
import { getStaffOwner, postStaffOwner } from '../../../../../features/staff/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(getStaffOwner);
export const POST = route(postStaffOwner);
