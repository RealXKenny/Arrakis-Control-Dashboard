import { z } from 'zod';
import {
  acceptTradeFor,
  answerTradeFor,
  cancelTradeFor,
  confirmTradeFor,
  loadTrades,
  previewTrade,
  proposeTrade,
} from '../../../../../features/bank/server/trade-service';
import { mutation } from '../../../../../features/casino/server/request';
import { json, requireApiSession, route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';

const offer = {
  solaris: z.string().max(14),
  items: z
    .array(z.object({ lot: z.string().max(200), quantity: z.number().int().min(1).max(1_000_000) }).strict())
    .max(10),
};
const id = z.string().max(40);
const rev = z.number().int().min(1).max(1_000_000);
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('create'), ...offer, idempotencyKey: z.string().max(64) }).strict(),
  z.object({ action: z.literal('lookup'), code: z.string().max(16) }).strict(),
  z.object({ action: z.literal('answer'), code: z.string().max(16), rev, ...offer }).strict(),
  // `confirmLarge` is the proposer's second confirmation of a large trade (#168).
  z.object({ action: z.literal('accept'), id, rev, confirmLarge: z.boolean().optional() }).strict(),
  z.object({ action: z.literal('confirm'), id, rev }).strict(),
  z.object({ action: z.literal('cancel'), id }).strict(),
]);

/** The signed-in member's trades with other players. Read-only. */
export const GET = route(async () => {
  const session = await requireApiSession();
  return json({ ok: true, trades: await loadTrades(session) });
});

/**
 * Propose, look up, answer, confirm (large trades, #168), accept or cancel a trade between two members' banks. The body names no account: the
 * member comes from the session, the other side from the trade code, and items only by the member's own bank lots.
 */
export const POST = route(async (request: Request) => {
  const { session, input } = await mutation(request, schema, 4096);
  switch (input.action) {
    case 'create':
      return json({ ok: true, trade: await proposeTrade(session, input) });
    case 'lookup':
      return json({ ok: true, preview: await previewTrade(session, input.code) });
    case 'answer':
      return json({ ok: true, trade: await answerTradeFor(session, input) });
    case 'accept':
      return json({ ok: true, trade: await acceptTradeFor(session, input) });
    case 'confirm':
      return json({ ok: true, trade: await confirmTradeFor(session, input) });
    case 'cancel':
      return json({ ok: true, trade: await cancelTradeFor(session, input) });
  }
});
