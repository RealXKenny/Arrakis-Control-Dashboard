import { z } from 'zod';
import { actOnRecurring, loadRecurring } from '../../../../../features/bank/server/recurring-service';
import { mutation } from '../../../../../features/casino/server/request';
import { json, requireApiSession, route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';

const setup = {
  amount: z.string().max(14),
  every: z.enum(['week', 'month']),
  note: z.string().max(200).optional(),
};
const id = z.string().max(40);
const schema = z.union([
  z.object({ action: z.literal('create'), target: z.literal('member'), ...setup }).strict(),
  z
    .object({ action: z.literal('create'), target: z.literal('guild'), guildId: z.string().max(128), ...setup })
    .strict(),
  z.object({ action: z.literal('accept'), code: z.string().max(16) }).strict(),
  z.object({ action: z.enum(['pause', 'resume', 'cancel']), id }).strict(),
]);

/** The signed-in member's recurring bank transfers (#167), paying and receiving. Read-only. */
export const GET = route(async () => {
  const session = await requireApiSession();
  return json({ ok: true, recurring: await loadRecurring(session) });
});

/**
 * Set up a recurring transfer (to a guild bank the member belongs to, or to another member through a share code),
 * accept one by its code, or pause, resume or cancel one. The body names no account: the payer comes from the
 * session, the guild from a fresh roster check and the recipient only from the code. Payments are made by the
 * `bank-recurring` worker, never by this route.
 */
export const POST = route(async (request: Request) => {
  const { session, input } = await mutation(request, schema, 4096);
  return json({ ok: true, recurring: await actOnRecurring(session, input) });
});
