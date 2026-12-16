import type { BankItem } from '../transfers/types';

/**
 * Bank auctions (#147, March 2027 roadmap). A member lists units of one lot from their bank vault with a minimum bid
 * and an end time; other members bid Solaris from their own vaults. Like trades, nothing is ever sent to the Console:
 * the item and every bid only move between bank vaults, so the offline rule and the "never resend an uncertain game
 * change" rule are kept by the ordinary deposits and withdrawals around the auction.
 *
 * Every change of an auction record is a compare-and-set on its revision (`rev`), so two bids racing for the same
 * auction can never both win: the slower one is refused and its reservation is given back.
 *
 * listing   the seller's item is being reserved in their vault
 * open      taking bids until `endsAt`
 * settling  ended with a winning bid; idempotent vault steps deliver the item and the Solaris (resumed until done)
 * sold      terminal: the winner has the item, the seller has the Solaris
 * closing   ended without bids or withdrawn by the seller; the item is being returned (resumed until done)
 * closed    terminal: nothing was sold
 */
export type AuctionState = 'listing' | 'open' | 'settling' | 'sold' | 'closing' | 'closed';

export const AUCTION_TERMINAL_STATES: ReadonlySet<AuctionState> = new Set(['sold', 'closed']);

const TRANSITIONS: Readonly<Record<AuctionState, readonly AuctionState[]>> = {
  listing: ['open', 'closing'],
  // `open -> open` is a new bid: the state stays, the revision and the winning bid change.
  open: ['open', 'settling', 'closing'],
  settling: ['sold', 'settling'],
  sold: [],
  closing: ['closed'],
  closed: [],
};

export function canAuctionTransition(from: AuctionState, to: AuctionState): boolean {
  return TRANSITIONS[from].includes(to);
}

/** A member taking part: the session-derived account and the name shown to others. */
export type AuctionParty = { owner: string; name: string };

/**
 * One bid. `seq` numbers the bids of this auction from 1. `hold` names the bid's Solaris reservation in the bidder's
 * vault (`a:<auction>:b<seq>:<random>`): unique per attempt, so two requests racing (even from the same member) never
 * share a reservation, and a beaten bid can be released on its own.
 */
export type AuctionBid = { bidder: AuctionParty; amount: string; seq: number; hold: string; at: number };

export type Auction = {
  id: string;
  rev: number;
  seller: AuctionParty;
  /** Units of one seller lot. `item` is the seller's vault record, never taken from a request. */
  lot: string;
  item: BankItem;
  quantity: number;
  /** Lowest first bid, decimal Solaris. */
  minBid: string;
  state: AuctionState;
  createdAt: number;
  updatedAt: number;
  endsAt: number;
  /** The winning bid so far (or the final one), or null. */
  bid: AuctionBid | null;
  /** Number of bids placed; the next bid uses `bids + 1` as its sequence. */
  bids: number;
  /** Beaten bids whose reservations go back to their bidders. Releasing is idempotent, so repeats are harmless. */
  outbid: Array<{ owner: string; hold: string }>;
  /** Who ended it without a sale: the seller withdrew it, nobody bid in time, or a reservation failed. */
  closedBy?: 'seller' | 'expired' | 'system';
  failureCode?: string;
  /** Set while settlement waits on a vault that cannot take the goods yet (for example a full bank). */
  waitingOn?: string;
};
