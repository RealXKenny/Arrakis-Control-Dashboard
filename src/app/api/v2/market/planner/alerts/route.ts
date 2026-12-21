import { route } from '../../../../../../server/http';
import { postAlertDm } from '../../../../../../features/market/server/planner';
export const POST = route(postAlertDm);
