import { route } from '../../../../../server/http';
import { getAdminBackups } from '../../../../../features/admin/server/backups-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminBackups);
