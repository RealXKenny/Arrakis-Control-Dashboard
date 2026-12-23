import { route } from '../../../../../server/http';
import { getClub, postClub } from '../../../../../features/clubs/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getClub);
export const POST = route(postClub);
