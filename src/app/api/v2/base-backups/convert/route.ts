import { route } from '../../../../../server/http';
import { postConvert } from '../../../../../features/base-backups/server/http';
export const dynamic = 'force-dynamic';
export const POST = route(postConvert);
