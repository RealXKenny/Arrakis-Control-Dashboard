import { route } from '../../../../../../server/http';
import { getPostgresDatabase, postPostgresDatabase } from '../../../../../../features/database/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(getPostgresDatabase);
export const POST = route(postPostgresDatabase);
