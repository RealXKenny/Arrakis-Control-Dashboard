import { route } from '../../../../../server/http';
import { getAdminEvents, postAdminEvent } from '../../../../../features/admin/server/events-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminEvents);
export const POST = route(postAdminEvent);
