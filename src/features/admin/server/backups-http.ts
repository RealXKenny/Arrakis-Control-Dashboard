import '../../../lib/assert-server';
import { json } from '../../../server/http';
import { adminBackupOverview } from '../../monitoring/server/redis-backups';
import { requireAdminApi } from './authorization';

export async function getAdminBackups() {
  await requireAdminApi();
  return json(await adminBackupOverview());
}
