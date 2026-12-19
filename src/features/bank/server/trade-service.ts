import '../../../lib/assert-server';
import { createHash, randomInt } from 'node:crypto';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import type { DashboardSession } from '../../auth/server/session-store';
import type { BankPageTrade, PublicTrade, PublicTradeSide, TradePreview } from '../contracts';
import {
  acceptTrade,
  answerTrade,
  cancelTrade,
  confirmLargeTrade,
  createTrade,
  findTradeByCode,
  recoverTrades,
  type TradeDeps,
  type TradeOfferInput,
} from '../trades/service';
import { tradeSolaris, type Trade, type TradeParty, type TradeSide } from '../trades/types';
import { readSiteSettings } from '../../staff/server/store';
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
    // #168: administrators set it on the Site page (site settings, 10-second cache).
    largeTradeThreshold: async () => (await readSiteSettings()).largeTradeSolaris ?? null,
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

export function publicTrade(trade: Trade, owner: string): PublicTrade {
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
    // A large trade (#168) can be accepted only after the partner's second confirmation.
    canAccept: proposer && trade.state === 'answered' && (!trade.large || trade.large.partnerConfirmedAt !== undefined),
    canCancel: proposer ? live : trade.state === 'answered',
    cancelledBy: trade.cancelledBy ?? null,
    failureCode: trade.failureCode ?? null,
    waitingOn: trade.waitingOn ?? null,
    expiresAt: trade.expiresAt,
    createdAt: trade.createdAt,
    updatedAt: trade.updatedAt,
  };
}

/** The bank page's view: `publicTrade` plus the large-trade state (#168). */
export function pageTrade(trade: Trade, owner: string): BankPageTrade {
  const view = publicTrade(trade, owner);
  const large = trade.large
    ? {
        solaris: tradeSolaris(trade.give, trade.take).toString(),
        threshold: trade.large.threshold,
        partnerConfirmed: trade.large.partnerConfirmedAt !== undefined,
      }
    : null;
  return {
    ...view,
    large,
    canConfirm: view.role === 'partner' && trade.state === 'answered' && large !== null && !large.partnerConfirmed,
  };
}

/**
 * The trade actions for a bank party. The website derives the party from the verified session (`party(session)`); the
 * bot API (`/api/v1/bot/bank-trades`) builds it from the Discord member the bot names, whose vault is keyed by the same
 * Discord user ID. These return the stored trade so the bot route can tell the other side; callers show members only
 * `publicTrade`.
 */
export async function listTradesAs(owner: string, max = 25): Promise<Trade[]> {
  await limit(owner, 'trade-read', 60);
  sweepSometimes();
  return guard(() => tradeStore.listFor(owner, max));
}

export async function previewTradeAs(who: TradeParty, code: string): Promise<{ trade: Trade; preview: TradePreview }> {
  await limit(who.owner, 'trade-code', 10);
  return guard(async () => {
    const trade = await findTradeByCode(tradeDeps(), who.owner, code);
    return {
      trade,
      preview: {
        id: trade.id,
        rev: trade.rev,
        proposerName: trade.proposer.name,
        youGet: publicSide(trade.give),
        expiresAt: trade.expiresAt,
      },
    };
  });
}

export type TradeOfferRequest = { solaris: string; items: Array<{ lot: string; quantity: number }> };

export async function proposeTradeAs(
  proposer: TradeParty,
  input: TradeOfferRequest & { idempotencyKey: string },
): Promise<Trade> {
  tradeDeps().assertEnabled();
  await limit(proposer.owner, 'trade', 10);
  if (!KEY.test(input.idempotencyKey)) throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  const id = `tr_${createHash('sha256').update(`${proposer.owner}|${input.idempotencyKey}`).digest('hex').slice(0, 32)}`;
  return guard(() => createTrade(tradeDeps(), { id, proposer, offer: input as TradeOfferInput }));
}

export async function answerTradeAs(
  partner: TradeParty,
  input: TradeOfferRequest & { code: string; rev: number },
): Promise<Trade> {
  tradeDeps().assertEnabled();
  await limit(partner.owner, 'trade', 10);
  return guard(() => answerTrade(tradeDeps(), { code: input.code, partner, offer: input, expectedRev: input.rev }));
}

export async function acceptTradeAs(
  owner: string,
  input: { id: string; rev: number; confirmLarge?: boolean },
): Promise<Trade> {
  tradeDeps().assertEnabled();
  await limit(owner, 'trade', 10);
  return guard(() =>
    acceptTrade(tradeDeps(), { owner, id: input.id, expectedRev: input.rev, confirmLarge: input.confirmLarge }),
  );
}

/** The partner's second confirmation of a large trade (#168). */
export async function confirmTradeAs(owner: string, input: { id: string; rev: number }): Promise<Trade> {
  tradeDeps().assertEnabled();
  await limit(owner, 'trade', 10);
  return guard(() => confirmLargeTrade(tradeDeps(), { owner, id: input.id, expectedRev: input.rev }));
}

/** Cancelling only gives things back, so it works even while the bank is closed. */
export async function cancelTradeAs(owner: string, input: { id: string }): Promise<Trade> {
  await limit(owner, 'trade', 10);
  return guard(() => cancelTrade(tradeDeps(), { owner, id: input.id }));
}

/** The member's recent trades, proposed or answered, newest first. Reading works while the bank is closed. */
export async function loadTrades(session: DashboardSession): Promise<BankPageTrade[]> {
  const { owner } = party(session);
  return (await listTradesAs(owner)).map((trade) => pageTrade(trade, owner));
}

/** Look up an open trade by the code its proposer shared. Tight limit, so codes cannot be guessed. */
export async function previewTrade(session: DashboardSession, code: string): Promise<TradePreview> {
  return (await previewTradeAs(party(session), code)).preview;
}

export async function proposeTrade(
  session: DashboardSession,
  input: TradeOfferRequest & { idempotencyKey: string },
): Promise<BankPageTrade> {
  const proposer = party(session);
  return pageTrade(await proposeTradeAs(proposer, input), proposer.owner);
}

export async function answerTradeFor(
  session: DashboardSession,
  input: TradeOfferRequest & { code: string; rev: number },
): Promise<BankPageTrade> {
  const partner = party(session);
  return pageTrade(await answerTradeAs(partner, input), partner.owner);
}

export async function acceptTradeFor(
  session: DashboardSession,
  input: { id: string; rev: number; confirmLarge?: boolean },
) {
  const { owner } = party(session);
  return pageTrade(await acceptTradeAs(owner, input), owner);
}

/** The partner's second confirmation of a large trade (#168). */
export async function confirmTradeFor(session: DashboardSession, input: { id: string; rev: number }) {
  const { owner } = party(session);
  return pageTrade(await confirmTradeAs(owner, input), owner);
}

/** Cancelling only gives things back, so it works even while the bank is closed. */
export async function cancelTradeFor(session: DashboardSession, input: { id: string }) {
  const { owner } = party(session);
  return pageTrade(await cancelTradeAs(owner, input), owner);
}
