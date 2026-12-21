import { route } from '../../../../../../../../server/http';
import { postAdminResultsPhoto } from '../../../../../../../../features/admin/server/events-http';
export const dynamic = 'force-dynamic';
export const POST = route(postAdminResultsPhoto);
