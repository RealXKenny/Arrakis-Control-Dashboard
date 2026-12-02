import { route } from '../../../../../server/http';
import { getAdminHealth } from '../../../../../features/admin/server/health-http';
export const dynamic = 'force-dynamic';
export const GET = route(getAdminHealth);
