import { route } from '../../../../../server/http';
import { getAdminBaseBackups, postAdminBaseBackups } from '../../../../../features/admin/server/base-backups-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminBaseBackups);
export const POST = route(postAdminBaseBackups);
