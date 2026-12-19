import { route } from '../../../../../../server/http';
import { getGuildRanks, saveGuildRanks } from '../../../../../../features/guilds/server/ranks-http';

export const dynamic = 'force-dynamic';
export const GET = route(getGuildRanks);
export const POST = route(saveGuildRanks);
