import type { BankItem } from '../transfers/types';

/**
 * Player-to-player trades between two bank vaults. Nothing in a trade is ever sent to the Console: both sides must
 * already be in the bank, so the game (and the offline rule) is only involved in the ordinary deposits and
 * withdrawals around it.
 *
 * Every change of a trade record is a compare-and-set on its revision (`rev`), so a slow caller can never act on a
 * version of the trade that has since moved on, even when the state name happens to match again.
 *
 * offering    the proposer's side is being reserved in their vault
 * open        waiting for a partner to answer with the trade code
 * answering   a partner is reserving their side
 * answered    both sides reserved; waiting for the proposer to accept or either side to cancel
 * settling    accepted; idempotent vault steps are moving both sides (resumed by the sweep until done)
 * completed   terminal
 * cancelling  being cancelled; reservations are being returned (resumed by the sweep until done)
 * cancelled   terminal
 */
export type TradeState =
  'offering' | 'open' | 'answering' | 'answered' | 'settling' | 'completed' | 'cancelling' | 'cancelled';

export const TRADE_TERMINAL_STATES: ReadonlySet<TradeState> = new Set(['completed', 'cancelled']);

const TRANSITIONS: Readonly<Record<TradeState, readonly TradeState[]>> = {
  offering: ['open', 'cancelling'],
  open: ['answering', 'cancelling'],
  answering: ['answered', 'open', 'cancelling'],
  // answered -> answered records the partner's second confirmation of a large trade (#168).
  answered: ['settling', 'cancelling', 'answered'],
  settling: ['completed', 'settling'],
  completed: [],
  cancelling: ['cancelled'],
  cancelled: [],
};

export function canTradeTransition(from: TradeState, to: TradeState): boolean {
  return TRANSITIONS[from].includes(to);
}

/** One line of a side: units of one vault lot. `item` is the vault's own record, never taken from a request. */
export type TradeLine = { lot: string; item: BankItem; quantity: number };
/** What one member gives. Solaris is a decimal string ('0' for none). */
export type TradeSide = { solaris: string; items: TradeLine[] };
/** A member taking part: the session-derived account and the name shown to the other side. */
export type TradeParty = { owner: string; name: string };
export type TradeRole = 'proposer' | 'partner';

export type Trade = {
  id: string;
  /** One-time code the proposer shares; only works while the trade is open. */
  code: string;
  /** Revision, bumped by every change; the compare-and-set token. */
  rev: number;
  proposer: TradeParty;
  /** What the proposer gives (reserved in the proposer's vault from `open` on). */
  give: TradeSide;
  partner: TradeParty | null;
  /** What the partner gives (reserved in the partner's vault from `answered` on). */
  take: TradeSide | null;
  /** Bumped every time a partner starts answering, so reservations of an abandoned answer never collide. */
  attempt: number;
  state: TradeState;
  createdAt: number;
  updatedAt: number;
  expiresAt: number;
  /** Why it was cancelled: a member's choice, expiry, or a reservation that could not be made. */
  cancelledBy?: TradeRole | 'expired' | 'system';
  failureCode?: string;
  /** Set while settlement waits on a vault that cannot take the goods yet (for example a full bank). */
  waitingOn?: string;
  /**
   * Large trade (#168): set when the partner answers and the Solaris on both sides together reach the
   * administrator's threshold, which is copied here so a later change of the setting never changes a running trade.
   * Both members must then confirm a second time: the partner records `partnerConfirmedAt`, and the proposer's
   * accept must say it is the second confirmation.
   */
  large?: { threshold: string; partnerConfirmedAt?: number };
};

/** Solaris changing hands in a trade: both sides together. Items have no trusted price, so they are not counted. */
export function tradeSolaris(give: { solaris: string }, take: { solaris: string } | null): bigint {
  return BigInt(give.solaris) + BigInt(take?.solaris ?? '0');
}
