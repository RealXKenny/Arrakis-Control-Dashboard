import { route } from '../../../../../../server/http';
import { setFinderSharing } from '../../../../../../features/map/server/player-finder-http';

export const dynamic = 'force-dynamic';
export const POST = route(setFinderSharing);
