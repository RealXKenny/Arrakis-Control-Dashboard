import { route } from '../../../../../../../server/http';
import { getAdminResults, postAdminResults } from '../../../../../../../features/admin/server/events-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminResults);
export const POST = route(postAdminResults);
