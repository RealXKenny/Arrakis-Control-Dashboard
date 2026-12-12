/** Browser-safe shapes of the bank API (`/api/v2/bank`). No player ids or account ids ever appear in them. */

import type { BankTransferKind, BankTransferState } from './transfers/types';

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

/** An open trade found by its code, before the member answers it. */
export type TradePreview = {
  id: string;
  rev: number;
  proposerName: string;
  youGet: PublicTradeSide;
  expiresAt: number;
};
