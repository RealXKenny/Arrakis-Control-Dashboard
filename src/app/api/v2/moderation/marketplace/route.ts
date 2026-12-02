import { route } from '../../../../../server/http';
import {
  getMarketplaceModeration,
  postMarketplaceModeration,
} from '../../../../../features/bases/server/lifecycle-http';
export const dynamic = 'force-dynamic';
export const GET = route(getMarketplaceModeration);
export const POST = route(postMarketplaceModeration);
