import '../../../lib/assert-server';
import { z } from 'zod';
import { json } from '../../../server/http';
import { adminOpenPrizes, adminResolvePrize } from '../../solaris/server/prizes';
import { requireAdminPageApi } from './authorization';
import { readJson } from './http';
import { requireStepUp } from './step-up';

const resolveSchema = z
  .object({
    board: z.enum(['solaris', 'dungeons']),
    week: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    place: z.number().int().min(1).max(50),
    outcome: z.enum(['paid', 'not_paid']),
    reason: z.string().trim().min(5).max(500),
  })
  .strict();

export async function getAdminPrizes() {
  await requireAdminPageApi('admin-prizes');
  return json({ checkedAt: Date.now(), prizes: await adminOpenPrizes() });
}

export async function postAdminPrize(request: Request) {
  const { session, sessionId } = await requireAdminPageApi('admin-prizes', request, 20);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, resolveSchema);
  const state = await adminResolvePrize({ ...input, admin: session.user.id });
  return json({ state, prizes: await adminOpenPrizes() });
}
