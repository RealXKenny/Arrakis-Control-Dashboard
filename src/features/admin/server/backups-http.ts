import '../../../lib/assert-server';
import { json } from '../../../server/http';
import { adminBackupOverview } from '../../monitoring/server/redis-backups';
import { requireAdminPageApi } from './authorization';

export async function getAdminBackups() {
  await requireAdminPageApi('admin-backups');
  return json(await adminBackupOverview());
}
