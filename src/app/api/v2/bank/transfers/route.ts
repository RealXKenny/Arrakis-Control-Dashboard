import { z } from 'zod';
import { startBankTransferFor } from '../../../../../features/bank/server/service';
import { mutation } from '../../../../../features/casino/server/request';
import { json, route } from '../../../../../server/http';

const key = z.string().max(64);
const quantity = z.number().int().min(1).max(1_000_000);
const schema = z.discriminatedUnion('asset', [
  z
    .object({
      asset: z.literal('solaris'),
      kind: z.enum(['deposit', 'withdrawal']),
      amount: z.string().max(14),
      idempotencyKey: key,
    })
    .strict(),
  z
    .object({
      asset: z.literal('item'),
      kind: z.literal('deposit'),
      rowId: z.string().max(64),
      quantity,
      idempotencyKey: key,
    })
    .strict(),
]);
const withdrawItem = z
  .object({
    asset: z.literal('item'),
    kind: z.literal('withdrawal'),
    lot: z.string().max(200),
    quantity,
    idempotencyKey: key,
  })
  .strict();

/**
 * Start a bank deposit or withdrawal for the signed-in member's own, freshly verified, offline game character. The
 * body names no player or account; for items it names only the inventory row or the bank lot, and what the item is
 * comes from the Console or the vault, never from the request.
 */
export const POST = route(async (request: Request) => {
  const { session, input } = await mutation(request, z.union([schema, withdrawItem]), 1024);
  return json({ ok: true, transfer: await startBankTransferFor(session, input) });
});
