import { achievementsApi, achievementsMutation } from '../../../../features/achievements/server/http';
import { route } from '../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(achievementsApi);
export const POST = route(achievementsMutation);
