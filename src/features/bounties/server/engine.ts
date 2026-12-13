import { MAX_TRANSFER } from '../../casino/ledger/amount';
import { bankError, type VaultPort } from '../../bank/transfers/service';
import { BOUNTY_CLAIM_HOURS, BOUNTY_COOLDOWN_HOURS, BOUNTY_DAYS, BOUNTY_MAX_ACTIVE, BOUNTY_MIN } from '../model';

/**
 * Bounty orchestration. Pure of I/O: the vault, the bounty store, the clock and the guild lookup are ports, so every
 * rule and failure path is unit-testable. Rules that must never regress (Kenny chose strict automatic rules,
 * 2026-12-12):
 *  - A bounty's Solaris are reserved in the poster's own bank (hold `bounty:<id>`) before it shows on the board, and
 *    leave that bank only by the idempotent credit-then-finalize pair to the killer, or go back by release.
 *  - Nothing is sent to the Console. Kills come only from the Console's recorded PvP history.
 *  - The poster cannot collect their own bounty, nor can anyone in the target's guild, and one hunter collects at most
 *    one kill of the same target per BOUNTY_COOLDOWN_HOURS. A refused claim puts the bounty back on the board.
 *  - A poster cannot take a bounty down once a kill is recorded; staff can.
 *  - Every step key starts with `bounty:`; a colon cannot appear in a bank transfer id, so no member can name it.
 */

export type BountyState = 'funding' | 'open' | 'won' | 'paying' | 'claimed' | 'refunding' | 'expired' | 'cancelled';
export const BOUNTY_TERMINAL: ReadonlySet<BountyState> = new Set(['claimed', 'expired', 'cancelled']);

const TRANSITIONS: Readonly<Record<BountyState, readonly BountyState[]>> = {
  funding: ['open', 'cancelled'],
  open: ['won', 'refunding'],
  won: ['paying', 'open', 'refunding'],
  paying: ['claimed', 'paying'],
  refunding: ['expired', 'cancelled'],
  claimed: [],
  expired: [],
  cancelled: [],
};

export const canBountyTransition = (from: BountyState, to: BountyState) => TRANSITIONS[from].includes(to);

/** One recorded PvP kill from the Console's combat history. Ids are character (controller) ids when reported. */
export type Kill = {
  id: string;
  at: number;
  killerId: string | null;
  killerName: string | null;
  victimId: string | null;
  victimName: string | null;
};
/** A character that can carry a bounty: one with recorded PvP history and a name no other such character shares. */
export type BountyTarget = { id: string; name: string };
export type BountyPoster = {
  owner: string;
  name: string;
  /** Poster's own character ids, never shown. */ ids: string[];
};
export type BountyEndedBy = 'poster' | 'staff' | 'expired' | 'system';

export type Bounty = {
  id: string;
  rev: number;
  state: BountyState;
  poster: BountyPoster;
  target: BountyTarget;
  amount: string;
  createdAt: number;
  updatedAt: number;
  expiresAt: number;
  kill?: Pick<Kill, 'id' | 'at' | 'killerId' | 'killerName'> | null;
  claimant?: { owner: string; name: string } | null;
  claimedAt?: number;
  /** Kills refused at claim time, so the board never matches them again. */
  skipped?: string[];
  endedBy?: BountyEndedBy;
  failureCode?: string;
  /** Set while paying waits on a bank that cannot take the Solaris yet. */
  waitingOn?: string;
};

export type BountyNotice = { kind: 'claimed' | 'expired' | 'cancelled'; owner: string; target: string; amount: string };

export type BountyPort = {
  create(bounty: Bounty): Promise<{ bounty: Bounty; created: boolean }>;
  get(id: string): Promise<Bounty | null>;
  /** Compare-and-set on `bounty.rev`. Throws STATE_CONFLICT when it moved on. */
  save(bounty: Bounty, to: BountyState, patch?: Partial<Bounty>): Promise<Bounty>;
  /** Ids of non-terminal bounties, oldest first, bounded. */
  listActive(limit?: number): Promise<string[]>;
  /** Bounties the member posted, newest first. */
  listFor(owner: string, limit?: number): Promise<Bounty[]>;
  /** Most recently paid bounties, newest first. */
  listRecent(limit?: number): Promise<Bounty[]>;
  /**
   * Record that `owner` collected kill `killId` of `targetId`. False when they already collected a different kill of
   * that target within `ttlMs` (the same kill may pay several bounties on one target).
   */
  markCooldown(owner: string, targetId: string, killId: string, ttlMs: number): Promise<boolean>;
  notify(id: string, notice: BountyNotice): Promise<void>;
};

export type BountyDeps = {
  vault: VaultPort;
  bounties: BountyPort;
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

export const BOUNTY_TTL_MS = BOUNTY_DAYS * 86_400_000;
export const CLAIM_WINDOW_MS = BOUNTY_CLAIM_HOURS * 3_600_000;
export const COOLDOWN_MS = BOUNTY_COOLDOWN_HOURS * 3_600_000;
/** A bounty still funding this long after it was created is finished (or cancelled) by the sweep. */
const FUNDING_GRACE_MS = 2 * 60_000;
const MAX_SKIPPED = 25;
const ID = /^bt_[a-f0-9]{32}$/;

const errorCode = (error: unknown) => (error as { code?: string } | null)?.code;
const hold = (bounty: Bounty) => `bounty:${bounty.id}`;
const step = (bounty: Bounty, what: string) => `bounty:${bounty.id}:${what}`;
const fold = (name: string | null | undefined) => (name ?? '').trim().toLowerCase();

async function move(deps: BountyDeps, bounty: Bounty, to: BountyState, patch: Partial<Bounty> = {}): Promise<Bounty> {
  if (!canBountyTransition(bounty.state, to)) throw bankError('STATE_CONFLICT', `${bounty.state} -> ${to}`);
  return deps.bounties.save(bounty, to, { ...patch, updatedAt: deps.now() });
}

/** Whole Solaris between the minimum and the bank's transfer ceiling, as a decimal string. */
export function bountyAmount(value: unknown): string {
  const text = typeof value === 'number' && Number.isSafeInteger(value) ? String(value) : value;
  if (typeof text !== 'string' || !/^[1-9]\d{0,12}$/.test(text)) throw bankError('INVALID_AMOUNT', 'Invalid amount');
  const amount = BigInt(text);
  if (amount < BigInt(BOUNTY_MIN)) throw bankError('BOUNTY_TOO_SMALL', 'Below the minimum');
  if (amount > MAX_TRANSFER) throw bankError('INVALID_AMOUNT', 'Too large');
  return amount.toString();
}

/** The one target with this name (case-insensitive), or an error naming why there is none. */
export function resolveTarget(targets: readonly BountyTarget[], name: unknown): BountyTarget {
  const wanted = typeof name === 'string' ? fold(name) : '';
  if (!wanted) throw bankError('TARGET_NOT_FOUND', 'No target');
  const found = targets.filter((target) => fold(target.name) === wanted);
  if (found.length === 0) throw bankError('TARGET_NOT_FOUND', 'No target');
  if (found.length > 1) throw bankError('TARGET_AMBIGUOUS', 'Several targets');
  return found[0]!;
}

const isTarget = (bounty: Bounty, id: string | null, name: string | null) =>
  id ? id === bounty.target.id : Boolean(name) && fold(name) === fold(bounty.target.name);
const isPoster = (bounty: Bounty, id: string | null) => Boolean(id) && bounty.poster.ids.includes(id!);

/**
 * The earliest recorded kill of the bounty's target that counts: made after the bounty went up and before it ran out,
 * by somebody other than the target and not by the poster's own character, and not refused before.
 */
export function matchKill(bounty: Bounty, kills: readonly Kill[]): Kill | null {
  let best: Kill | null = null;
  for (const kill of kills) {
    if (kill.at <= bounty.createdAt || kill.at >= bounty.expiresAt) continue;
    if (bounty.skipped?.includes(kill.id)) continue;
    if (!isTarget(bounty, kill.victimId, kill.victimName)) continue;
    if (!kill.killerId && !kill.killerName) continue;
    if (isTarget(bounty, kill.killerId, kill.killerName) || isPoster(bounty, kill.killerId)) continue;
    if (!best || kill.at < best.at) best = kill;
  }
  return best;
}

/** Whether a member's linked character (ids and name) made the bounty's recorded kill. */
export function madeKill(bounty: Bounty, ids: ReadonlySet<string>, characterName: string | null): boolean {
  const kill = bounty.kill;
  if (!kill) return false;
  if (kill.killerId) return ids.has(kill.killerId);
  return Boolean(characterName) && fold(kill.killerName) === fold(characterName);
}

/** Post a bounty: reserve its Solaris in the poster's bank, then put it on the board. `id` comes from an idempotency key. */
export async function postBounty(
  deps: BountyDeps,
  input: { id: string; poster: BountyPoster; target: BountyTarget; amount: unknown },
): Promise<Bounty> {
  deps.assertEnabled();
  if (!ID.test(input.id)) throw bankError('INVALID_REQUEST', 'Invalid bounty');
  const existing = await deps.bounties.get(input.id);
  if (existing) {
    if (existing.poster.owner !== input.poster.owner) throw bankError('IDEMPOTENCY_CONFLICT', 'Key reused');
    return existing;
  }
  const amount = bountyAmount(input.amount);
  if (input.poster.ids.includes(input.target.id)) throw bankError('OWN_CHARACTER', 'Own character');
  const active = (await deps.bounties.listFor(input.poster.owner, 50)).filter((row) => !BOUNTY_TERMINAL.has(row.state));
  if (active.length >= BOUNTY_MAX_ACTIVE) throw bankError('TOO_MANY_BOUNTIES', 'Too many bounties');
  const now = deps.now();
  const { bounty, created } = await deps.bounties.create({
    id: input.id,
    rev: 1,
    state: 'funding',
    poster: input.poster,
    target: input.target,
    amount,
    createdAt: now,
    updatedAt: now,
    expiresAt: now + BOUNTY_TTL_MS,
  });
  if (!created) return bounty;
  return fund(deps, bounty);
}

async function fund(deps: BountyDeps, bounty: Bounty): Promise<Bounty> {
  try {
    await deps.vault.apply(bounty.poster.owner, {
      type: 'reserve_solaris',
      key: step(bounty, 'reserve'),
      holdId: hold(bounty),
      amount: BigInt(bounty.amount),
    });
  } catch (error) {
    if (errorCode(error) !== 'INSUFFICIENT_FUNDS') throw error;
    // Nothing was reserved, so there is nothing to give back.
    await move(deps, bounty, 'cancelled', { endedBy: 'system', failureCode: 'INSUFFICIENT_FUNDS' });
    throw bankError('INSUFFICIENT_BANK_FUNDS', 'Not enough Solaris in the bank');
  }
  const open = await move(deps, bounty, 'open');
  deps.audit({
    event: 'bank.bounty.posted',
    outcome: 'success',
    actor: bounty.poster.owner,
    data: { id: bounty.id, target: bounty.target.name, amount: bounty.amount },
  });
  return open;
}

/** Give the reservation back and close the bounty. Safe to repeat. */
async function refund(deps: BountyDeps, bounty: Bounty): Promise<Bounty> {
  try {
    await deps.vault.apply(bounty.poster.owner, {
      type: 'release',
      key: step(bounty, 'release'),
      holdId: hold(bounty),
    });
  } catch (error) {
    if (errorCode(error) !== 'HOLD_NOT_FOUND') throw error;
  }
  const kind = bounty.endedBy === 'expired' ? 'expired' : 'cancelled';
  const done = await move(deps, bounty, kind);
  await deps.bounties
    .notify(bounty.id, { kind, owner: bounty.poster.owner, target: bounty.target.name, amount: bounty.amount })
    .catch(() => undefined);
  deps.audit({
    event: `bank.bounty.${kind}`,
    outcome: 'success',
    actor: bounty.poster.owner,
    data: { id: bounty.id, by: bounty.endedBy ?? 'system', amount: bounty.amount },
  });
  return done;
}

async function takeDown(deps: BountyDeps, bounty: Bounty, by: BountyEndedBy): Promise<Bounty> {
  return refund(deps, await move(deps, bounty, 'refunding', { endedBy: by }));
}

/** Credit the claimant, then spend the poster's reservation. Both steps are idempotent. */
async function pay(deps: BountyDeps, bounty: Bounty): Promise<Bounty> {
  const claimant = bounty.claimant!;
  try {
    await deps.vault.apply(claimant.owner, {
      type: 'credit_solaris',
      key: step(bounty, 'pay'),
      amount: BigInt(bounty.amount),
    });
  } catch (error) {
    if (errorCode(error) !== 'BALANCE_LIMIT') throw error;
    // Dev note: a bank too full of spice to take more. Rich problems; the sweep tries again later.
    return bounty.waitingOn === 'BALANCE_LIMIT' ? bounty : move(deps, bounty, 'paying', { waitingOn: 'BALANCE_LIMIT' });
  }
  await deps.vault.apply(bounty.poster.owner, {
    type: 'finalize',
    key: step(bounty, 'finalize'),
    holdId: hold(bounty),
  });
  const done = await move(deps, bounty, 'claimed', { claimedAt: deps.now(), waitingOn: undefined });
  await deps.bounties
    .notify(bounty.id, {
      kind: 'claimed',
      owner: bounty.poster.owner,
      target: bounty.target.name,
      amount: bounty.amount,
    })
    .catch(() => undefined);
  deps.audit({
    event: 'bank.bounty.claimed',
    outcome: 'success',
    actor: claimant.owner,
    data: { id: bounty.id, poster: bounty.poster.owner, kill: bounty.kill?.id ?? null, amount: bounty.amount },
  });
  return done;
}

/** Take a bounty down. The poster only while no kill is recorded; staff any time before it pays. */
export async function cancelBounty(
  deps: BountyDeps,
  input: { id: string; by: 'poster' | 'staff'; owner: string },
): Promise<Bounty> {
  const bounty = await deps.bounties.get(input.id);
  if (!bounty || (input.by === 'poster' && bounty.poster.owner !== input.owner))
    throw bankError('BOUNTY_NOT_FOUND', 'Unknown bounty');
  if (bounty.state === 'refunding') return refund(deps, bounty);
  if (bounty.state === 'open' || (bounty.state === 'won' && input.by === 'staff'))
    return takeDown(deps, bounty, input.by);
  if (bounty.state === 'won') throw bankError('BOUNTY_WON', 'A kill is recorded');
  throw bankError('NOT_CANCELLABLE', 'Not cancellable');
}

export type ClaimInput = {
  id: string;
  claimant: { owner: string; name: string };
  ids: ReadonlySet<string>;
  characterName: string | null;
  /** The guild id of a character (by ids and name), null for none. Throws when it cannot be checked. */
  guildOf(ids: readonly string[], name: string | null): Promise<string | null>;
};

/** Put a refused kill's bounty back on the board, so another hunter can still earn it. */
async function reopen(deps: BountyDeps, bounty: Bounty, code: string): Promise<never> {
  const skipped = [...(bounty.skipped ?? []), bounty.kill!.id].slice(-MAX_SKIPPED);
  await move(deps, bounty, 'open', { kill: null, skipped });
  deps.audit({ event: 'bank.bounty.claim_refused', outcome: 'denied', data: { id: bounty.id, code } });
  throw bankError(code, code);
}

/** Collect a won bounty into the killer's own bank, after the strict anti-abuse checks. */
export async function claimBounty(deps: BountyDeps, input: ClaimInput): Promise<Bounty> {
  deps.assertEnabled();
  const bounty = await deps.bounties.get(input.id);
  if (!bounty) throw bankError('BOUNTY_NOT_FOUND', 'Unknown bounty');
  if (bounty.state === 'paying' && bounty.claimant?.owner === input.claimant.owner) return pay(deps, bounty);
  if (bounty.state === 'claimed' && bounty.claimant?.owner === input.claimant.owner) return bounty;
  if (bounty.state !== 'won' || !madeKill(bounty, input.ids, input.characterName))
    throw bankError('NOT_YOUR_KILL', 'Not your kill');
  if (bounty.poster.owner === input.claimant.owner || input.ids.has(bounty.target.id))
    return reopen(deps, bounty, 'OWN_BOUNTY');
  let killerGuild: string | null;
  let targetGuild: string | null;
  try {
    [killerGuild, targetGuild] = await Promise.all([
      input.guildOf([...input.ids], input.characterName),
      input.guildOf([bounty.target.id], bounty.target.name),
    ]);
  } catch {
    throw bankError('GUILD_CHECK_UNAVAILABLE', 'Guilds could not be checked');
  }
  if (killerGuild && killerGuild === targetGuild) return reopen(deps, bounty, 'SAME_GUILD');
  if (!(await deps.bounties.markCooldown(input.claimant.owner, bounty.target.id, bounty.kill!.id, COOLDOWN_MS)))
    return reopen(deps, bounty, 'BOUNTY_COOLDOWN');
  return pay(deps, await move(deps, bounty, 'paying', { claimant: input.claimant }));
}

export type BountySweep = { won: number; paid: number; refunded: number; reopened: number; failed: number };

/**
 * One worker tick: record kills against open bounties, put unclaimed wins back after the claim window, finish
 * interrupted funding, payments and refunds, and refund bounties that ran out. `kills` is null when the Console's
 * combat history could not be read; recovery still runs.
 */
export async function sweepBounties(deps: BountyDeps, kills: readonly Kill[] | null): Promise<BountySweep> {
  const result: BountySweep = { won: 0, paid: 0, refunded: 0, reopened: 0, failed: 0 };
  for (const id of await deps.bounties.listActive(500)) {
    try {
      const bounty = await deps.bounties.get(id);
      if (!bounty || BOUNTY_TERMINAL.has(bounty.state)) continue;
      const now = deps.now();
      if (bounty.state === 'funding') {
        if (now - bounty.createdAt >= FUNDING_GRACE_MS) await fund(deps, bounty).catch(() => undefined);
      } else if (bounty.state === 'open') {
        const kill = kills ? matchKill(bounty, kills) : null;
        if (kill) {
          const { id: killId, at, killerId, killerName } = kill;
          await move(deps, bounty, 'won', { kill: { id: killId, at, killerId, killerName } });
          result.won += 1;
        } else if (now >= bounty.expiresAt) {
          await takeDown(deps, bounty, 'expired');
          result.refunded += 1;
        }
      } else if (bounty.state === 'won') {
        if (now >= bounty.kill!.at + CLAIM_WINDOW_MS) {
          if (now >= bounty.expiresAt) {
            await takeDown(deps, bounty, 'expired');
            result.refunded += 1;
          } else {
            const skipped = [...(bounty.skipped ?? []), bounty.kill!.id].slice(-MAX_SKIPPED);
            await move(deps, bounty, 'open', { kill: null, skipped });
            result.reopened += 1;
          }
        }
      } else if (bounty.state === 'paying') {
        if ((await pay(deps, bounty)).state === 'claimed') result.paid += 1;
      } else if (bounty.state === 'refunding') {
        await refund(deps, bounty);
        result.refunded += 1;
      }
    } catch {
      result.failed += 1;
    }
  }
  return result;
}
