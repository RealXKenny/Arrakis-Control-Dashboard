import '../../../lib/assert-server';
import { z } from 'zod';
import { json } from '../../../server/http';
import { adminOpenBankTransfers, adminResolveBankTransfer } from '../../bank/server/service';
import { requireAdminPageApi } from './authorization';
import { readJson } from './http';
import { requireStepUp } from './step-up';

const resolveSchema = z
  .object({
    owner: z.string().regex(/^[A-Za-z0-9_.-]{1,64}$/),
    id: z.string().regex(/^[A-Za-z0-9_.-]{1,80}$/),
    outcome: z.enum(['completed', 'failed']),
    reason: z.string().trim().min(5).max(500),
    expectedState: z.literal('needs_reconciliation'),
  })
  .strict();

export async function getAdminBankTransfers() {
  await requireAdminPageApi('admin-transfers');
  return json({ checkedAt: Date.now(), transfers: await adminOpenBankTransfers() });
}

export async function postAdminBankTransfer(request: Request) {
  const { session, sessionId } = await requireAdminPageApi('admin-transfers', request, 20);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, resolveSchema);
  const state = await adminResolveBankTransfer({ ...input, admin: session.user.id });
  return json({ state, transfers: await adminOpenBankTransfers() });
}
