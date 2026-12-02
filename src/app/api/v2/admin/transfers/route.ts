import { route } from '../../../../../server/http';
import { getAdminTransfers, postAdminTransfer } from '../../../../../features/admin/server/transfers-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminTransfers);
export const POST = route(postAdminTransfer);
