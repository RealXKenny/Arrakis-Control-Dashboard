import { route } from '../../../../../server/http';
import { getPlaces, postPlace } from '../../../../../features/map/server/named-places';

export const dynamic = 'force-dynamic';
export const GET = route(getPlaces);
export const POST = route(postPlace);
