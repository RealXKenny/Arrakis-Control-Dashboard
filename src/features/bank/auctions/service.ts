import { MAX_TRANSFER, formatAmount, parseAmount } from '../../casino/ledger/amount';
import { MAX_ITEM_QUANTITY, bankError, isStackable, type VaultPort } from '../transfers/service';
import type { BankItem } from '../transfers/types';
import {
  AUCTION_TERMINAL_STATES,
  canAuctionTransition,
  type Auction,
  type AuctionBid,
  type AuctionParty,
  type AuctionState,
} from './types';

/**
 * Bank auction orchestration (#147). Pure of I/O: everything external is a port, so the failure matrix is
 * unit-testable. Rules that must never regress:
 *  - Nothing is ever sent to the Console; the item and the Solaris only move between bank vaults.
 *  - The item is reserved in the seller's vault before anyone can bid, and every bid's Solaris is reserved in the
 *    bidder's vault before the bid is recorded, so neither can be withdrawn or spent elsewhere while it counts.
 *  - A bid is recorded only by a compare-and-set on the auction's revision. A bid that loses the race gives its
 *    reservation back at once, and a beaten bid's reservation goes back to its bidder (and again from the sweep).
 *  - Settlement and closing are made only of idempotent vault steps keyed by auction and bid, so the worker can repeat
 *    them until the auction is sold or closed. Nothing moves twice.
 *  - What the item is comes from the seller's vault record, never from the request.
 *  - Auction holds and step keys use `a:<id>:...`; a colon cannot appear in a bank transfer id, so a member can never
 *    name an auction's reservation in a deposit or withdrawal.
 */

export type AuctionPort = {
  /** Store a new auction, or return the one already stored under its id. */
  create(auction: Auction): Promise<{ auction: Auction; created: boolean }>;
  get(id: string): Promise<Auction | null>;
  /**
   * Compare-and-set on `auction.rev`: store it + `patch` in state `to` with the next revision. Throws STATE_CONFLICT
   * when the auction moved on. `listFor` also adds the auction to that account's list (a new bidder).
   */
  save(auction: Auction, to: AuctionState, patch?: Partial<Auction>, options?: { listFor?: string }): Promise<Auction>;
  /** Ids of auctions that are not finished, soonest end first, bounded. */
  listOpen(limit?: number): Promise<string[]>;
  /** Auctions an account listed or bid on, newest first. */
  listFor(owner: string, limit?: number): Promise<Auction[]>;
};

export type AuctionDeps = {
  vault: VaultPort;
  auctions: AuctionPort;
  readLot(owner: string, lot: string): Promise<BankItem | null>;
  now(): number;
  /** A fresh random token (hex), used to make every bid's reservation unique. */
  nonce(): string;
  audit(event: {
    event: string;
    outcome: 'success' | 'failure' | 'denied';
    actor?: string;
    data?: Record<string, unknown>;
  }): void;
  /** Throws FEATURE_DISABLED unless the bank is enabled. */
  assertEnabled(): void;
};

/** Auctions one member may have running (listing or open) at once. */
export const MAX_ACTIVE_AUCTIONS = 5;
/** Bids one auction takes; a cap keeps the record (and its list of beaten bids to release) bounded. */
export const MAX_BIDS = 100;
export const MIN_DURATION_MS = 60 * 60_000;
export const MAX_DURATION_MS = 7 * 24 * 60 * 60_000;
/**
 * Lots a winner's vault may exceed the bank's lot limit by when it receives an auction item, so a sale the winner paid
 * for does not stall on a nearly full bank. Deposits still refuse anything past the normal limit.
 */
export const AUCTION_LOT_ALLOWANCE = 20;
const ID = /^au_[a-f0-9]{32}$/;
const LOT = /^[A-Za-z0-9_.:/&-]{1,200}$/;

const errorCode = (error: unknown) => (error as { code?: string } | null)?.code;

/**
 * The lowest bid that beats `auction` now: the minimum bid while nobody has bid, then the current bid plus 5%
 * (rounded up, at least 1 Solaris), so a race of one-Solaris raises cannot drag an auction out.
 */
export function nextMinimumBid(auction: Pick<Auction, 'bid' | 'minBid'>): bigint {
  if (!auction.bid) return BigInt(auction.minBid);
  const current = BigInt(auction.bid.amount);
  const step = (current + 19n) / 20n;
  return current + (step > 0n ? step : 1n);
}

const itemHold = (auction: Auction) => `a:${auction.id}:item`;
const step = (auction: Auction, what: string) => `a:${auction.id}:${what}`;

async function move(
  deps: AuctionDeps,
  auction: Auction,
  to: AuctionState,
  patch: Partial<Auction> = {},
  listFor?: string,
) {
  if (!canAuctionTransition(auction.state, to)) throw bankError('INVALID_TRANSITION', `${auction.state} -> ${to}`);
  return deps.auctions.save(auction, to, { ...patch, updatedAt: deps.now() }, listFor ? { listFor } : {});
}

async function releaseHold(deps: AuctionDeps, owner: string, holdId: string, key: string) {
  try {
    await deps.vault.apply(owner, { type: 'release', key, holdId });
  } catch (error) {
    if (errorCode(error) !== 'HOLD_NOT_FOUND') throw error;
  }
}

/** Give every beaten bid's Solaris back. Idempotent; a hold that is already gone is skipped. */
async function releaseOutbid(deps: AuctionDeps, auction: Auction) {
  for (const { owner, hold } of auction.outbid) await releaseHold(deps, owner, hold, `${hold}:release`);
}

const summary = (auction: Auction) => ({
  id: auction.id,
  templateId: auction.item.templateId,
  quantity: auction.quantity,
  minBid: auction.minBid,
});

/**
 * Finish a sold auction: the winner gets the item, the seller the winning Solaris, beaten bids go back. Safe to
 * repeat. Stays in `settling` (with a note) while a vault cannot take its part yet.
 */
async function settle(deps: AuctionDeps, auction: Auction): Promise<Auction> {
  const bid = auction.bid!;
  // Every move takes before it gives (finalize a reservation, then credit the other side), so a reservation that is
  // somehow missing stops settlement before anything is created. Each step is idempotent, so a repeat resumes.
  try {
    await deps.vault.apply(bid.bidder.owner, { type: 'finalize', key: `${bid.hold}:finalize`, holdId: bid.hold });
    await deps.vault.apply(auction.seller.owner, {
      type: 'credit_solaris',
      key: step(auction, 'deliver:solaris'),
      amount: BigInt(bid.amount),
    });
    await deps.vault.apply(auction.seller.owner, {
      type: 'finalize',
      key: step(auction, 'finalize:item'),
      holdId: itemHold(auction),
    });
    await deps.vault.apply(bid.bidder.owner, {
      type: 'credit_item',
      key: step(auction, 'deliver:item'),
      lot: auction.lot,
      item: auction.item,
      quantity: auction.quantity,
      allowance: AUCTION_LOT_ALLOWANCE,
    });
    await releaseOutbid(deps, auction);
  } catch (error) {
    const code = errorCode(error);
    if (code !== 'VAULT_FULL' && code !== 'BALANCE_LIMIT') throw error;
    // Dev note: going once, going twice... going again in a minute, once the bank has room.
    if (auction.waitingOn === code) return auction;
    return move(deps, auction, 'settling', { waitingOn: code });
  }
  const sold = await move(deps, auction, 'sold', { waitingOn: undefined });
  deps.audit({
    event: 'bank.auction.sold',
    outcome: 'success',
    actor: auction.seller.owner,
    data: { ...summary(auction), winner: bid.bidder.owner, amount: bid.amount, bids: auction.bids },
  });
  return sold;
}

/** Give the item and every bid back and close the auction without a sale. Safe to repeat. */
async function finishClose(deps: AuctionDeps, auction: Auction): Promise<Auction> {
  await releaseHold(deps, auction.seller.owner, itemHold(auction), step(auction, 'item:release'));
  await releaseOutbid(deps, auction);
  const closed = await move(deps, auction, 'closed');
  deps.audit({
    event: 'bank.auction.closed',
    outcome: 'success',
    actor: auction.seller.owner,
    data: { id: auction.id, by: auction.closedBy ?? 'system', code: auction.failureCode ?? null },
  });
  return closed;
}

async function close(deps: AuctionDeps, auction: Auction, by: NonNullable<Auction['closedBy']>, failureCode?: string) {
  const closing = await move(deps, auction, 'closing', { closedBy: by, ...(failureCode ? { failureCode } : {}) });
  return finishClose(deps, closing);
}

/** End an auction whose time ran out: settle it when someone bid, otherwise give the item back. */
async function end(deps: AuctionDeps, auction: Auction): Promise<Auction> {
  if (auction.bid) return settle(deps, await move(deps, auction, 'settling'));
  return close(deps, auction, 'expired');
}

export type AuctionListingInput = { lot: unknown; quantity: unknown; minBid: unknown; durationMs: unknown };

/**
 * List units of one bank lot for auction. `id` is derived by the caller from the session owner and an idempotency key,
 * so a retried request returns the same auction. The item description comes from the seller's own vault.
 */
export async function createAuction(
  deps: AuctionDeps,
  input: { id: string; seller: AuctionParty; listing: AuctionListingInput },
): Promise<Auction> {
  deps.assertEnabled();
  if (!ID.test(input.id)) throw bankError('INVALID_REQUEST', 'Invalid auction');
  const existing = await deps.auctions.get(input.id);
  if (existing) {
    if (existing.seller.owner !== input.seller.owner) throw bankError('IDEMPOTENCY_CONFLICT', 'Key reused');
    return existing;
  }
  const { lot, quantity, minBid, durationMs } = input.listing;
  if (typeof lot !== 'string' || !LOT.test(lot)) throw bankError('INVALID_REQUEST', 'Invalid item');
  if (typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > MAX_ITEM_QUANTITY)
    throw bankError('INVALID_REQUEST', 'Invalid quantity');
  if (
    typeof durationMs !== 'number' ||
    !Number.isSafeInteger(durationMs) ||
    durationMs < MIN_DURATION_MS ||
    durationMs > MAX_DURATION_MS
  )
    throw bankError('INVALID_REQUEST', 'Invalid duration');
  const minimum = parseAmount(minBid, MAX_TRANSFER);
  if (minimum < 1n) throw bankError('INVALID_REQUEST', 'Invalid minimum bid');
  const item = await deps.readLot(input.seller.owner, lot);
  if (!item) throw bankError('LOT_NOT_FOUND', 'That item is no longer in your bank');
  if (!isStackable(item) && quantity !== 1) throw bankError('INVALID_REQUEST', 'Gear is auctioned one piece at a time');
  const running = (await deps.auctions.listFor(input.seller.owner, 50)).filter(
    (auction) =>
      auction.seller.owner === input.seller.owner && (auction.state === 'listing' || auction.state === 'open'),
  );
  if (running.length >= MAX_ACTIVE_AUCTIONS) throw bankError('TOO_MANY_AUCTIONS', 'Too many running auctions');
  const now = deps.now();
  const stored = await deps.auctions.create({
    id: input.id,
    rev: 1,
    seller: input.seller,
    lot,
    item,
    quantity,
    minBid: formatAmount(minimum),
    state: 'listing',
    createdAt: now,
    updatedAt: now,
    endsAt: now + durationMs,
    bid: null,
    bids: 0,
    outbid: [],
  });
  if (!stored.created) return stored.auction;
  const auction = stored.auction;
  try {
    await deps.vault.apply(auction.seller.owner, {
      type: 'reserve_item',
      key: step(auction, 'item:reserve'),
      holdId: itemHold(auction),
      lot: auction.lot,
      quantity: auction.quantity,
    });
  } catch (error) {
    const code = errorCode(error);
    if (code === 'INSUFFICIENT_FUNDS' || code === 'LOT_NOT_FOUND') {
      await close(deps, auction, 'system', 'INSUFFICIENT_BANK_FUNDS');
      throw bankError('INSUFFICIENT_BANK_FUNDS', 'Not enough of that in your bank');
    }
    throw error; // the worker closes an auction stuck in `listing` and returns what was reserved
  }
  let open: Auction;
  try {
    open = await move(deps, auction, 'open');
  } catch (error) {
    // The worker closed it meanwhile; it may have released before our reservation landed.
    if (errorCode(error) === 'STATE_CONFLICT')
      await releaseHold(deps, auction.seller.owner, itemHold(auction), step(auction, 'item:release'));
    throw error;
  }
  deps.audit({ event: 'bank.auction.listed', outcome: 'success', actor: auction.seller.owner, data: summary(auction) });
  return open;
}

/**
 * Bid on an open auction. The bidder names the amount and the revision they looked at; the Solaris is reserved in their
 * vault first, then the bid is recorded by compare-and-set. When the record changed meanwhile (another bid, the end),
 * the reservation goes straight back and the bidder is asked to look again. A member raising their own winning bid
 * reserves the new amount in full and gets the old reservation back right after.
 */
export async function placeBid(
  deps: AuctionDeps,
  input: { id: string; bidder: AuctionParty; amount: unknown; expectedRev: number },
): Promise<Auction> {
  deps.assertEnabled();
  if (!ID.test(input.id)) throw bankError('AUCTION_NOT_FOUND', 'Unknown auction');
  const auction = await deps.auctions.get(input.id);
  if (!auction) throw bankError('AUCTION_NOT_FOUND', 'Unknown auction');
  if (auction.seller.owner === input.bidder.owner) throw bankError('AUCTION_OWN', 'That is your own auction');
  if (auction.state !== 'open' || deps.now() >= auction.endsAt) throw bankError('AUCTION_ENDED', 'Auction ended');
  if (auction.rev !== input.expectedRev) throw bankError('STATE_CONFLICT', 'The auction changed');
  if (auction.bids >= MAX_BIDS) throw bankError('AUCTION_FULL', 'Too many bids');
  const amount = parseAmount(input.amount, MAX_TRANSFER);
  if (amount < nextMinimumBid(auction)) throw bankError('BID_TOO_LOW', 'Bid too low');
  const seq = auction.bids + 1;
  // Every attempt reserves under its own random hold, so a racing duplicate never shares (or releases) another
  // attempt's reservation.
  const holdId = `a:${auction.id}:b${seq}:${deps.nonce()}`;
  try {
    await deps.vault.apply(input.bidder.owner, {
      type: 'reserve_solaris',
      key: `${holdId}:reserve`,
      holdId,
      amount,
    });
  } catch (error) {
    if (errorCode(error) === 'INSUFFICIENT_FUNDS')
      throw bankError('INSUFFICIENT_BANK_FUNDS', 'Not enough Solaris in your bank');
    throw error;
  }
  const bid: AuctionBid = { bidder: input.bidder, amount: formatAmount(amount), seq, hold: holdId, at: deps.now() };
  const outbid = auction.bid
    ? [...auction.outbid, { owner: auction.bid.bidder.owner, hold: auction.bid.hold }]
    : auction.outbid;
  let saved: Auction;
  try {
    saved = await move(deps, auction, 'open', { bid, bids: seq, outbid }, input.bidder.owner);
  } catch (error) {
    // Lost the race (another bid, the end, a withdrawal): this attempt's own reservation goes straight back. After an
    // unclear failure the save may still have landed, so release only when the stored bid is not this attempt's.
    const recorded =
      errorCode(error) !== 'STATE_CONFLICT' &&
      (await deps.auctions.get(auction.id).catch(() => null))?.bid?.hold === holdId;
    if (!recorded) await releaseHold(deps, input.bidder.owner, holdId, `${holdId}:release`).catch(() => undefined);
    throw error;
  }
  if (auction.bid)
    // The worker releases beaten bids again until the auction ends, so a failure here is only a delay.
    await releaseHold(deps, auction.bid.bidder.owner, auction.bid.hold, `${auction.bid.hold}:release`).catch(
      () => undefined,
    );
  deps.audit({
    event: 'bank.auction.bid',
    outcome: 'success',
    actor: input.bidder.owner,
    data: { id: auction.id, amount: bid.amount, seq },
  });
  return saved;
}

/** The seller withdraws an auction nobody has bid on yet. The item goes back to their bank. */
export async function withdrawAuction(deps: AuctionDeps, input: { owner: string; id: string }): Promise<Auction> {
  if (!ID.test(input.id)) throw bankError('AUCTION_NOT_FOUND', 'Unknown auction');
  const auction = await deps.auctions.get(input.id);
  if (!auction || auction.seller.owner !== input.owner) throw bankError('AUCTION_NOT_FOUND', 'Unknown auction');
  if (auction.state === 'closed') return auction;
  if (auction.state === 'closing') return finishClose(deps, auction);
  if (auction.state !== 'open' || auction.bid) throw bankError('AUCTION_HAS_BIDS', 'Someone has already bid');
  return close(deps, auction, 'seller');
}

/**
 * Worker sweep: ends auctions whose time ran out, finishes settling and closing ones, closes listings left behind by a
 * request that died, and gives beaten bids back. Every step is idempotent, so a repeat is harmless.
 */
export async function tickAuctions(
  deps: AuctionDeps,
  staleMs = 120_000,
): Promise<{ sold: number; closed: number; waiting: number; failed: number }> {
  const result = { sold: 0, closed: 0, waiting: 0, failed: 0 };
  for (const id of await deps.auctions.listOpen(500)) {
    let auction: Auction | null = null;
    try {
      auction = await deps.auctions.get(id);
      if (!auction || AUCTION_TERMINAL_STATES.has(auction.state)) continue;
      let after: Auction | null = null;
      if (auction.state === 'settling') after = await settle(deps, auction);
      else if (auction.state === 'closing') after = await finishClose(deps, auction);
      else if (auction.state === 'listing' && deps.now() - auction.updatedAt >= staleMs)
        after = await close(deps, auction, 'system', 'INTERRUPTED');
      else if (auction.state === 'open' && deps.now() >= auction.endsAt) after = await end(deps, auction);
      else if (auction.state === 'open' && auction.outbid.length) await releaseOutbid(deps, auction);
      if (after?.state === 'sold') result.sold += 1;
      else if (after?.state === 'closed') result.closed += 1;
      else if (after?.state === 'settling') result.waiting += 1;
    } catch (error) {
      if (errorCode(error) === 'STATE_CONFLICT') continue;
      result.failed += 1;
      deps.audit({
        event: 'bank.auction.recovery_failed',
        outcome: 'failure',
        actor: auction?.seller.owner,
        data: { id, state: auction?.state ?? 'unknown' },
      });
    }
  }
  return result;
}
