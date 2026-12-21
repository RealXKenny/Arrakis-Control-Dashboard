import { route } from '../../../../../server/http';
import { getAdminSecurity, postAdminSecurity } from '../../../../../features/admin/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminSecurity);
export const POST = route(postAdminSecurity);
