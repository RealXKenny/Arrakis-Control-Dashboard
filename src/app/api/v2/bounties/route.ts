import { bountiesApi, bountiesMutation } from '../../../../features/bounties/server/http';
import { route } from '../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(bountiesApi);
export const POST = route(bountiesMutation);
