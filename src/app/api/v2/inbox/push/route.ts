import { route } from '../../../../../server/http';
import { getPushStatus, postPush } from '../../../../../features/inbox/server/push';
export const GET = route(getPushStatus);
export const POST = route(postPush);
