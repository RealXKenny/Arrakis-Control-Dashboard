/** Browser-safe shapes of the bank API (`/api/v2/bank`). No player ids or account ids ever appear in them. */

import type { BankTransferKind, BankTransferState } from './transfers/types';
import type { GuildBankAllowance, GuildBankLimits } from './guild/limits';
import type { GuildBankGoal, GuildBankGoalProgress } from './guild/goal';

export type PublicBankItem = {
  templateId: string;
  name: string;
  quality: number;
  durability: { current: number; max: number } | null;
  augments: number;
};

export type PublicBankLot = { lot: string; item: PublicBankItem; available: number; reserved: number };

/** A backpack row the member could deposit, and why not when they cannot. */
export type DepositCandidate = {
  rowId: string;
  item: PublicBankItem;
  stack: number;
  /** Stackable items can be split; gear goes in one whole piece at a time. */
  stackable: boolean;
  /** Null when it can be deposited; otherwise a short reason shown instead of the button. */
  blocked: string | null;
};

export type PublicBankTransfer = {
  id: string;
  kind: BankTransferKind;
  asset: 'solaris' | 'item';
  /** Solaris amount, or units of the item. */
  amount: string;
  itemName: string | null;
  state: BankTransferState;
  failureCode: string | null;
  /** Anything a withdrawal could not restore exactly, for example durability. */
  restoreNote: string | null;
  createdAt: number;
  updatedAt: number;
};

export type BankView = {
  enabled: boolean;
  solaris: string;
  solarisReserved: string;
  lots: PublicBankLot[];
  maxLots: number;
  transfers: PublicBankTransfer[];
};

export type BankReadiness = {
  linked: boolean;
  offline: boolean;
  /** Solaris on the character, or null when the Console could not be asked. */
  gameSolaris: string | null;
  /** Backpack rows, or null when the inventory could not be read. */
  inventory: DepositCandidate[] | null;
};

/** Member-facing words for the failure codes a transfer can end with. */
export const BANK_FAILURE_TEXT: Record<string, string> = {
  CONSOLE_REJECTED: 'The game server refused the change. Nothing moved.',
  INSUFFICIENT_BANK_FUNDS: 'Not enough of that in your bank.',
  INSUFFICIENT_GAME_BALANCE: 'Not enough Solaris on your character.',
  BALANCE_UNAVAILABLE: 'The game server could not be asked for your Solaris. Nothing moved.',
  INVENTORY_UNAVAILABLE: 'The game server could not be asked for your inventory. Nothing moved.',
  ITEM_CHANGED: 'That item changed in your inventory before it could be deposited. Nothing moved.',
  OUTCOME_UNKNOWN: 'The game server did not confirm this. An administrator will check it.',
  RESOLVED_NOT_APPLIED: 'An administrator confirmed nothing moved.',
};

// ---- player-to-player trades -------------------------------------------------------------------------

export type PublicTradeLine = { item: PublicBankItem; quantity: number };
export type PublicTradeSide = { solaris: string; items: PublicTradeLine[] };

/** What the member sees of one trade. The other member appears only by display name; account ids never leave. */
export type PublicTrade = {
  id: string;
  /** Revision the member reviewed; accepting names it, so a changed trade is never accepted by mistake. */
  rev: number;
  role: 'proposer' | 'partner';
  otherName: string | null;
  /** The code to share, for the proposer while the trade waits for a partner. */
  code: string | null;
  state: 'offering' | 'open' | 'answering' | 'answered' | 'settling' | 'completed' | 'cancelling' | 'cancelled';
  youGive: PublicTradeSide;
  youGet: PublicTradeSide | null;
  canAccept: boolean;
  canCancel: boolean;
  cancelledBy: 'proposer' | 'partner' | 'expired' | 'system' | null;
  failureCode: string | null;
  /** Settlement is waiting for room in a bank (`VAULT_FULL`) or under the Solaris limit (`BALANCE_LIMIT`). */
  waitingOn: string | null;
  expiresAt: number;
  createdAt: number;
  updatedAt: number;
};

/**
 * A trade as the bank page shows it: the bot's view plus the large-trade state (#168). Kept out of `PublicTrade`, so
 * the bot API's answers (shared contract examples) do not change.
 */
export type BankPageTrade = PublicTrade & {
  /** Set when the trade needs a second confirmation from both members. */
  large: {
    /** Solaris changing hands, both sides together. */
    solaris: string;
    /** The threshold in force when the trade was answered. */
    threshold: string;
    partnerConfirmed: boolean;
  } | null;
  /** The partner can give their second confirmation now. */
  canConfirm: boolean;
};

/** One entry of a guild bank's deposit and withdrawal log. Names only; never account or player ids. */
export type PublicGuildMove = {
  id: string;
  kind: 'deposit' | 'withdrawal';
  asset: 'solaris' | 'item';
  amount: string;
  itemName: string | null;
  /** Whose bank the Solaris or item came from (deposit) or went to (withdrawal). */
  memberName: string;
  /** Who made the move: the depositor, or the officer who withdrew or approved. */
  actorName: string;
  note: string | null;
  /** True when it fulfilled a member's request. */
  fromRequest: boolean;
  /** True when it paid an over-limit withdrawal (#104): a manager went past the daily limit and someone else approved. */
  overLimit: boolean;
  /** Who approved it, for a move that paid a request (the history of who approved each large withdrawal); else null. */
  approvedByName: string | null;
  state: 'created' | 'reserved' | 'completed' | 'failed';
  failureCode: string | null;
  createdAt: number;
  updatedAt: number;
};

/** An open trade found by its code, before the member answers it. */
export type TradePreview = {
  id: string;
  rev: number;
  proposerName: string;
  youGet: PublicTradeSide;
  expiresAt: number;
};

export type PublicGuildRequest = {
  id: string;
  requesterName: string;
  /** True when the signed-in member asked for it (they may cancel it). */
  mine: boolean;
  asset: 'solaris' | 'item';
  amount: string;
  itemName: string | null;
  /** Item requests: the guild vault lot asked for. */
  lot: string | null;
  note: string | null;
  status: 'pending' | 'approved' | 'failed' | 'denied' | 'cancelled';
  /** True for a withdrawal that went past the requester's daily limit (#104) and waits for another manager. */
  overLimit: boolean;
  /** True when the signed-in member may approve or deny it: a manager, and not the member who asked. */
  canDecide: boolean;
  deciderName: string | null;
  reason: string | null;
  failureCode: string | null;
  createdAt: number;
  decidedAt: number | null;
};

export type GuildBankView = {
  enabled: boolean;
  /** Leader or officer on the fresh roster: may withdraw and decide requests. */
  canManage: boolean;
  solaris: string;
  solarisReserved: string;
  lots: PublicBankLot[];
  maxLots: number;
  /** The signed-in member's own bank, which deposits come from and withdrawals go to. */
  myBank: { solaris: string; lots: PublicBankLot[] };
  /** Officers see every request; members see their own. Newest first. */
  requests: PublicGuildRequest[];
  log: PublicGuildMove[];
  /** True when older log entries exist beyond `log`. */
  logHasMore: boolean;
  /** True for the guild Leader, who sets the daily withdrawal limits (#104) and is never held by them. */
  isLeader: boolean;
  /** The guild's daily withdrawal limits per member (#104); both null when there are none. */
  limits: GuildBankLimits;
  /**
   * What the signed-in manager withdrew today against those limits, or null when limits do not apply to them
   * (the Leader, members who cannot withdraw, or a guild with no limits).
   */
  allowance: GuildBankAllowance | null;
  /**
   * The guild's savings goal (#129) with progress from `solaris` (the vault's available Solaris), or null when the
   * guild has none. Every member sees it; `canManage` members set and clear it.
   */
  goal: GuildBankGoalView | null;
};

/** A guild bank savings goal as the page shows it (#129). Progress is worked out on every read, never stored. */
export type GuildBankGoalView = GuildBankGoal & {
  updatedAt: number | null;
  updatedByName: string | null;
  progress: GuildBankGoalProgress;
};

/** Member-facing words for the failure codes a guild bank move can end with. */
export const GUILD_BANK_FAILURE_TEXT: Record<string, string> = {
  INSUFFICIENT_BANK_FUNDS: 'Not enough of that in your bank. Nothing moved.',
  INSUFFICIENT_GUILD_FUNDS: 'Not enough of that in the guild bank. Nothing moved.',
  GUILD_VAULT_FULL: 'The guild bank is full. Nothing moved.',
  GUILD_BALANCE_LIMIT: 'The guild bank cannot hold that much Solaris. Nothing moved.',
  MEMBER_VAULT_FULL: 'The member’s bank is full. Nothing moved.',
  MEMBER_BALANCE_LIMIT: 'The member’s bank cannot hold that much Solaris. Nothing moved.',
};

// ---- bank auctions (#147) -------------------------------------------------------------------------------

/**
 * What a member sees of one auction. Members appear only by display name; account ids never leave the server. `you`
 * is the viewer's part: the seller, the current top bidder, a bidder who was outbid, or nobody yet.
 */
export type PublicAuction = {
  id: string;
  /** Revision the member looked at; a bid names it, so a changed auction is never bid on by mistake. */
  rev: number;
  state: 'listing' | 'open' | 'settling' | 'sold' | 'closing' | 'closed';
  item: PublicBankItem;
  quantity: number;
  sellerName: string;
  minBid: string;
  /** The current (or winning) bid, or null. */
  topBid: string | null;
  topBidderName: string | null;
  /** Lowest bid that would beat the current one now. */
  nextBid: string;
  bids: number;
  you: 'seller' | 'top' | 'outbid' | 'none';
  canBid: boolean;
  canWithdraw: boolean;
  closedBy: 'seller' | 'expired' | 'system' | null;
  waitingOn: string | null;
  endsAt: number;
  createdAt: number;
  updatedAt: number;
};
