import '../../../lib/assert-server';
import { createHash, randomBytes } from 'node:crypto';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import type { DashboardSession } from '../../auth/server/session-store';
import {
  createAuction,
  nextMinimumBid,
  placeBid,
  tickAuctions,
  withdrawAuction,
  type AuctionDeps,
} from '../auctions/service';
import type { Auction } from '../auctions/types';
import type { PublicAuction } from '../contracts';
import { auctionStore } from './auction-store';
import { bankDeps, publicItem, toBankError } from './service';
import { party } from './trade-service';
import { readLot } from './vault-store';

/**
 * Bank auctions for the signed-in member (#147). The account comes only from the verified session; requests name
 * their own bank lot, an amount, an auction id and the revision they looked at. The `bank-auctions` worker ends
 * auctions on time and finishes interrupted settlements (`tickAuctionsNow`).
 */

const KEY = /^[A-Za-z0-9_.-]{8,64}$/;
/** Open auctions the board shows at once (soonest end first). */
const BOARD = 50;

export function auctionDeps(): AuctionDeps {
  const bank = bankDeps();
  return {
    vault: bank.vault,
    auctions: auctionStore,
    readLot,
    now: bank.now,
    nonce: () => randomBytes(8).toString('hex'),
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

function publicAuction(auction: Auction, owner: string, now: number): PublicAuction {
  const seller = auction.seller.owner === owner;
  const top = auction.bid?.bidder.owner === owner;
  const outbid = !top && auction.outbid.some((entry) => entry.owner === owner);
  const open = auction.state === 'open' && now < auction.endsAt;
  return {
    id: auction.id,
    rev: auction.rev,
    state: auction.state,
    item: publicItem(auction.item),
    quantity: auction.quantity,
    sellerName: auction.seller.name,
    minBid: auction.minBid,
    topBid: auction.bid?.amount ?? null,
    topBidderName: auction.bid?.bidder.name ?? null,
    nextBid: nextMinimumBid(auction).toString(),
    bids: auction.bids,
    you: seller ? 'seller' : top ? 'top' : outbid ? 'outbid' : 'none',
    canBid: open && !seller,
    canWithdraw: seller && open && !auction.bid,
    closedBy: auction.closedBy ?? null,
    waitingOn: auction.waitingOn ?? null,
    endsAt: auction.endsAt,
    createdAt: auction.createdAt,
    updatedAt: auction.updatedAt,
  };
}

/**
 * The auction board (open auctions, soonest end first) and the member's own auctions (listed or bid on, newest first).
 * Reading works while the bank is closed, so members can still see how their auctions ended.
 */
export async function loadAuctions(
  session: DashboardSession,
): Promise<{ board: PublicAuction[]; mine: PublicAuction[] }> {
  const { owner } = party(session);
  await limit(owner, 'auction-read', 60);
  return guard(async () => {
    const now = Date.now();
    const ids = await auctionStore.listOpen(BOARD);
    const open = await Promise.all(ids.map((id) => auctionStore.get(id).catch(() => null)));
    const board = open
      .filter((auction): auction is Auction => auction?.state === 'open' && now < auction.endsAt)
      .map((auction) => publicAuction(auction, owner, now));
    const mine = (await auctionStore.listFor(owner, 25)).map((auction) => publicAuction(auction, owner, now));
    return { board, mine };
  });
}

export async function listAuction(
  session: DashboardSession,
  input: { lot: string; quantity: number; minBid: string; hours: number; idempotencyKey: string },
): Promise<PublicAuction> {
  const seller = party(session);
  auctionDeps().assertEnabled();
  await limit(seller.owner, 'auction', 10);
  if (!KEY.test(input.idempotencyKey)) throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  const id = `au_${createHash('sha256').update(`${seller.owner}|${input.idempotencyKey}`).digest('hex').slice(0, 32)}`;
  return guard(async () =>
    publicAuction(
      await createAuction(auctionDeps(), {
        id,
        seller,
        listing: {
          lot: input.lot,
          quantity: input.quantity,
          minBid: input.minBid,
          durationMs: input.hours * 3_600_000,
        },
      }),
      seller.owner,
      Date.now(),
    ),
  );
}

export async function bidOnAuction(session: DashboardSession, input: { id: string; rev: number; amount: string }) {
  const bidder = party(session);
  auctionDeps().assertEnabled();
  await limit(bidder.owner, 'auction', 10);
  return guard(async () =>
    publicAuction(
      await placeBid(auctionDeps(), { id: input.id, bidder, amount: input.amount, expectedRev: input.rev }),
      bidder.owner,
      Date.now(),
    ),
  );
}

/** Withdrawing only gives the item back, so it works even while the bank is closed. */
export async function withdrawAuctionFor(session: DashboardSession, input: { id: string }) {
  const { owner } = party(session);
  await limit(owner, 'auction', 10);
  return guard(async () =>
    publicAuction(await withdrawAuction(auctionDeps(), { owner, id: input.id }), owner, Date.now()),
  );
}

/** One worker pass. Runs whether or not the bank is open: ending auctions only moves what members already agreed to. */
export function tickAuctionsNow() {
  return tickAuctions(auctionDeps());
}
