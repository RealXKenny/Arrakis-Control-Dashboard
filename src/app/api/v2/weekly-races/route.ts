import { weeklyRacesApi, weeklyRacesMutation } from '../../../../features/weekly-races/server/http';
import { route } from '../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(weeklyRacesApi);
export const POST = route(weeklyRacesMutation);
