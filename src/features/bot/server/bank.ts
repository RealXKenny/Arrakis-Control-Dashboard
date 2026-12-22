import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { NextResponse } from '../../../server/pages-api';
import { payFromBank } from '../../bank/server/payment-service';
import { loadBankFor, loadBankHistoryFor, startMemberBankTransfer, type BankMember } from '../../bank/server/service';
import { readRestriction } from '../../staff/server/store';
import { refuseBotRequest } from './auth';

/**
 * The player bank from Discord (`POST /api/v1/bot/bank`): the bot's `/bank balance`, `/bank history`,
 * `/bank withdraw` and `/bank pay`. The bot names
 * only the Discord member who ran the command; the vault is keyed by the same Discord user ID as on the dashboard, and
 * the game character comes from a fresh Discord adapter link check, never from the bot. Withdrawals go through the
 * dashboard's own transfer path, so every bank rule applies unchanged: `BANK_ENABLED`, offline only, compare-and-set
 * before each Console call, never resent, and the same per-member limits as the website.
 */
const SNOWFLAKE = /^\d{15,25}$/;
const member = {
  userId: z.string().regex(SNOWFLAKE),
  guildId: z.string().regex(SNOWFLAKE),
  username: z.string().max(100).default(''),
  roles: z.array(z.string().regex(SNOWFLAKE)).max(50).default([]),
};
const key = z.string().regex(/^[A-Za-z0-9_.-]{8,64}$/);
const schema = z.union([
  z.object({ ...member, action: z.literal('view') }).strict(),
  z.object({ ...member, action: z.literal('history'), page: z.number().int().min(1).max(1_000).default(1) }).strict(),
  z
    .object({
      ...member,
      action: z.literal('withdraw'),
      asset: z.literal('solaris'),
      amount: z.string().regex(/^[1-9]\d{0,13}$/),
      idempotencyKey: key,
    })
    .strict(),
  z
    .object({
      ...member,
      action: z.literal('withdraw'),
      asset: z.literal('item'),
      lot: z.string().min(1).max(200),
      quantity: z.number().int().min(1).max(1_000_000),
      idempotencyKey: key,
    })
    .strict(),
  z
    .object({
      ...member,
      action: z.literal('pay'),
      recipientId: z.string().regex(SNOWFLAKE),
      amount: z.string().regex(/^[1-9]\d{0,13}$/),
      note: z.string().max(200).optional(),
      confirmed: z.boolean().default(false),
      idempotencyKey: key,
    })
    .strict(),
]);

/** Recent transfers shown in Discord; the website shows 25. */
const DISCORD_TRANSFERS = 5;
/** Transfers on one `/bank history` page. */
const HISTORY_PAGE = 10;

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

function bankUrl(): string | null {
  const appUrl = getServerEnv().APP_URL;
  return appUrl ? new URL('/bank', appUrl).toString() : null;
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:bank', limit: 240 });
  if (refused) return refused;
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return answer({ status: 'invalid', error: 'Invalid bank request.' }, 400);
  const input = parsed.data;
  // The bank belongs to this community only; a bot that also serves another server cannot reach it from there.
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || input.guildId !== guildId)
    return answer(
      { status: 'refused', code: 'WRONG_GUILD', error: 'The bank is only open on the community server.' },
      403,
    );
  try {
    // A member restricted from the dashboard cannot sign in there, so they cannot use the bank from Discord either.
    if (await readRestriction(input.userId))
      return answer({ status: 'refused', code: 'RESTRICTED', error: 'Your dashboard access is restricted.' }, 403);
    const who: BankMember = {
      id: input.userId,
      username: input.username || undefined,
      guildId,
      roleIds: input.roles,
      source: 'discord',
    };
    if (input.action === 'view') {
      const bank = await loadBankFor(who);
      return answer({
        status: 'ok',
        bank: { ...bank, transfers: bank.transfers.slice(0, DISCORD_TRANSFERS) },
        url: bankUrl(),
      });
    }
    if (input.action === 'history') {
      const all = await loadBankHistoryFor(who);
      const pages = Math.max(1, Math.ceil(all.length / HISTORY_PAGE));
      // A page past the end answers the last one, so a history that shrank never shows an empty screen.
      const page = Math.min(input.page, pages);
      return answer({
        status: 'ok',
        history: {
          transfers: all.slice((page - 1) * HISTORY_PAGE, page * HISTORY_PAGE),
          page,
          pages,
          total: all.length,
        },
        url: bankUrl(),
      });
    }
    if (input.action === 'pay') {
      const outcome = await payFromBank(who, input);
      return answer({ status: 'ok', ...outcome, url: bankUrl() });
    }
    const transfer = await startMemberBankTransfer(
      who,
      input.asset === 'solaris'
        ? { kind: 'withdrawal', asset: 'solaris', amount: input.amount, idempotencyKey: input.idempotencyKey }
        : {
            kind: 'withdrawal',
            asset: 'item',
            lot: input.lot,
            quantity: input.quantity,
            idempotencyKey: input.idempotencyKey,
          },
    );
    void recordAudit({
      event: 'bank.discord_withdrawal',
      outcome: transfer.state === 'failed' ? 'failure' : 'success',
      actor: input.userId,
      data: { transfer: transfer.id, asset: transfer.asset, state: transfer.state, source: 'discord' },
    });
    return answer({ status: 'ok', transfer, url: bankUrl() });
  } catch (error) {
    if (error instanceof AppError && error.expose && error.statusCode < 500)
      return answer({ status: 'refused', code: error.code, error: error.message }, error.statusCode);
    return answer({ status: 'unavailable', error: 'The bank is temporarily unavailable.' }, 503);
  }
}
