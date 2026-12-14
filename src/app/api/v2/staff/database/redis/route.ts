import { route } from '../../../../../../server/http';
import { getRedisDatabase } from '../../../../../../features/database/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(getRedisDatabase);
