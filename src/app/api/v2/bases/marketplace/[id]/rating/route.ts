import { route } from '../../../../../../../server/http';
import { getBaseRating, postBaseRating } from '../../../../../../../features/clubs/server/rating-http';

export const dynamic = 'force-dynamic';
export const GET = route(getBaseRating);
export const POST = route(postBaseRating);
