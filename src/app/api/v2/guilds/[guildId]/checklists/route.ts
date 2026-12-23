import { route } from '../../../../../../server/http';
import { getGuildChecklists, mutateGuildChecklists } from '../../../../../../features/guilds/server/checklists-http';

export const dynamic = 'force-dynamic';
export const GET = route(getGuildChecklists);
export const POST = route(mutateGuildChecklists);
