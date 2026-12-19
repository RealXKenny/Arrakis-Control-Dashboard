import { route } from '../../../../../server/http';
import { getLayerSets, postLayerSets } from '../../../../../features/map/server/layer-sets';

export const dynamic = 'force-dynamic';
export const GET = route(getLayerSets);
export const POST = route(postLayerSets);
