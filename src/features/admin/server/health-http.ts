import '../../../lib/assert-server';
import { json } from '../../../server/http';
import { requireAdminPageApi } from './authorization';
import { adminHealthOverview } from './health';

export async function getAdminHealth() {
  await requireAdminPageApi('admin-health');
  return json(await adminHealthOverview());
}
