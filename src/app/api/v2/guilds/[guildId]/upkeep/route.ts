import { route } from '../../../../../../server/http';
import { getBaseUpkeep } from '../../../../../../features/guilds/server/upkeep-http';

export const dynamic = 'force-dynamic';
export const GET = route(getBaseUpkeep);
