import { getUnwrappedShare, putUnwrappedShare } from '../../../../../features/unwrapped/server/http';
import { route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getUnwrappedShare);
export const PUT = route(putUnwrappedShare);
