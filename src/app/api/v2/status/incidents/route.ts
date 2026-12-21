import { route } from '../../../../../server/http';
import { getIncidents, postIncidents } from '../../../../../features/server-status/server/incidents-http';

export const dynamic = 'force-dynamic';
export const GET = route(getIncidents);
export const POST = route(postIncidents);
