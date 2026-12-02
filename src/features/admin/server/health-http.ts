import '../../../lib/assert-server';
import { json } from '../../../server/http';
import { requireAdminApi } from './authorization';
import { adminHealthOverview } from './health';

export async function getAdminHealth() {
  await requireAdminApi();
  return json(await adminHealthOverview());
}
