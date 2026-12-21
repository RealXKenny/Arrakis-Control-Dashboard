import { route } from '../../../../../server/http';
import { getTerritory } from '../../../../../features/map/server/territory';

export const dynamic = 'force-dynamic';
export const GET = route(getTerritory);
