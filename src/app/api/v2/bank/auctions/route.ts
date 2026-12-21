import { z } from 'zod';
import {
  bidOnAuction,
  listAuction,
  loadAuctions,
  withdrawAuctionFor,
} from '../../../../../features/bank/server/auction-service';
import { mutation } from '../../../../../features/casino/server/request';
import { json, requireApiSession, route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';

const id = z.string().max(40);
const amount = z.string().max(14);
const schema = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('list'),
      lot: z.string().max(200),
      quantity: z.number().int().min(1).max(1_000_000),
      minBid: amount,
      hours: z.number().int().min(1).max(168),
      idempotencyKey: z.string().max(64),
    })
    .strict(),
  z.object({ action: z.literal('bid'), id, rev: z.number().int().min(1).max(1_000_000), amount }).strict(),
  z.object({ action: z.literal('withdraw'), id }).strict(),
]);

/** The auction board and the signed-in member's own auctions. Read-only. */
export const GET = route(async () => {
  const session = await requireApiSession();
  return json({ ok: true, ...(await loadAuctions(session)) });
});

/**
 * List an item from the member's bank, bid on an auction, or withdraw an auction nobody has bid on. The body names no
 * account: the member comes from the session, items only by the member's own bank lots.
 */
export const POST = route(async (request: Request) => {
  const { session, input } = await mutation(request, schema, 2048);
  switch (input.action) {
    case 'list':
      return json({ ok: true, auction: await listAuction(session, input) });
    case 'bid':
      return json({ ok: true, auction: await bidOnAuction(session, input) });
    case 'withdraw':
      return json({ ok: true, auction: await withdrawAuctionFor(session, input) });
  }
});
