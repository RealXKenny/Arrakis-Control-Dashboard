import '../../../lib/assert-server';
import { createHash, randomInt } from 'node:crypto';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import type { DashboardSession } from '../../auth/server/session-store';
import type { PublicTrade, PublicTradeSide, TradePreview } from '../contracts';
import {
  acceptTrade,
  answerTrade,
  cancelTrade,
  createTrade,
  findTradeByCode,
  recoverTrades,
  type TradeDeps,
  type TradeOfferInput,
} from '../trades/service';
import type { Trade, TradeParty, TradeSide } from '../trades/types';
import { bankDeps, publicItem, toBankError } from './service';
import { tradeStore } from './trade-store';
import { readLot } from './vault-store';

/**
 * Player-to-player trades for the signed-in member. Everything is derived from the verified session: the member's
 * account, their name as the other side sees it, and their vault. Requests name only amounts, their own lots, a trade
 * code or a trade id.
 */

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const KEY = /^[A-Za-z0-9_.-]{8,64}$/;

/** The signed-in member as a bank party: their account and the display name others see. Shared with auctions. */
export function party(session: DashboardSession): TradeParty {
  const owner = session.user.id;
  if (!/^[A-Za-z0-9_.-]{1,64}$/.test(owner)) throw new AppError('Invalid account.', 403, 'FORBIDDEN', true);
  const name = [session.user.guild_nickname, session.user.global_name, session.user.username]
    .find((value): value is string => typeof value === 'string' && value.trim().length > 0)
    ?.trim()
    .slice(0, 64);
  return { owner, name: name ?? 'A member' };
}

export function newTradeCode(): string {
  let code = '';
  for (let i = 0; i < 8; i += 1) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return code;
}

export function tradeDeps(): TradeDeps {
  const bank = bankDeps();
  return {
    vault: bank.vault,
    trades: tradeStore,
    readLot,
    now: bank.now,
    newCode: newTradeCode,
    audit: (event) => void recordAudit(event),
    assertEnabled: bank.assertEnabled,
  };
}

async function limit(owner: string, bucket: string, max: number) {
  const result = await checkRateLimit(`bank:${bucket}:${owner}`, { limit: max, windowMs: 60_000 });
  if (!result.allowed) throw new AppError('You are going too fast. Try again in a moment.', 429, 'RATE_LIMITED', true);
}

async function guard<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw toBankError(error);
  }
}

let lastSweep = 0;
/** Opportunistic recovery: finishes settling/cancelling trades and returns expired ones, even while the bank is closed. */
function sweepSometimes() {
  if (Date.now() - lastSweep < 60_000) return;
  lastSweep = Date.now();
  void recoverTrades(tradeDeps()).catch(() => undefined);
}

function publicSide(side: TradeSide): PublicTradeSide {
  return {
    solaris: side.solaris,
    items: side.items.map((line) => ({ item: publicItem(line.item), quantity: line.quantity })),
  };
}

function publicTrade(trade: Trade, owner: string): PublicTrade {
  const proposer = trade.proposer.owner === owner;
  const live = trade.state === 'open' || trade.state === 'answering' || trade.state === 'answered';
  return {
    id: trade.id,
    rev: trade.rev,
    role: proposer ? 'proposer' : 'partner',
    otherName: proposer ? (trade.partner?.name ?? null) : trade.proposer.name,
    code: proposer && (trade.state === 'open' || trade.state === 'offering') ? trade.code : null,
    state: trade.state,
    youGive: publicSide(proposer ? trade.give : (trade.take ?? { solaris: '0', items: [] })),
    youGet: proposer ? (trade.take ? publicSide(trade.take) : null) : publicSide(trade.give),
    canAccept: proposer && trade.state === 'answered',
    canCancel: proposer ? live : trade.state === 'answered',
    cancelledBy: trade.cancelledBy ?? null,
    failureCode: trade.failureCode ?? null,
    waitingOn: trade.waitingOn ?? null,
    expiresAt: trade.expiresAt,
    createdAt: trade.createdAt,
    updatedAt: trade.updatedAt,
  };
}

/** The member's recent trades, proposed or answered, newest first. Reading works while the bank is closed. */
export async function loadTrades(session: DashboardSession): Promise<PublicTrade[]> {
  const { owner } = party(session);
  await limit(owner, 'trade-read', 60);
  sweepSometimes();
  return guard(async () => (await tradeStore.listFor(owner, 25)).map((trade) => publicTrade(trade, owner)));
}

/** Look up an open trade by the code its proposer shared. Tight limit, so codes cannot be guessed. */
export async function previewTrade(session: DashboardSession, code: string): Promise<TradePreview> {
  const { owner } = party(session);
  await limit(owner, 'trade-code', 10);
  return guard(async () => {
    const trade = await findTradeByCode(tradeDeps(), owner, code);
    return {
      id: trade.id,
      rev: trade.rev,
      proposerName: trade.proposer.name,
      youGet: publicSide(trade.give),
      expiresAt: trade.expiresAt,
    };
  });
}

export type TradeOfferRequest = { solaris: string; items: Array<{ lot: string; quantity: number }> };

export async function proposeTrade(
  session: DashboardSession,
  input: TradeOfferRequest & { idempotencyKey: string },
): Promise<PublicTrade> {
  const proposer = party(session);
  tradeDeps().assertEnabled();
  await limit(proposer.owner, 'trade', 10);
  if (!KEY.test(input.idempotencyKey)) throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  const id = `tr_${createHash('sha256').update(`${proposer.owner}|${input.idempotencyKey}`).digest('hex').slice(0, 32)}`;
  return guard(async () =>
    publicTrade(await createTrade(tradeDeps(), { id, proposer, offer: input as TradeOfferInput }), proposer.owner),
  );
}

export async function answerTradeFor(
  session: DashboardSession,
  input: TradeOfferRequest & { code: string; rev: number },
): Promise<PublicTrade> {
  const partner = party(session);
  tradeDeps().assertEnabled();
  await limit(partner.owner, 'trade', 10);
  return guard(async () =>
    publicTrade(
      await answerTrade(tradeDeps(), { code: input.code, partner, offer: input, expectedRev: input.rev }),
      partner.owner,
    ),
  );
}

export async function acceptTradeFor(session: DashboardSession, input: { id: string; rev: number }) {
  const { owner } = party(session);
  tradeDeps().assertEnabled();
  await limit(owner, 'trade', 10);
  return guard(async () =>
    publicTrade(await acceptTrade(tradeDeps(), { owner, id: input.id, expectedRev: input.rev }), owner),
  );
}

/** Cancelling only gives things back, so it works even while the bank is closed. */
export async function cancelTradeFor(session: DashboardSession, input: { id: string }) {
  const { owner } = party(session);
  await limit(owner, 'trade', 10);
  return guard(async () => publicTrade(await cancelTrade(tradeDeps(), { owner, id: input.id }), owner));
}
