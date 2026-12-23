import { route } from '../../../../../../server/http';
import { getGuildDues, mutateGuildDues } from '../../../../../../features/guilds/server/dues-http';

export const dynamic = 'force-dynamic';
export const GET = route(getGuildDues);
export const POST = route(mutateGuildDues);
