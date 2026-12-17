import { createHash } from 'node:crypto';
import { MAX_TRANSFER, formatAmount, parseAmount } from '../../casino/ledger/amount';
import type { EconomySourceFlow } from '../../economy/model';
import {
  canBankTransition,
  type BankAsset,
  type BankItem,
  type BankTransfer,
  type BankTransferKind,
  type BankTransferRef,
  type BankTransferState,
  type GameOutcome,
} from './types';

/**
 * Bank deposit / withdrawal orchestration. Pure of I/O: everything external is a port, so the failure matrix is
 * unit-testable. Rules that must never regress (the same as Solaris Exchange transfers):
 *  - The state moves to debit_sent / credit_sent BEFORE the Console is called (compare-and-set), so at most one caller
 *    ever sends a given change, and a crash afterwards leaves a visible record.
 *  - Only a provable rejection counts as "nothing happened". Anything else parks the transfer in needs_reconciliation,
 *    and an uncertain change is never retried.
 *  - After the Console confirms (game_applied) only idempotent vault steps remain, which are retried safely.
 *  - A withdrawal's Solaris or items stay reserved in the vault until it completes or provably fails.
 *  - What a deposited item is (template, grade, durability, augments) comes from the Console's own inventory row,
 *    never from the request.
 */

export type BankError = Error & { code: string };
export function bankError(code: string, message: string): BankError {
  return Object.assign(new Error(message), { code, name: 'BankError' });
}

/** One row of the character's inventory, already parsed and validated by the gateway. */
export type InventoryRow = {
  id: string;
  /** 0 backpack, 1 character gear, 15 loadout, 30 schematics. Only the backpack can be deposited. */
  inventoryType: number;
  stack: number;
  item: BankItem;
  /**
   * False when the Console could not give this item back exactly: the row does not say which augments it carries, or
   * its augments have different grades (the Console applies one grade to all augments of a grant).
   */
  restorable: boolean;
};

export type GamePort = {
  /** Authoritative Solaris balance. Throws when it cannot be read (nothing was changed). */
  solarisBalance(playerId: string): Promise<bigint>;
  /** Signed Solaris change; `applied` only when the Console proves `expectedBalance`. Must not throw. */
  adjustSolaris(playerId: string, delta: bigint, expectedBalance: bigint): Promise<GameOutcome>;
  /** One inventory row, or null when the character no longer has it. Throws when the inventory cannot be read. */
  readRow(playerId: string, rowId: string): Promise<InventoryRow | null>;
  /**
   * Take `quantity` units of `row` from the character (the whole row, or part of a stackable one). `applied` only when
   * a fresh read shows the row gone or exactly `row.stack - quantity` left. Must not throw.
   */
  takeItem(playerId: string, row: InventoryRow, quantity: number): Promise<GameOutcome>;
  /**
   * Give the item back. `applied` when the Console proves the grant; `note` names anything it could not restore
   * exactly (for example durability). Must not throw.
   */
  giveItem(playerId: string, item: BankItem, quantity: number): Promise<{ outcome: GameOutcome; note?: string }>;
  /**
   * True only when the Console says the character is offline right now. The recovery sweep asks before it resumes a
   * transfer that a request left behind, because that request's offline check is long out of date. Must not throw.
   */
  isOffline?(playerId: string): Promise<boolean>;
};

export type VaultOperation =
  | {
      type: 'credit_solaris';
      key: string;
      amount: bigint;
      /**
       * Set only on credits that add Solari to the economy (prizes and rewards, #148). The vault store counts the
       * credit for the administrators' economy overview the one time the step is actually applied.
       */
      flow?: EconomySourceFlow;
    }
  | { type: 'reserve_solaris'; key: string; holdId: string; amount: bigint }
  | {
      type: 'credit_item';
      key: string;
      lot: string;
      item: BankItem;
      quantity: number;
      /** Lots this credit may go past the vault's limit by (trades only; deposits always respect the limit). */
      allowance?: number;
    }
  | { type: 'reserve_item'; key: string; holdId: string; lot: string; quantity: number }
  | { type: 'finalize'; key: string; holdId: string }
  | { type: 'release'; key: string; holdId: string };

export type VaultPort = {
  /**
   * Apply one operation atomically and idempotently by `key`. Throws a BankError with code INSUFFICIENT_FUNDS,
   * LOT_NOT_FOUND, VAULT_FULL or HOLD_NOT_FOUND.
   */
  apply(owner: string, op: VaultOperation): Promise<void>;
  /**
   * Whether `lot` could be credited to the owner's vault right now (it exists already, or there is a free lot). A
   * deposit asks before it takes anything from the character, so a full bank refuses instead of stranding the item.
   */
  hasRoom?(owner: string, lot: string): Promise<boolean>;
};

export type IntentPort = {
  create(intent: BankTransfer): Promise<{ intent: BankTransfer; created: boolean }>;
  get(ref: BankTransferRef): Promise<BankTransfer | null>;
  /** Atomic compare-and-set from `intent.state` to `to`; throws code STATE_CONFLICT when it moved. */
  transition(intent: BankTransfer, to: BankTransferState, patch?: Partial<BankTransfer>): Promise<BankTransfer>;
  /** Non-terminal transfers, oldest first, bounded. */
  listOpen(offset?: number, limit?: number): Promise<BankTransferRef[]>;
  forget(ref: BankTransferRef): Promise<void>;
};

export type BankDeps = {
  game: GamePort;
  vault: VaultPort;
  intents: IntentPort;
  now(): number;
  audit(event: {
    event: string;
    outcome: 'success' | 'failure' | 'denied';
    actor?: string;
    data?: Record<string, unknown>;
  }): void;
  /** Throws FEATURE_DISABLED unless the bank is enabled. */
  assertEnabled(): void;
};

/** The Console's give-item and inventory edits take at most this many units at once. */
export const MAX_ITEM_QUANTITY = 1_000_000;
/** Inventory rows the bank will take: the backpack only. Worn gear, loadouts and schematics stay put. */
export const BACKPACK = 0;
const KEY = /^[A-Za-z0-9_.-]{8,64}$/;
const PLAYER = /^[A-Za-z0-9_-]{1,64}$/;
const ROW = /^[A-Za-z0-9_-]{1,64}$/;
const LOT = /^[A-Za-z0-9_.:/&-]{1,200}$/;

/** Gear (anything with wear or augments) is kept piece by piece; identical stackable items share one lot. */
export function isStackable(item: BankItem) {
  return item.durability === null && item.augments.length === 0;
}
/**
 * Gear lot ids travel with the piece into other vaults (trades, the guild bank), and the vault merges a credit into a
 * lot that already exists. Transfer ids come from the member's own request key, so two members could pick the same
 * key on purpose; the owner is hashed in so a gear lot id is unique across every vault, never only within one.
 */
export function lotFor(item: BankItem, transferId: string, owner: string) {
  if (isStackable(item)) return `s:${item.templateId}:${item.quality}`;
  return `g:${createHash('sha256').update(`${owner}\n${transferId}`).digest('hex').slice(0, 32)}`;
}

const stepKey = (intent: BankTransfer, step: string) => `${intent.id}.${step}`;
const holdOf = (intent: BankTransfer) => intent.id;
const describe = (asset: BankAsset) =>
  asset.type === 'solaris'
    ? { asset: 'solaris', amount: asset.amount }
    : { asset: 'item', templateId: asset.item.templateId, quantity: asset.quantity };

async function move(
  deps: BankDeps,
  intent: BankTransfer,
  to: BankTransferState,
  patch: Partial<BankTransfer> = {},
): Promise<BankTransfer> {
  if (!canBankTransition(intent.state, to)) throw bankError('INVALID_TRANSITION', `${intent.state} -> ${to}`);
  return deps.intents.transition(intent, to, { ...patch, updatedAt: deps.now() });
}

/** Vault-side completion once the game side is settled. Safe to repeat: every step is idempotent. */
async function finishApplied(deps: BankDeps, intent: BankTransfer): Promise<BankTransfer> {
  const asset = intent.asset;
  if (intent.kind === 'withdrawal')
    await deps.vault.apply(intent.owner, {
      type: 'finalize',
      key: stepKey(intent, 'finalize'),
      holdId: holdOf(intent),
    });
  else if (asset.type === 'solaris')
    await deps.vault.apply(intent.owner, {
      type: 'credit_solaris',
      key: stepKey(intent, 'credit'),
      amount: BigInt(asset.amount),
    });
  else
    await deps.vault.apply(intent.owner, {
      type: 'credit_item',
      key: stepKey(intent, 'credit'),
      lot: intent.lot!,
      item: asset.item,
      quantity: asset.quantity,
    });
  const done = await move(deps, intent, 'completed');
  deps.audit({
    event: `bank.${intent.kind}.completed`,
    outcome: 'success',
    actor: intent.owner,
    data: { id: intent.id, ...describe(asset), ...(intent.restoreNote ? { restoreNote: intent.restoreNote } : {}) },
  });
  return done;
}

async function fail(
  deps: BankDeps,
  intent: BankTransfer,
  code: string,
  patch: Partial<BankTransfer> = {},
): Promise<BankTransfer> {
  if (intent.kind === 'withdrawal') {
    // Return the reservation first; the release is idempotent, so a crash here is recoverable.
    try {
      await deps.vault.apply(intent.owner, {
        type: 'release',
        key: stepKey(intent, 'release'),
        holdId: holdOf(intent),
      });
    } catch (error) {
      if ((error as { code?: string }).code !== 'HOLD_NOT_FOUND') throw error;
    }
  }
  const failed = await move(deps, intent, 'failed', { ...patch, failureCode: code });
  deps.audit({
    event: `bank.${intent.kind}.failed`,
    outcome: 'failure',
    actor: intent.owner,
    data: { id: intent.id, code },
  });
  return failed;
}

async function park(deps: BankDeps, intent: BankTransfer, patch: Partial<BankTransfer> = {}): Promise<BankTransfer> {
  const parked = await move(deps, intent, 'needs_reconciliation', { ...patch, failureCode: 'OUTCOME_UNKNOWN' });
  deps.audit({
    event: `bank.${intent.kind}.needs_reconciliation`,
    outcome: 'failure',
    actor: intent.owner,
    data: { id: intent.id, ...describe(intent.asset) },
  });
  return parked;
}

async function settle(
  deps: BankDeps,
  sending: BankTransfer,
  outcome: GameOutcome,
  note?: string,
): Promise<BankTransfer> {
  const patch = note ? { restoreNote: note } : {};
  if (outcome === 'rejected') return fail(deps, sending, 'CONSOLE_REJECTED', patch);
  if (outcome === 'uncertain') return park(deps, sending, patch);
  return finishApplied(deps, await move(deps, sending, 'game_applied', patch));
}

/** Send the game side of a `created` transfer. Reads first; nothing is sent when the read fails. */
async function run(deps: BankDeps, intent: BankTransfer): Promise<BankTransfer> {
  const asset = intent.asset;
  if (intent.kind === 'withdrawal') {
    try {
      await deps.vault.apply(
        intent.owner,
        asset.type === 'solaris'
          ? {
              type: 'reserve_solaris',
              key: stepKey(intent, 'reserve'),
              holdId: holdOf(intent),
              amount: BigInt(asset.amount),
            }
          : {
              type: 'reserve_item',
              key: stepKey(intent, 'reserve'),
              holdId: holdOf(intent),
              lot: intent.lot!,
              quantity: asset.quantity,
            },
      );
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === 'INSUFFICIENT_FUNDS' || code === 'LOT_NOT_FOUND')
        return fail(deps, intent, 'INSUFFICIENT_BANK_FUNDS');
      throw error;
    }
  }

  if (asset.type === 'solaris') {
    const amount = BigInt(asset.amount);
    // The caller has required the character to be offline, so nothing can change the balance in between; the Console
    // must then confirm exactly `balance + change`.
    let balance: bigint;
    try {
      balance = await deps.game.solarisBalance(intent.playerId);
    } catch {
      return fail(deps, intent, 'BALANCE_UNAVAILABLE');
    }
    if (intent.kind === 'deposit' && balance < amount) return fail(deps, intent, 'INSUFFICIENT_GAME_BALANCE');
    const change = intent.kind === 'deposit' ? -amount : amount;
    const sending = await move(deps, intent, intent.kind === 'deposit' ? 'debit_sent' : 'credit_sent');
    let outcome: GameOutcome;
    try {
      outcome = await deps.game.adjustSolaris(intent.playerId, change, balance + change);
    } catch {
      outcome = 'uncertain'; // the port must not throw, but a bug must never look like "nothing happened"
    }
    return settle(deps, sending, outcome);
  }

  if (intent.kind === 'deposit') {
    // Read the row again right before taking it: it must still be the same item, in the backpack, with enough units.
    let row: InventoryRow | null;
    try {
      row = await deps.game.readRow(intent.playerId, intent.sourceRow!);
    } catch {
      return fail(deps, intent, 'INVENTORY_UNAVAILABLE');
    }
    if (!row || !sameItem(row.item, asset.item) || row.inventoryType !== BACKPACK || row.stack < asset.quantity)
      return fail(deps, intent, 'ITEM_CHANGED');
    const sending = await move(deps, intent, 'debit_sent');
    let outcome: GameOutcome;
    try {
      outcome = await deps.game.takeItem(intent.playerId, row, asset.quantity);
    } catch {
      outcome = 'uncertain';
    }
    return settle(deps, sending, outcome);
  }

  const sending = await move(deps, intent, 'credit_sent');
  let result: { outcome: GameOutcome; note?: string };
  try {
    result = await deps.game.giveItem(intent.playerId, asset.item, asset.quantity);
  } catch {
    result = { outcome: 'uncertain' };
  }
  return settle(deps, sending, result.outcome, result.note);
}

function sameItem(a: BankItem, b: BankItem) {
  return (
    a.templateId === b.templateId &&
    a.quality === b.quality &&
    JSON.stringify(a.durability) === JSON.stringify(b.durability) &&
    JSON.stringify(a.augments) === JSON.stringify(b.augments)
  );
}

type StartBase = { owner: string; playerId: string; idempotencyKey: string };
export type StartInput =
  | (StartBase & { kind: BankTransferKind; asset: 'solaris'; amount: unknown })
  | (StartBase & { kind: 'deposit'; asset: 'item'; rowId: string; quantity: unknown })
  | (StartBase & { kind: 'withdrawal'; asset: 'item'; lot: string; item: BankItem; quantity: unknown });

function parseQuantity(value: unknown): number {
  const n = typeof value === 'string' && /^[1-9][0-9]{0,6}$/.test(value) ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isSafeInteger(n) || n < 1 || n > MAX_ITEM_QUANTITY)
    throw bankError('INVALID_REQUEST', 'Invalid quantity');
  return n;
}

/**
 * Begin (or idempotently resume) a transfer. `owner` and `playerId` MUST come from the verified session and linked
 * character; for a withdrawal of an item, `item` must be the vault's own record of `lot`.
 */
export async function startBankTransfer(deps: BankDeps, input: StartInput): Promise<BankTransfer> {
  deps.assertEnabled();
  if (!KEY.test(input.idempotencyKey)) throw bankError('INVALID_REQUEST', 'Invalid idempotency key');
  if (!PLAYER.test(input.playerId)) throw bankError('INVALID_REQUEST', 'Invalid player');
  const id = `${input.kind === 'deposit' ? 'bdep' : 'bwd'}_${input.idempotencyKey}`;
  const now = deps.now();
  let asset: BankAsset;
  let lot: string | undefined;
  let sourceRow: string | undefined;
  if (input.asset === 'solaris') {
    asset = { type: 'solaris', amount: formatAmount(parseAmount(input.amount, MAX_TRANSFER)) };
  } else if (input.kind === 'deposit') {
    if (!ROW.test(input.rowId)) throw bankError('INVALID_REQUEST', 'Invalid item');
    const quantity = parseQuantity(input.quantity);
    const existing = await deps.intents.get({ owner: input.owner, id });
    if (existing) {
      if (existing.sourceRow !== input.rowId || existing.asset.type !== 'item' || existing.asset.quantity !== quantity)
        throw bankError('IDEMPOTENCY_CONFLICT', 'Idempotency key reused with different parameters');
      return existing.state === 'created' ? resume(deps, existing) : existing;
    }
    let row: InventoryRow | null;
    try {
      row = await deps.game.readRow(input.playerId, input.rowId);
    } catch {
      throw bankError('INVENTORY_UNAVAILABLE', 'The inventory could not be read');
    }
    if (!row) throw bankError('ITEM_NOT_FOUND', 'That item is no longer in your inventory');
    if (row.inventoryType !== BACKPACK) throw bankError('ITEM_NOT_IN_BACKPACK', 'Only backpack items can be deposited');
    if (!row.restorable) throw bankError('ITEM_NOT_RESTORABLE', 'This item cannot be kept exactly');
    if (row.stack < quantity) throw bankError('INSUFFICIENT_ITEMS', 'Not that many in the stack');
    if (!isStackable(row.item) && quantity !== row.stack)
      throw bankError('INVALID_REQUEST', 'Gear is deposited one whole piece at a time');
    asset = { type: 'item', item: row.item, quantity };
    lot = lotFor(row.item, id, input.owner);
    sourceRow = row.id;
    if (deps.vault.hasRoom && !(await deps.vault.hasRoom(input.owner, lot)))
      throw bankError('VAULT_FULL', 'The bank is full');
  } else {
    if (!LOT.test(input.lot)) throw bankError('INVALID_REQUEST', 'Invalid item');
    asset = { type: 'item', item: input.item, quantity: parseQuantity(input.quantity) };
    lot = input.lot;
  }

  const { intent: stored, created } = await deps.intents.create({
    id,
    kind: input.kind,
    owner: input.owner,
    playerId: input.playerId,
    asset,
    ...(lot ? { lot } : {}),
    ...(sourceRow ? { sourceRow } : {}),
    state: 'created',
    createdAt: now,
    updatedAt: now,
  });
  if (
    !created &&
    (stored.playerId !== input.playerId ||
      stored.lot !== lot ||
      JSON.stringify(describe(stored.asset)) !== JSON.stringify(describe(asset)))
  )
    throw bankError('IDEMPOTENCY_CONFLICT', 'Idempotency key reused with different parameters');
  if (stored.state !== 'created') return stored; // replay: report where it is, never re-send
  return resume(deps, stored);
}

async function resume(deps: BankDeps, intent: BankTransfer) {
  deps.audit({
    event: `bank.${intent.kind}.started`,
    outcome: 'success',
    actor: intent.owner,
    data: { id: intent.id, ...describe(intent.asset) },
  });
  return run(deps, intent);
}

const SWEEP_PAGE = 200;
const SWEEP_PAGES = 5;

/**
 * Recovery sweep:
 *  - game_applied: finish the idempotent vault step;
 *  - debit_sent / credit_sent older than `staleMs`: the process died mid-call, so the outcome is unknown -> reconcile;
 *  - created older than `staleMs`: nothing was sent, so resume safely.
 */
export async function recoverBankTransfers(
  deps: BankDeps,
  staleMs = 120_000,
): Promise<{ finished: number; parked: number; resumed: number; failed: number }> {
  const summary = { finished: 0, parked: 0, resumed: 0, failed: 0 };
  const refs: BankTransferRef[] = [];
  for (let page = 0; page < SWEEP_PAGES; page += 1) {
    const batch = await deps.intents.listOpen(page * SWEEP_PAGE, SWEEP_PAGE);
    refs.push(...batch);
    if (batch.length < SWEEP_PAGE) break;
  }
  for (const ref of refs) {
    let intent: BankTransfer | null = null;
    try {
      intent = await deps.intents.get(ref);
      if (!intent || intent.state === 'completed' || intent.state === 'failed') {
        await deps.intents.forget(ref);
        continue;
      }
      const stale = deps.now() - intent.updatedAt >= staleMs;
      if (intent.state === 'game_applied') {
        await finishApplied(deps, intent);
        summary.finished += 1;
      } else if ((intent.state === 'debit_sent' || intent.state === 'credit_sent') && stale) {
        await park(deps, intent);
        summary.parked += 1;
      } else if (intent.state === 'created' && stale) {
        // Nothing was sent yet, but the request's offline check is stale: ask again, and wait while they play.
        if (deps.game.isOffline && !(await deps.game.isOffline(intent.playerId).catch(() => false))) continue;
        // Dev note: a transfer that never left the building can still catch the next thopter.
        await run(deps, intent);
        summary.resumed += 1;
      }
    } catch (error) {
      if ((error as { code?: string }).code === 'STATE_CONFLICT') continue;
      summary.failed += 1;
      deps.audit({
        event: 'bank.transfer.recovery_failed',
        outcome: 'failure',
        actor: ref.owner,
        data: { id: ref.id, state: intent?.state ?? 'unknown' },
      });
    }
  }
  return summary;
}

export type ResolveInput = {
  ref: BankTransferRef;
  outcome: 'completed' | 'failed';
  admin: string;
  reason: string;
  expectedState: BankTransferState;
};

/**
 * Administrator settlement of a transfer parked in needs_reconciliation, from exactly the state the administrator
 * reviewed. `completed` finishes the idempotent vault side; `failed` returns a withdrawal's reservation. Nothing is
 * ever sent to the Console here.
 */
export async function resolveBankTransfer(deps: BankDeps, input: ResolveInput): Promise<BankTransfer> {
  const reason = input.reason.trim();
  if (reason.length < 5 || reason.length > 500) throw bankError('INVALID_REQUEST', 'A reason is required');
  const intent = await deps.intents.get(input.ref);
  if (!intent) throw bankError('NOT_FOUND', 'Unknown transfer');
  if (intent.state !== input.expectedState) throw bankError('STATE_CONFLICT', 'Transfer already advanced');
  if (intent.state !== 'needs_reconciliation')
    throw bankError('NOT_RESOLVABLE', 'Only transfers waiting for reconciliation can be resolved');
  const patch = { resolvedBy: input.admin, resolutionNote: reason };
  deps.audit({
    event: `bank.${intent.kind}.resolved`,
    outcome: 'success',
    actor: input.admin,
    data: { id: intent.id, owner: intent.owner, ...describe(intent.asset), outcome: input.outcome },
  });
  if (input.outcome === 'failed') return fail(deps, intent, 'RESOLVED_NOT_APPLIED', patch);
  return finishApplied(deps, await move(deps, intent, 'game_applied', patch));
}
