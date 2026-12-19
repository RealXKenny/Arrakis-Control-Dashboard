import { raceHistoryApi } from '../../../../features/race-history/server/http';
import { route } from '../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(raceHistoryApi);
