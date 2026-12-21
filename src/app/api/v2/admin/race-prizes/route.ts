import { route } from '../../../../../server/http';
import { getAdminRacePrizes, postAdminRacePrizes } from '../../../../../features/admin/server/race-prizes-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminRacePrizes);
export const POST = route(postAdminRacePrizes);
