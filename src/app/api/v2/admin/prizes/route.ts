import { route } from '../../../../../server/http';
import { getAdminPrizes, postAdminPrize } from '../../../../../features/admin/server/prizes-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminPrizes);
export const POST = route(postAdminPrize);
