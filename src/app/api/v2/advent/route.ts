import { adventApi, adventMutation } from '../../../../features/advent/server/http';
import { route } from '../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(adventApi);
export const POST = route(adventMutation);
