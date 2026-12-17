import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { NextResponse } from '../../../server/pages-api';
import { MAX_TRADE_LINES } from '../../bank/trades/service';
import type { Trade, TradeParty } from '../../bank/trades/types';
import {
  acceptTradeAs,
  answerTradeAs,
  cancelTradeAs,
  listTradesAs,
  previewTradeAs,
  proposeTradeAs,
  publicTrade,
} from '../../bank/server/trade-service';
import { readRestriction } from '../../staff/server/store';
import { refuseBotRequest } from './auth';

/**
 * Player trades from Discord (`POST /api/v1/bot/bank-trades`, #68): the bot's `/trade`. The same trades as the bank
 * page, on the same vaults (keyed by Discord user ID), through the same trade service, so every rule applies unchanged:
 * escrow on both sides, the partner answers by code (their confirmation), the proposer accepts a revision they saw
 * (theirs), compare-and-set on every step, and the website's per-member limits. The bot names only the member who
 * acted. Answers carry `notify`, the Discord ID of the other member when this step is news for them, so the bot can
 * DM them; it is only ever sent to the bot, never shown.
 */
const SNOWFLAKE = /^\d{15,25}$/;
const member = {
  userId: z.string().regex(SNOWFLAKE),
  guildId: z.string().regex(SNOWFLAKE),
  username: z.string().max(100).default(''),
  /** The name the other member sees (server nickname or display name); the username when empty. */
  displayName: z.string().max(100).default(''),
};
const code = z.string().regex(/^[A-Za-z0-9]{4,16}$/);
const tradeId = z.string().regex(/^tr_[a-f0-9]{32}$/);
const rev = z.number().int().min(0).max(1_000_000);
const offer = {
  solaris: z.string().regex(/^(0|[1-9]\d{0,13})$/),
  items: z
    .array(z.object({ lot: z.string().min(1).max(200), quantity: z.number().int().min(1).max(1_000_000) }).strict())
    .max(MAX_TRADE_LINES),
};
const schema = z.union([
  z.object({ ...member, action: z.literal('list') }).strict(),
  z.object({ ...member, action: z.literal('preview'), code }).strict(),
  z
    .object({
      ...member,
      action: z.literal('propose'),
      ...offer,
      idempotencyKey: z.string().regex(/^[A-Za-z0-9_.-]{8,64}$/),
    })
    .strict(),
  z.object({ ...member, action: z.literal('answer'), code, rev, ...offer }).strict(),
  z.object({ ...member, action: z.literal('accept'), id: tradeId, rev }).strict(),
  z.object({ ...member, action: z.literal('cancel'), id: tradeId }).strict(),
]);

/** Trades listed in Discord; the website lists 25. */
const DISCORD_TRADES = 10;

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

function bankUrl(): string | null {
  const appUrl = getServerEnv().APP_URL;
  return appUrl ? new URL('/bank', appUrl).toString() : null;
}

/** The other member of a trade, as a Discord ID, or null when there is none (yet) or it is not a Discord account. */
function otherOf(trade: Trade, owner: string): string | null {
  const other = trade.proposer.owner === owner ? trade.partner?.owner : trade.proposer.owner;
  return other && SNOWFLAKE.test(other) ? other : null;
}

const clean = (value: string) =>
  value
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .trim()
    .slice(0, 64);

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:bank-trades', limit: 240 });
  if (refused) return refused;
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return answer({ status: 'invalid', error: 'Invalid trade request.' }, 400);
  const input = parsed.data;
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || input.guildId !== guildId)
    return answer(
      { status: 'refused', code: 'WRONG_GUILD', error: 'The bank is only open on the community server.' },
      403,
    );
  const owner = input.userId;
  const who: TradeParty = { owner, name: clean(input.displayName) || clean(input.username) || 'A member' };
  try {
    // A member restricted from the dashboard cannot trade there, so not from Discord either.
    if (await readRestriction(owner))
      return answer({ status: 'refused', code: 'RESTRICTED', error: 'Your dashboard access is restricted.' }, 403);
    switch (input.action) {
      case 'list': {
        const trades = await listTradesAs(owner, DISCORD_TRADES);
        return answer({ status: 'ok', trades: trades.map((trade) => publicTrade(trade, owner)), url: bankUrl() });
      }
      case 'preview': {
        const { preview } = await previewTradeAs(who, input.code);
        return answer({ status: 'ok', preview, url: bankUrl() });
      }
      default: {
        let trade: Trade;
        let notify: string | null = null;
        if (input.action === 'propose') {
          trade = await proposeTradeAs(who, {
            solaris: input.solaris,
            items: input.items,
            idempotencyKey: input.idempotencyKey,
          });
        } else if (input.action === 'answer') {
          trade = await answerTradeAs(who, {
            code: input.code,
            rev: input.rev,
            solaris: input.solaris,
            items: input.items,
          });
          // The proposer now has something to accept.
          notify = trade.state === 'answered' ? otherOf(trade, owner) : null;
        } else if (input.action === 'accept') {
          trade = await acceptTradeAs(owner, { id: input.id, rev: input.rev });
          notify = otherOf(trade, owner);
        } else {
          trade = await cancelTradeAs(owner, { id: input.id });
          notify = otherOf(trade, owner);
        }
        void recordAudit({
          event: 'bank.discord_trade',
          outcome: 'success',
          actor: owner,
          data: { trade: trade.id, action: input.action, state: trade.state, source: 'discord' },
        });
        return answer({ status: 'ok', trade: publicTrade(trade, owner), notify, url: bankUrl() });
      }
    }
  } catch (error) {
    if (error instanceof AppError && error.expose && error.statusCode < 500)
      return answer({ status: 'refused', code: error.code, error: error.message }, error.statusCode);
    return answer({ status: 'unavailable', error: 'The bank is temporarily unavailable.' }, 503);
  }
}
