import { route } from '../../../../../server/http';
import { getAdminRules, postAdminRules } from '../../../../../features/admin/server/rules-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminRules);
export const POST = route(postAdminRules);
