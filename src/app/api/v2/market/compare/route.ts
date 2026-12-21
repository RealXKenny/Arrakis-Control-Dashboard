import { route } from '../../../../../server/http';
import { getMarketCompare } from '../../../../../features/market/server/compare';
export const GET = route(getMarketCompare);
