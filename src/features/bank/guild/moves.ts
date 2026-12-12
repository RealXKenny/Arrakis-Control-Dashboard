import { MAX_TRANSFER, formatAmount, parseAmount } from '../../casino/ledger/amount';
import { bankError, MAX_ITEM_QUANTITY, type VaultOperation } from '../transfers/service';
import type { BankAsset, BankItem } from '../transfers/types';

/**
 * Guild bank moves: Solaris or items moving between one member's bank vault and their guild's vault. Pure of I/O so
 * the failure matrix is unit-testable. Nothing here talks to the game: both sides are dashboard vaults, so every step
 * is a Redis step that either provably happened or provably did not, and no move ever needs an administrator.
 *
 * The two vaults live under different hash tags (`{bank:<owner>}`, `{guildbank:<guild>}`), so one move is a short
 * chain of idempotent steps recorded on a durable move record:
 *
 *   created    nothing taken yet                       -> reserve at the source, then `reserved`
 *   reserved   the source holds the units for this move -> credit the destination, finalize the hold, `completed`
 *                                                          (or release the hold and `failed` if the destination refused)
 *   completed / failed   terminal
 *
 * Every vault step is keyed by `<move>.<step>`, so a step repeated after a crash never moves anything twice, and a
 * per-move lock keeps two callers from driving one move at the same time. An interrupted move is finished by the sweep.
 */

export type GuildMoveKind = 'deposit' | 'withdrawal';
export type GuildMoveState = 'created' | 'reserved' | 'completed' | 'failed';
export const GUILD_MOVE_TERMINAL: ReadonlySet<GuildMoveState> = new Set(['completed', 'failed']);

const TRANSITIONS: Readonly<Record<GuildMoveState, readonly GuildMoveState[]>> = {
  created: ['reserved', 'failed'],
  reserved: ['completed', 'failed'],
  completed: [],
  failed: [],
};

export type GuildMove = {
  /** `gb-<idempotency key>`; also the hold id in the source vault. */
  id: string;
  guildId: string;
  /** deposit: member vault -> guild vault. withdrawal: guild vault -> member vault. */
  kind: GuildMoveKind;
  /** Dashboard account whose bank vault is the other side. Server-only; never shown. */
  member: string;
  /** In-game name of that member's character when the move was made, for the log. */
  memberName: string;
  /** Dashboard account that made the move (the depositor, or the officer who withdrew or approved). Server-only. */
  actor: string;
  actorName: string;
  asset: BankAsset;
  /** Lot id, the same in both vaults (stackable `s:<template>:<grade>`, gear keeps its own id). Items only. */
  lot?: string;
  /** The request this withdrawal fulfils, if any. */
  requestId?: string;
  /** Optional reason the actor gave, shown in the log. */
  note?: string;
  state: GuildMoveState;
  failureCode?: string;
  createdAt: number;
  updatedAt: number;
};

export type GuildMoveRef = { guildId: string; id: string };

export type GuildBankDeps = {
  /** A member's bank vault (`vaultStore.apply`). */
  memberVault(owner: string, op: VaultOperation): Promise<void>;
  /** The guild's vault. */
  guildVault(guildId: string, op: VaultOperation): Promise<void>;
  moves: {
    create(move: GuildMove): Promise<{ move: GuildMove; created: boolean }>;
    get(ref: GuildMoveRef): Promise<GuildMove | null>;
    /** Compare-and-set from `move.state`; throws code STATE_CONFLICT when it moved. */
    transition(move: GuildMove, to: GuildMoveState, patch?: Partial<GuildMove>): Promise<GuildMove>;
    listOpen(limit?: number): Promise<GuildMoveRef[]>;
    /** Take the per-move lock; returns a release function, or null when someone else holds it. */
    lock(ref: GuildMoveRef): Promise<(() => Promise<void>) | null>;
  };
  now(): number;
  audit(event: { event: string; outcome: 'success' | 'failure'; actor?: string; data?: Record<string, unknown> }): void;
};

const KEY = /^[A-Za-z0-9_.-]{8,64}$/;
const NOTE_MAX = 200;

const step = (move: GuildMove, name: string) => `${move.id}.${name}`;
const codeOf = (error: unknown) => (error as { code?: unknown } | null)?.code;

function source(deps: GuildBankDeps, move: GuildMove) {
  return (op: VaultOperation) =>
    move.kind === 'deposit' ? deps.memberVault(move.member, op) : deps.guildVault(move.guildId, op);
}
function destination(deps: GuildBankDeps, move: GuildMove) {
  return (op: VaultOperation) =>
    move.kind === 'deposit' ? deps.guildVault(move.guildId, op) : deps.memberVault(move.member, op);
}

async function move(deps: GuildBankDeps, current: GuildMove, to: GuildMoveState, patch: Partial<GuildMove> = {}) {
  if (!TRANSITIONS[current.state].includes(to)) throw bankError('INVALID_TRANSITION', `${current.state} -> ${to}`);
  return deps.moves.transition(current, to, { ...patch, updatedAt: deps.now() });
}

function describe(current: GuildMove) {
  const asset = current.asset;
  return asset.type === 'solaris'
    ? { guildId: current.guildId, id: current.id, asset: 'solaris', amount: asset.amount }
    : {
        guildId: current.guildId,
        id: current.id,
        asset: 'item',
        templateId: asset.item.templateId,
        quantity: asset.quantity,
      };
}

async function failMove(deps: GuildBankDeps, current: GuildMove, code: string) {
  const failed = await move(deps, current, 'failed', { failureCode: code });
  deps.audit({
    event: `guild_bank.${current.kind}.failed`,
    outcome: 'failure',
    actor: current.actor,
    data: { ...describe(current), code },
  });
  return failed;
}

/** Run the remaining steps of one move. Safe to call any number of times, from any caller. */
async function drive(deps: GuildBankDeps, start: GuildMove): Promise<GuildMove> {
  let current = start;
  const asset = current.asset;
  if (current.state === 'created') {
    try {
      await source(
        deps,
        current,
      )(
        asset.type === 'solaris'
          ? { type: 'reserve_solaris', key: step(current, 'reserve'), holdId: current.id, amount: BigInt(asset.amount) }
          : {
              type: 'reserve_item',
              key: step(current, 'reserve'),
              holdId: current.id,
              lot: current.lot!,
              quantity: asset.quantity,
            },
      );
    } catch (error) {
      const code = codeOf(error);
      if (code === 'INSUFFICIENT_FUNDS' || code === 'LOT_NOT_FOUND')
        return failMove(
          deps,
          current,
          current.kind === 'deposit' ? 'INSUFFICIENT_BANK_FUNDS' : 'INSUFFICIENT_GUILD_FUNDS',
        );
      throw error;
    }
    current = await move(deps, current, 'reserved');
  }
  if (current.state === 'reserved') {
    try {
      await destination(
        deps,
        current,
      )(
        asset.type === 'solaris'
          ? { type: 'credit_solaris', key: step(current, 'credit'), amount: BigInt(asset.amount) }
          : {
              type: 'credit_item',
              key: step(current, 'credit'),
              lot: current.lot!,
              item: asset.item,
              quantity: asset.quantity,
            },
      );
    } catch (error) {
      const code = codeOf(error);
      if (code !== 'VAULT_FULL' && code !== 'BALANCE_LIMIT') throw error;
      // The destination refused and changed nothing: give the reservation back, then record the failure.
      try {
        await source(deps, current)({ type: 'release', key: step(current, 'release'), holdId: current.id });
      } catch (releaseError) {
        if (codeOf(releaseError) !== 'HOLD_NOT_FOUND') throw releaseError;
      }
      const target = current.kind === 'deposit' ? 'GUILD' : 'MEMBER';
      return failMove(deps, current, `${target}_${code}`);
    }
    await source(deps, current)({ type: 'finalize', key: step(current, 'finalize'), holdId: current.id });
    current = await move(deps, current, 'completed');
    deps.audit({
      event: `guild_bank.${current.kind}.completed`,
      outcome: 'success',
      actor: current.actor,
      data: describe(current),
    });
  }
  return current;
}

/** Drive one move under its lock. When another caller holds the lock, return the record as it stands. */
export async function driveGuildMove(deps: GuildBankDeps, current: GuildMove): Promise<GuildMove> {
  if (GUILD_MOVE_TERMINAL.has(current.state)) return current;
  const release = await deps.moves.lock(current);
  if (!release) return current;
  try {
    const fresh = (await deps.moves.get(current)) ?? current;
    return await drive(deps, fresh);
  } finally {
    await release().catch(() => undefined);
  }
}

export type GuildMoveInput = {
  guildId: string;
  kind: GuildMoveKind;
  member: string;
  memberName: string;
  actor: string;
  actorName: string;
  idempotencyKey: string;
  requestId?: string;
  note?: string;
} & ({ asset: 'solaris'; amount: string } | { asset: 'item'; lot: string; item: BankItem; quantity: number });

function sameRequest(a: GuildMove, b: GuildMove) {
  return (
    a.kind === b.kind &&
    a.member === b.member &&
    a.actor === b.actor &&
    a.lot === b.lot &&
    JSON.stringify(a.asset) === JSON.stringify(b.asset) &&
    a.requestId === b.requestId
  );
}

/**
 * Validate and record a move, then run it. The caller has verified the session, fresh guild membership and, for
 * withdrawals, the officer rank; `member`, `actor` and the item come from the server, never from the request.
 */
export async function startGuildMove(deps: GuildBankDeps, input: GuildMoveInput): Promise<GuildMove> {
  if (!KEY.test(input.idempotencyKey)) throw bankError('INVALID_REQUEST', 'Invalid request key');
  let asset: BankAsset;
  if (input.asset === 'solaris') {
    const amount = parseAmount(input.amount, MAX_TRANSFER);
    asset = { type: 'solaris', amount: formatAmount(amount) };
  } else {
    if (!Number.isSafeInteger(input.quantity) || input.quantity < 1 || input.quantity > MAX_ITEM_QUANTITY)
      throw bankError('INVALID_REQUEST', 'Invalid quantity');
    if (!/^[A-Za-z0-9_.:/&-]{1,200}$/.test(input.lot)) throw bankError('INVALID_REQUEST', 'Invalid lot');
    asset = { type: 'item', item: input.item, quantity: input.quantity };
  }
  const note = input.note?.trim().slice(0, NOTE_MAX) || undefined;
  const now = deps.now();
  const draft: GuildMove = {
    id: `gb-${input.idempotencyKey}`,
    guildId: input.guildId,
    kind: input.kind,
    member: input.member,
    memberName: input.memberName.slice(0, 64),
    actor: input.actor,
    actorName: input.actorName.slice(0, 64),
    asset,
    ...(input.asset === 'item' ? { lot: input.lot } : {}),
    ...(input.requestId ? { requestId: input.requestId } : {}),
    ...(note ? { note } : {}),
    state: 'created',
    createdAt: now,
    updatedAt: now,
  };
  const { move: stored, created } = await deps.moves.create(draft);
  if (!created && !sameRequest(stored, draft))
    throw bankError('IDEMPOTENCY_CONFLICT', 'That request key was already used with different options');
  if (created)
    deps.audit({
      event: `guild_bank.${draft.kind}.started`,
      outcome: 'success',
      actor: draft.actor,
      data: describe(draft),
    });
  return driveGuildMove(deps, stored);
}

/** Finish moves a crash or a lost request left unfinished. Every step is idempotent, so this is always safe. */
export async function recoverGuildMoves(deps: GuildBankDeps, limit = 50): Promise<number> {
  let finished = 0;
  for (const ref of await deps.moves.listOpen(limit)) {
    try {
      const current = await deps.moves.get(ref);
      if (!current) continue;
      const done = await driveGuildMove(deps, current);
      if (GUILD_MOVE_TERMINAL.has(done.state)) finished += 1;
    } catch {
      // Leave it for the next sweep.
    }
  }
  return finished;
}
