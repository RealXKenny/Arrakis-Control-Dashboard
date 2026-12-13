import { route } from '../../../../../server/http';
import { getAdminBankTransfers, postAdminBankTransfer } from '../../../../../features/admin/server/bank-transfers-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminBankTransfers);
export const POST = route(postAdminBankTransfer);
