import { route } from '../../../../../server/http';
import { deleteSharedPin, getSharedPins, postSharedPin } from '../../../../../features/map/server/shared-pins';

export const dynamic = 'force-dynamic';
export const GET = route(getSharedPins);
export const POST = route(postSharedPin);
export const DELETE = route(deleteSharedPin);
