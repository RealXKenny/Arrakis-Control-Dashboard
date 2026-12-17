import { outageApi } from '../../../../../features/server-status/server/outage-http';
import { route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(outageApi);
