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
