import { route } from '../../../../../server/http';
import { getAdminBot, postAdminBot } from '../../../../../features/admin/server/bot-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminBot);
export const POST = route(postAdminBot);
