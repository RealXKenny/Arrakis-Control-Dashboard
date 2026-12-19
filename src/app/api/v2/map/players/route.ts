import { route } from '../../../../../server/http';
import { getFindablePlayers } from '../../../../../features/map/server/player-finder-http';

export const dynamic = 'force-dynamic';
export const GET = route(getFindablePlayers);
