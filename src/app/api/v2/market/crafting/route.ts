import { route } from '../../../../../server/http';
import { getMarketCrafting } from '../../../../../features/market/server/crafting';
export const GET = route(getMarketCrafting);
