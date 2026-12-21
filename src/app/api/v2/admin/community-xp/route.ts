import { route } from '../../../../../server/http';
import { getCommunityXp, postCommunityXp } from '../../../../../features/admin/server/community-xp-http';
export const dynamic = 'force-dynamic';
export const GET = route(getCommunityXp);
export const POST = route(postCommunityXp);
