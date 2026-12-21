import { route } from '../../../../../server/http';
import { getTemplates } from '../../../../../features/base-backups/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(getTemplates);
