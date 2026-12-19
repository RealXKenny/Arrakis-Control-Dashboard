import { route } from '../../../../../../../../server/http';
import { getResultsPhoto } from '../../../../../../../../features/events/server/results-http';

export const dynamic = 'force-dynamic';
export const GET = route(getResultsPhoto);
