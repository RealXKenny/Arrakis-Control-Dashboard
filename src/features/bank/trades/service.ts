import { MAX_TRANSFER, formatAmount, parseAmount } from '../../casino/ledger/amount';
import { MAX_ITEM_QUANTITY, bankError, isStackable, type VaultOperation, type VaultPort } from '../transfers/service';
import type { BankItem } from '../transfers/types';
import {
  TRADE_TERMINAL_STATES,
  canTradeTransition,
  tradeSolaris,
  type Trade,
  type TradeLine,
  type TradeParty,
  type TradeRole,
  type TradeSide,
  type TradeState,
} from './types';

/**
 * Player-to-player trade orchestration. Pure of I/O: everything external is a port, so the failure matrix is
 * unit-testable. Rules that must never regress:
 *  - Nothing is ever sent to the Console. Both sides trade only what is already in their bank vault, so the offline
 *    rule and the "never resend an uncertain game change" rule are kept by the ordinary deposits and withdrawals.
 *  - A side is reserved (held) in its owner's vault before the other member can rely on it, so it cannot be
 *    withdrawn, offered twice or spent elsewhere while the trade is pending.
 *  - The proposer accepts exactly the revision they reviewed; any change in between is a conflict.
 *  - Settlement and cancellation are made only of idempotent vault steps (each keyed by trade, side and line), so
 *    the recovery sweep can repeat them safely until the trade is completed or cancelled. Nothing moves twice.
 *  - What an item is comes from the giver's vault record, never from the request.
 *  - Trade holds and step keys use `t:<id>:...`; a colon cannot appear in a bank transfer id, so a member can never
 *    name a trade's reservation in a deposit or withdrawal.
 */

export type TradePort = {
  /** Store a new trade, or return the one already stored under its id. Throws CODE_TAKEN when the code is in use. */
  create(trade: Trade): Promise<{ trade: Trade; created: boolean }>;
  get(id: string): Promise<Trade | null>;
  /** The open trade a code belongs to, or null. */
  idForCode(code: string): Promise<string | null>;
  /**
   * Compare-and-set on `trade.rev`: store `trade` + `patch` in state `to` with the next revision. Throws code
   * STATE_CONFLICT when the trade moved on. `addPartner` also lists the trade for its partner.
   */
  save(trade: Trade, to: TradeState, patch?: Partial<Trade>, options?: { addPartner?: boolean }): Promise<Trade>;
  /** Ids of non-terminal trades, oldest change first, bounded. */
  listOpen(limit?: number): Promise<string[]>;
  /** A member's trades (proposed or answered), newest first. */
  listFor(owner: string, limit?: number): Promise<Trade[]>;
};

export type TradeDeps = {
  vault: VaultPort;
  trades: TradePort;
  /** The member's own vault record of a lot, or null. */
  readLot(owner: string, lot: string): Promise<BankItem | null>;
  now(): number;
  newCode(): string;
  audit(event: {
    event: string;
    outcome: 'success' | 'failure' | 'denied';
    actor?: string;
    data?: Record<string, unknown>;
  }): void;
  /** Throws FEATURE_DISABLED unless the bank is enabled. */
  assertEnabled(): void;
  /**
   * The administrator's large-trade threshold in Solaris (#168), or null when large trades need no second
   * confirmation. Optional so callers without the setting (tests, older wiring) behave as before.
   */
  largeTradeThreshold?(): Promise<string | null>;
};

/** Different lots one side may offer. */
export const MAX_TRADE_LINES = 10;
/** Trades a member may have proposed and not yet finished. */
export const MAX_ACTIVE_TRADES = 10;
/** An open or answered trade is cancelled (everything returned) once this old. */
export const TRADE_TTL_MS = 24 * 60 * 60_000;
/**
 * Lots a vault may exceed the bank's lot limit by when it receives a trade, so settlement of a trade both members
 * accepted does not stall on a nearly full bank. Deposits still refuse anything past the normal limit.
 */
export const TRADE_LOT_ALLOWANCE = MAX_TRADE_LINES * 2;
export const TRADE_CODE = /^[A-HJ-NP-Z2-9]{8}$/;
const ID = /^tr_[a-f0-9]{32}$/;
const LOT = /^[A-Za-z0-9_.:/&-]{1,200}$/;

export type TradeOfferInput = { solaris: unknown; items: Array<{ lot: unknown; quantity: unknown }> };

const errorCode = (error: unknown) => (error as { code?: string } | null)?.code;

function quantityOf(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1 || value > MAX_ITEM_QUANTITY)
    throw bankError('INVALID_REQUEST', 'Invalid quantity');
  return value;
}

function solarisOf(value: unknown): string {
  if (value === undefined || value === null || value === '' || value === '0' || value === 0) return '0';
  return formatAmount(parseAmount(value, MAX_TRANSFER));
}

/** Validate one side against the giver's own vault. Item descriptions come from the vault, never the request. */
async function buildSide(deps: TradeDeps, owner: string, input: TradeOfferInput): Promise<TradeSide> {
  if (!Array.isArray(input.items) || input.items.length > MAX_TRADE_LINES)
    throw bankError('INVALID_REQUEST', 'Too many items');
  const solaris = solarisOf(input.solaris);
  const seen = new Set<string>();
  const items: TradeLine[] = [];
  for (const line of input.items) {
    if (typeof line.lot !== 'string' || !LOT.test(line.lot) || seen.has(line.lot))
      throw bankError('INVALID_REQUEST', 'Invalid item');
    seen.add(line.lot);
    const quantity = quantityOf(line.quantity);
    const item = await deps.readLot(owner, line.lot);
    if (!item) throw bankError('LOT_NOT_FOUND', 'That item is no longer in your bank');
    if (!isStackable(item) && quantity !== 1) throw bankError('INVALID_REQUEST', 'Gear is traded one piece at a time');
    items.push({ lot: line.lot, item, quantity });
  }
  return { solaris, items };
}

const isEmpty = (side: TradeSide | null) => !side || (side.solaris === '0' && side.items.length === 0);

/** Proposer's reservations are tagged `a`; each partner answer gets its own tag, so an abandoned answer never collides. */
const proposerTag = 'a';
const partnerTag = (trade: Trade) => `b${trade.attempt}`;
const hold = (trade: Trade, tag: string, index: number | 's') => `t:${trade.id}:${tag}:${index}`;
const stepKey = (trade: Trade, tag: string, what: string, index: number | 's') =>
  `t:${trade.id}:${tag}:${what}:${index}`;

async function reserveSide(deps: TradeDeps, owner: string, trade: Trade, tag: string, side: TradeSide) {
  if (side.solaris !== '0')
    await deps.vault.apply(owner, {
      type: 'reserve_solaris',
      key: stepKey(trade, tag, 'reserve', 's'),
      holdId: hold(trade, tag, 's'),
      amount: BigInt(side.solaris),
    });
  for (const [index, line] of side.items.entries())
    await deps.vault.apply(owner, {
      type: 'reserve_item',
      key: stepKey(trade, tag, 'reserve', index),
      holdId: hold(trade, tag, index),
      lot: line.lot,
      quantity: line.quantity,
    });
}

/** Return a side's reservations. Idempotent; a reservation that was never made is skipped. */
async function releaseSide(deps: TradeDeps, owner: string, trade: Trade, tag: string, side: TradeSide) {
  const release = async (index: number | 's') => {
    try {
      await deps.vault.apply(owner, {
        type: 'release',
        key: stepKey(trade, tag, 'release', index),
        holdId: hold(trade, tag, index),
      });
    } catch (error) {
      if (errorCode(error) !== 'HOLD_NOT_FOUND') throw error;
    }
  };
  if (side.solaris !== '0') await release('s');
  for (const index of side.items.keys()) await release(index);
}

/**
 * Move one side to the other member: credit the receiver, then spend the giver's reservation. Both steps are
 * idempotent, so a repeat after a crash finishes the side without moving anything twice.
 */
async function deliverSide(
  deps: TradeDeps,
  trade: Trade,
  tag: string,
  side: TradeSide,
  from: TradeParty,
  to: TradeParty,
) {
  // A repeat returns early on the step marker, so a missing hold here is never a repeat and is left to throw.
  const finalize = (index: number | 's') =>
    deps.vault.apply(from.owner, {
      type: 'finalize',
      key: stepKey(trade, tag, 'finalize', index),
      holdId: hold(trade, tag, index),
    });
  if (side.solaris !== '0') {
    await deps.vault.apply(to.owner, {
      type: 'credit_solaris',
      key: stepKey(trade, tag, 'credit', 's'),
      amount: BigInt(side.solaris),
    });
    await finalize('s');
  }
  for (const [index, line] of side.items.entries()) {
    const op: VaultOperation = {
      type: 'credit_item',
      key: stepKey(trade, tag, 'credit', index),
      lot: line.lot,
      item: line.item,
      quantity: line.quantity,
      allowance: TRADE_LOT_ALLOWANCE,
    };
    await deps.vault.apply(to.owner, op);
    await finalize(index);
  }
}

const summary = (side: TradeSide | null) =>
  side
    ? {
        solaris: side.solaris,
        items: side.items.map((line) => ({ templateId: line.item.templateId, quantity: line.quantity })),
      }
    : null;

async function move(deps: TradeDeps, trade: Trade, to: TradeState, patch: Partial<Trade> = {}, addPartner = false) {
  if (!canTradeTransition(trade.state, to)) throw bankError('INVALID_TRANSITION', `${trade.state} -> ${to}`);
  return deps.trades.save(trade, to, { ...patch, updatedAt: deps.now() }, { addPartner });
}

/** Finish a trade in `settling`. Safe to repeat. Leaves it in `settling` (with a note) while a vault cannot take it. */
async function settle(deps: TradeDeps, trade: Trade): Promise<Trade> {
  try {
    await deliverSide(deps, trade, proposerTag, trade.give, trade.proposer, trade.partner!);
    await deliverSide(deps, trade, partnerTag(trade), trade.take!, trade.partner!, trade.proposer);
  } catch (error) {
    const code = errorCode(error);
    if (code !== 'VAULT_FULL' && code !== 'BALANCE_LIMIT') throw error;
    // Dev note: the spice must flow, but not into a bank with no room. The sweep tries again later.
    if (trade.waitingOn === code) return trade;
    return move(deps, trade, 'settling', { waitingOn: code });
  }
  const done = await move(deps, trade, 'completed', { waitingOn: undefined });
  deps.audit({
    event: 'bank.trade.completed',
    outcome: 'success',
    actor: trade.proposer.owner,
    data: { id: trade.id, partner: trade.partner!.owner, give: summary(trade.give), take: summary(trade.take) },
  });
  return done;
}

/** Return everything reserved and close the trade. Safe to repeat. */
async function finishCancel(deps: TradeDeps, trade: Trade): Promise<Trade> {
  await releaseSide(deps, trade.proposer.owner, trade, proposerTag, trade.give);
  if (trade.partner && trade.take) await releaseSide(deps, trade.partner.owner, trade, partnerTag(trade), trade.take);
  const done = await move(deps, trade, 'cancelled');
  deps.audit({
    event: 'bank.trade.cancelled',
    outcome: 'success',
    actor: trade.proposer.owner,
    data: { id: trade.id, by: trade.cancelledBy ?? 'system', code: trade.failureCode ?? null },
  });
  return done;
}

async function cancel(
  deps: TradeDeps,
  trade: Trade,
  by: NonNullable<Trade['cancelledBy']>,
  failureCode?: string,
): Promise<Trade> {
  const cancelling = await move(deps, trade, 'cancelling', {
    cancelledBy: by,
    ...(failureCode ? { failureCode } : {}),
  });
  return finishCancel(deps, cancelling);
}

const expired = (deps: TradeDeps, trade: Trade) => deps.now() >= trade.expiresAt;

/**
 * Propose a trade: reserve what the proposer gives and open it for a partner with a one-time code. `id` is derived by
 * the caller from the session owner and an idempotency key, so a retried request returns the same trade.
 */
export async function createTrade(
  deps: TradeDeps,
  input: { id: string; proposer: TradeParty; offer: TradeOfferInput },
): Promise<Trade> {
  deps.assertEnabled();
  if (!ID.test(input.id)) throw bankError('INVALID_REQUEST', 'Invalid trade');
  const existing = await deps.trades.get(input.id);
  if (existing) {
    if (existing.proposer.owner !== input.proposer.owner) throw bankError('IDEMPOTENCY_CONFLICT', 'Key reused');
    return existing;
  }
  const give = await buildSide(deps, input.proposer.owner, input.offer);
  const active = (await deps.trades.listFor(input.proposer.owner, 50)).filter(
    (trade) => trade.proposer.owner === input.proposer.owner && !TRADE_TERMINAL_STATES.has(trade.state),
  );
  if (active.length >= MAX_ACTIVE_TRADES) throw bankError('TOO_MANY_TRADES', 'Too many open trades');
  const now = deps.now();
  let stored: { trade: Trade; created: boolean } | null = null;
  for (let attempt = 0; attempt < 5 && !stored; attempt += 1) {
    try {
      stored = await deps.trades.create({
        id: input.id,
        code: deps.newCode(),
        rev: 1,
        proposer: input.proposer,
        give,
        partner: null,
        take: null,
        attempt: 0,
        state: 'offering',
        createdAt: now,
        updatedAt: now,
        expiresAt: now + TRADE_TTL_MS,
      });
    } catch (error) {
      if (errorCode(error) !== 'CODE_TAKEN') throw error;
    }
  }
  if (!stored) throw new Error('Could not pick a free trade code');
  if (!stored.created) return stored.trade;
  const trade = stored.trade;
  try {
    await reserveSide(deps, trade.proposer.owner, trade, proposerTag, trade.give);
  } catch (error) {
    const code = errorCode(error);
    if (code === 'INSUFFICIENT_FUNDS' || code === 'LOT_NOT_FOUND') {
      await cancel(deps, trade, 'system', 'INSUFFICIENT_BANK_FUNDS');
      throw bankError('INSUFFICIENT_BANK_FUNDS', 'Not enough of that in your bank');
    }
    throw error; // the sweep cancels a trade stuck in `offering` and returns what was reserved
  }
  let open: Trade;
  try {
    open = await move(deps, trade, 'open');
  } catch (error) {
    // Someone (the sweep) cancelled it meanwhile; they may have released before our reservations landed.
    if (errorCode(error) === 'STATE_CONFLICT')
      await releaseSide(deps, trade.proposer.owner, trade, proposerTag, trade.give);
    throw error;
  }
  deps.audit({
    event: 'bank.trade.created',
    outcome: 'success',
    actor: trade.proposer.owner,
    data: { id: trade.id, give: summary(trade.give) },
  });
  return open;
}

/** The open trade behind a code, for a member deciding whether to answer it. Never the member's own. */
export async function findTradeByCode(deps: TradeDeps, owner: string, code: string): Promise<Trade> {
  const normalized = code.trim().toUpperCase();
  if (!TRADE_CODE.test(normalized)) throw bankError('TRADE_NOT_FOUND', 'Unknown code');
  const id = await deps.trades.idForCode(normalized);
  const trade = id ? await deps.trades.get(id) : null;
  if (!trade || trade.code !== normalized) throw bankError('TRADE_NOT_FOUND', 'Unknown code');
  if (trade.proposer.owner === owner) throw bankError('TRADE_OWN', 'That is your own trade');
  if (trade.partner?.owner === owner && trade.state !== 'open') return trade;
  if (trade.state !== 'open' || expired(deps, trade)) throw bankError('TRADE_NOT_FOUND', 'Unknown code');
  return trade;
}

/**
 * Answer an open trade: claim it, reserve what the partner gives, and hand it back to the proposer to accept. The
 * partner has seen the proposer's side (it cannot change once open), so answering is the partner's confirmation.
 */
export async function answerTrade(
  deps: TradeDeps,
  input: { code: string; partner: TradeParty; offer: TradeOfferInput; expectedRev: number },
): Promise<Trade> {
  deps.assertEnabled();
  const trade = await findTradeByCode(deps, input.partner.owner, input.code);
  if (trade.partner?.owner === input.partner.owner) return trade; // a retried answer: report where it is
  if (trade.rev !== input.expectedRev) throw bankError('STATE_CONFLICT', 'The trade changed');
  const take = await buildSide(deps, input.partner.owner, input.offer);
  if (isEmpty(trade.give) && isEmpty(take)) throw bankError('TRADE_EMPTY', 'Nothing to trade');
  // #168: the threshold in force when the deal is complete decides, and the trade keeps it.
  const threshold = deps.largeTradeThreshold ? await deps.largeTradeThreshold() : null;
  const large = threshold !== null && tradeSolaris(trade.give, take) >= BigInt(threshold) ? { threshold } : undefined;
  const claimed = await move(
    deps,
    trade,
    'answering',
    { partner: input.partner, take, attempt: trade.attempt + 1, large },
    true,
  );
  try {
    await reserveSide(deps, input.partner.owner, claimed, partnerTag(claimed), take);
  } catch (error) {
    const code = errorCode(error);
    if (code !== 'INSUFFICIENT_FUNDS' && code !== 'LOT_NOT_FOUND') throw error; // the sweep reopens it
    await releaseSide(deps, input.partner.owner, claimed, partnerTag(claimed), take);
    await move(deps, claimed, 'open', { partner: null, take: null, large: undefined }).catch(() => undefined);
    throw bankError('INSUFFICIENT_BANK_FUNDS', 'Not enough of that in your bank');
  }
  let answered: Trade;
  try {
    answered = await move(deps, claimed, 'answered');
  } catch (error) {
    if (errorCode(error) === 'STATE_CONFLICT')
      await releaseSide(deps, input.partner.owner, claimed, partnerTag(claimed), take);
    throw error;
  }
  deps.audit({
    event: 'bank.trade.answered',
    outcome: 'success',
    actor: input.partner.owner,
    data: { id: trade.id, take: summary(take) },
  });
  return answered;
}

async function ownTrade(deps: TradeDeps, owner: string, id: string): Promise<{ trade: Trade; role: TradeRole }> {
  if (!ID.test(id)) throw bankError('TRADE_NOT_FOUND', 'Unknown trade');
  const trade = await deps.trades.get(id);
  if (trade?.proposer.owner === owner) return { trade, role: 'proposer' };
  if (trade?.partner?.owner === owner) return { trade, role: 'partner' };
  throw bankError('TRADE_NOT_FOUND', 'Unknown trade');
}

/**
 * The partner's second confirmation of a large trade (#168), after seeing both sides again. Names the revision they
 * reviewed, like accepting. Repeating it is harmless.
 */
export async function confirmLargeTrade(
  deps: TradeDeps,
  input: { owner: string; id: string; expectedRev: number },
): Promise<Trade> {
  deps.assertEnabled();
  const { trade, role } = await ownTrade(deps, input.owner, input.id);
  if (role !== 'partner' || !trade.large) throw bankError('TRADE_NOT_FOUND', 'Unknown trade');
  if (trade.state !== 'answered') throw bankError('STATE_CONFLICT', 'The trade changed');
  if (trade.large.partnerConfirmedAt !== undefined) return trade;
  if (trade.rev !== input.expectedRev) throw bankError('STATE_CONFLICT', 'The trade changed');
  if (expired(deps, trade)) {
    await cancel(deps, trade, 'expired');
    throw bankError('TRADE_EXPIRED', 'The trade expired');
  }
  const confirmed = await move(deps, trade, 'answered', {
    large: { ...trade.large, partnerConfirmedAt: deps.now() },
  });
  deps.audit({
    event: 'bank.trade.large_confirmed',
    outcome: 'success',
    actor: input.owner,
    data: { id: trade.id, role: 'partner', solaris: tradeSolaris(trade.give, trade.take).toString() },
  });
  return confirmed;
}

/**
 * The proposer accepts exactly the revision they reviewed; then both sides move. A large trade (#168) needs the
 * partner's second confirmation first, and the proposer's accept must be their own second confirmation
 * (`confirmLarge`), which the page sends only from the large-trade summary.
 */
export async function acceptTrade(
  deps: TradeDeps,
  input: { owner: string; id: string; expectedRev: number; confirmLarge?: boolean },
): Promise<Trade> {
  deps.assertEnabled();
  const { trade, role } = await ownTrade(deps, input.owner, input.id);
  if (role !== 'proposer') throw bankError('TRADE_NOT_FOUND', 'Unknown trade');
  if (trade.state === 'settling') return settle(deps, trade);
  if (trade.state === 'completed') return trade;
  if (trade.state !== 'answered' || trade.rev !== input.expectedRev)
    throw bankError('STATE_CONFLICT', 'The trade changed');
  if (expired(deps, trade)) {
    await cancel(deps, trade, 'expired');
    throw bankError('TRADE_EXPIRED', 'The trade expired');
  }
  if (trade.large) {
    if (trade.large.partnerConfirmedAt === undefined)
      throw bankError('TRADE_AWAITING_CONFIRMATION', 'The other player has not confirmed yet');
    if (input.confirmLarge !== true) throw bankError('TRADE_CONFIRM_REQUIRED', 'Confirm the large trade');
    deps.audit({
      event: 'bank.trade.large_confirmed',
      outcome: 'success',
      actor: input.owner,
      data: { id: trade.id, role: 'proposer', solaris: tradeSolaris(trade.give, trade.take).toString() },
    });
  }
  return settle(deps, await move(deps, trade, 'settling'));
}

/** Either member backs out before the trade is accepted. Everything reserved goes back to its owner's bank. */
export async function cancelTrade(deps: TradeDeps, input: { owner: string; id: string }): Promise<Trade> {
  const { trade, role } = await ownTrade(deps, input.owner, input.id);
  if (trade.state === 'cancelled') return trade;
  if (trade.state === 'cancelling') return finishCancel(deps, trade);
  if (role === 'partner' && trade.state !== 'answered') throw bankError('STATE_CONFLICT', 'The trade changed');
  if (!['open', 'answering', 'answered'].includes(trade.state))
    throw bankError('NOT_CANCELLABLE', 'This trade can no longer be cancelled');
  return cancel(deps, trade, role);
}

/**
 * Recovery sweep, started by page reads:
 *  - settling / cancelling: repeat the idempotent steps until done;
 *  - offering or answering left behind by a request that died: cancel, or reopen for another partner;
 *  - open or answered past the deadline: cancel and return everything.
 */
export async function recoverTrades(
  deps: TradeDeps,
  staleMs = 120_000,
): Promise<{ settled: number; cancelled: number; reopened: number; failed: number }> {
  const result = { settled: 0, cancelled: 0, reopened: 0, failed: 0 };
  const ids = await deps.trades.listOpen(500);
  for (const id of ids) {
    let trade: Trade | null = null;
    try {
      trade = await deps.trades.get(id);
      if (!trade || TRADE_TERMINAL_STATES.has(trade.state)) continue;
      const stale = deps.now() - trade.updatedAt >= staleMs;
      if (trade.state === 'settling') {
        if ((await settle(deps, trade)).state === 'completed') result.settled += 1;
      } else if (trade.state === 'cancelling') {
        await finishCancel(deps, trade);
        result.cancelled += 1;
      } else if (trade.state === 'offering' && stale) {
        await cancel(deps, trade, 'system', 'INTERRUPTED');
        result.cancelled += 1;
      } else if (trade.state === 'answering' && stale) {
        const reopened = await move(deps, trade, 'open', { partner: null, take: null, large: undefined });
        await releaseSide(deps, trade.partner!.owner, trade, partnerTag(trade), trade.take!);
        result.reopened += 1;
        if (expired(deps, reopened)) {
          await cancel(deps, reopened, 'expired');
          result.cancelled += 1;
        }
      } else if ((trade.state === 'open' || trade.state === 'answered') && expired(deps, trade)) {
        await cancel(deps, trade, 'expired');
        result.cancelled += 1;
      }
    } catch (error) {
      if (errorCode(error) === 'STATE_CONFLICT') continue;
      result.failed += 1;
      deps.audit({
        event: 'bank.trade.recovery_failed',
        outcome: 'failure',
        actor: trade?.proposer.owner,
        data: { id, state: trade?.state ?? 'unknown' },
      });
    }
  }
  return result;
}
