import { route } from '../../../../../server/http';
import { postImport } from '../../../../../features/base-backups/server/http';
export const dynamic = 'force-dynamic';
export const POST = route(postImport);
