import { loginStreaksApi, loginStreaksMutation } from '../../../../features/login-streaks/server/http';
import { route } from '../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(loginStreaksApi);
export const POST = route(loginStreaksMutation);
