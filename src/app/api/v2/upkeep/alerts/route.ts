import { route } from '../../../../../server/http';
import { postAlerts } from '../../../../../features/upkeep/server/http';
export const POST = route(postAlerts);
