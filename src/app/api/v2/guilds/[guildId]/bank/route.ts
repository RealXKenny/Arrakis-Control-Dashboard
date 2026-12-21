import { z } from 'zod';
import { actOnGuildBank, loadGuildBank } from '../../../../../../features/bank/server/guild-service';
import { mutation } from '../../../../../../features/casino/server/request';
import { json, requireApiSession, route } from '../../../../../../server/http';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ guildId: string }> };

const key = z.string().min(8).max(64);
const note = z.string().max(200).optional();
const quantity = z.number().int().min(1).max(1_000_000);
const solaris = { asset: z.literal('solaris'), amount: z.string().max(14) };
const item = { asset: z.literal('item'), lot: z.string().max(200), quantity };
const requestId = z.string().max(80);

const schema = z.union([
  z.object({ action: z.enum(['deposit', 'withdraw']), idempotencyKey: key, note, ...solaris }).strict(),
  z.object({ action: z.enum(['deposit', 'withdraw']), idempotencyKey: key, note, ...item }).strict(),
  z.object({ action: z.literal('request'), note, ...solaris }).strict(),
  z.object({ action: z.literal('request'), note, ...item }).strict(),
  z.object({ action: z.literal('approve'), requestId }).strict(),
  z.object({ action: z.literal('deny'), requestId, reason: note }).strict(),
  z.object({ action: z.literal('cancel'), requestId }).strict(),
  // Leader only (#104): daily withdrawal limits per member; null clears a limit.
  z
    .object({
      action: z.literal('limits'),
      solarisPerDay: z.string().max(14).nullable(),
      itemsPerDay: z.number().int().nullable(),
    })
    .strict(),
  // Leader and Guild bank permission (#129): the savings goal; amount and deadline are checked again by the service.
  z
    .object({
      action: z.literal('goal'),
      name: z.string().max(200),
      amount: z.string().max(14),
      deadline: z.string().max(10).nullable(),
    })
    .strict(),
  z.object({ action: z.literal('goal'), clear: z.literal(true) }).strict(),
]);

/** The guild bank of a guild the signed-in member belongs to (fresh roster check). `?offset=` pages the log. */
export const GET = route(async (request: Request, ctx: Context) => {
  const session = await requireApiSession();
  const { guildId } = await ctx.params;
  const raw = new URL(request.url).searchParams.get('offset');
  const offset = raw && /^\d{1,4}$/.test(raw) ? Number(raw) : 0;
  return json({ ok: true, bank: await loadGuildBank(session, guildId, offset) });
});

/**
 * Deposit from the member's own bank, withdraw to it (Leader and Officers; past a daily limit it becomes a request for
 * another manager, #104), ask for / decide / cancel a withdrawal request, (Leader) set the daily limits, or (Leader and Guild bank
 * permission) set or clear the savings goal (#129). The body names no account, player or item description: those come from the session, roster and vaults.
 */
export const POST = route(async (request: Request, ctx: Context) => {
  const { session, input } = await mutation(request, schema, 1024);
  const { guildId } = await ctx.params;
  return json({ ok: true, ...(await actOnGuildBank(session, guildId, input)) });
});
