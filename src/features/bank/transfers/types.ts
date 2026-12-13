/**
 * Player bank transfers (game character <-> bank vault). One durable record per transfer; its state only moves along
 * TRANSITIONS, each move a compare-and-set, so a step can never be sent to the Console twice by concurrent callers.
 * The states match the Solaris Exchange transfers on purpose, so administrators settle both the same way.
 *
 * created               nothing sent to the Console yet (safe to resume)
 * debit_sent            deposit: the Solaris or item was about to be / has been taken from the character
 * credit_sent           withdrawal: the Solaris or item was about to be / has been given to the character
 * game_applied          the Console confirmed it; only the vault side remains (idempotent, safe to retry)
 * needs_reconciliation  outcome unknown (timeout, 5xx, unprovable reply); NEVER retried automatically
 * completed / failed    terminal
 */

export type BankTransferKind = 'deposit' | 'withdrawal';
export type BankTransferState =
  'created' | 'debit_sent' | 'credit_sent' | 'game_applied' | 'needs_reconciliation' | 'completed' | 'failed';

export const BANK_TERMINAL_STATES: ReadonlySet<BankTransferState> = new Set(['completed', 'failed']);

const TRANSITIONS: Readonly<Record<BankTransferState, readonly BankTransferState[]>> = {
  created: ['debit_sent', 'credit_sent', 'failed'],
  debit_sent: ['game_applied', 'needs_reconciliation', 'failed'],
  credit_sent: ['game_applied', 'needs_reconciliation', 'failed'],
  game_applied: ['completed'],
  needs_reconciliation: ['game_applied', 'failed'],
  completed: [],
  failed: [],
};

export function canBankTransition(from: BankTransferState, to: BankTransferState): boolean {
  return TRANSITIONS[from].includes(to);
}

/** Wear of one piece of gear, as the Console's inventory row reports it. */
export type Durability = { current: number; max: number };
/** One augment applied to a piece of gear: its template id and its own grade. */
export type Augment = { id: string; quality: number };

/**
 * What one vault lot holds, captured from the Console's own inventory row at deposit time (never from a request).
 * Stackable lots (no durability, no augments) of the same template and grade merge; gear is always its own lot.
 */
export type BankItem = {
  templateId: string;
  name: string;
  /** Grade 0-5. */
  quality: number;
  durability: Durability | null;
  augments: Augment[];
};

export type BankAsset = { type: 'solaris'; amount: string } | { type: 'item'; item: BankItem; quantity: number };

export type BankTransfer = {
  id: string;
  kind: BankTransferKind;
  /** Server-verified dashboard identity. Never taken from a request body. */
  owner: string;
  /** Server-verified in-game player. */
  playerId: string;
  asset: BankAsset;
  /** Vault lot the item goes into (deposit) or comes out of (withdrawal). Items only. */
  lot?: string;
  /** Deposit of an item: the Console inventory row it is taken from. */
  sourceRow?: string;
  state: BankTransferState;
  createdAt: number;
  updatedAt: number;
  failureCode?: string;
  /** Something the withdrawal could not restore exactly (for example durability), kept for administrators. */
  restoreNote?: string;
  resolvedBy?: string;
  resolutionNote?: string;
};

export type BankTransferRef = { owner: string; id: string };

/** Result of a Console change as far as can be PROVEN. */
export type GameOutcome = 'applied' | 'rejected' | 'uncertain';
