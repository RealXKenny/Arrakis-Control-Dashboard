import { route } from '../../../../../server/http';
import { getSessionDevices, postSessionDevices } from '../../../../../features/auth/server/http';
export const GET = route(getSessionDevices);
export const POST = route(postSessionDevices);
