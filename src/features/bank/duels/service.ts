import { MAX_TRANSFER, formatAmount, parseAmount } from '../../casino/ledger/amount';
import { bankError, type VaultOperation } from '../transfers/service';

/**
 * Coin flip and dice duels between two members (#122, the bot's `/duel`), free of I/O. Both stakes are held in the
 * members' banks before the winner is paid, and there is no house cut. The result is drawn and recorded together with
 * the duel, before anything moves, and every step has a fixed key: an interrupted duel is finished by repeating the
 * same steps, which can neither change the result nor pay twice.
 */

export type DuelGame = 'coin' | 'dice';
/** `returning`: the duel cannot be played, so the only steps left give the held stakes back. */
export type DuelState = 'pending' | 'returning' | 'completed' | 'failed';
export type DuelFailure = 'INSUFFICIENT_BANK_FUNDS' | 'DAILY_LIMIT' | 'BALANCE_LIMIT';

export type Duel = {
  id: string;
  challenger: string;
  opponent: string;
  amount: string;
  game: DuelGame;
  winner: string;
  /** Dice only: each throw as [challenger, opponent]; every throw but the last was a tie. */
  rolls: Array<[number, number]>;
  state: DuelState;
  failureCode?: DuelFailure;
  /** The member the failure is about. */
  failedUser?: string;
  createdAt: number;
  updatedAt: number;
};

export type DuelDeps = {
  store: {
    get(id: string): Promise<Duel | null>;
    /** Stores a new duel; false when the id already exists. */
    create(duel: Duel): Promise<boolean>;
    save(duel: Duel): Promise<void>;
    /** Ids of unfinished duels last touched before `before`. */
    listOpen(before: number, limit: number): Promise<string[]>;
  };
  memberVault(owner: string, op: VaultOperation): Promise<void>;
  /** The casino daily stake limit (#125). `claim` throws `DAILY_LIMIT`; both are idempotent per key. */
  stakes: {
    claim(owner: string, key: string, amount: bigint): Promise<void>;
    release(owner: string, key: string): Promise<void>;
  };
  /** A whole number from 0 up to, not including, `max`. */
  random(max: number): number;
  now(): number;
  audit(event: { event: string; outcome: 'success' | 'failure'; actor?: string; data?: Record<string, unknown> }): void;
};

const codeOf = (error: unknown) => (error as { code?: unknown } | null)?.code;

export function duelAmount(amount: string): string {
  return formatAmount(parseAmount(amount, MAX_TRANSFER));
}

function draw(deps: DuelDeps, game: DuelGame, challenger: string, opponent: string) {
  if (game === 'coin') return { winner: deps.random(2) === 0 ? challenger : opponent, rolls: [] };
  const rolls: Array<[number, number]> = [];
  let mine = 0;
  let theirs = 0;
  // Ties are thrown again. A hundred ties in a row only happens with a broken source, which must not pick a winner.
  while (mine === theirs) {
    if (rolls.length >= 100) throw new Error('The duel dice could not be thrown');
    mine = deps.random(6) + 1;
    theirs = deps.random(6) + 1;
    rolls.push([mine, theirs]);
  }
  return { winner: mine > theirs ? challenger : opponent, rolls };
}

async function move(deps: DuelDeps, duel: Duel, next: Partial<Duel>): Promise<Duel> {
  const saved = { ...duel, ...next, updatedAt: deps.now() };
  await deps.store.save(saved);
  if (saved.state === 'completed' || saved.state === 'failed')
    deps.audit({
      event: saved.state === 'completed' ? 'bank.duel.completed' : 'bank.duel.failed',
      outcome: saved.state === 'completed' ? 'success' : 'failure',
      actor: saved.challenger,
      data: {
        id: saved.id,
        opponent: saved.opponent,
        amount: saved.amount,
        ...(saved.state === 'completed' ? { winner: saved.winner } : { reason: saved.failureCode }),
      },
    });
  return saved;
}

async function drive(deps: DuelDeps, duel: Duel): Promise<Duel> {
  const holdId = `d:${duel.id}`;
  const key = (name: string, owner: string) => `${holdId}:${name}:${owner}`;
  const players = [duel.challenger, duel.opponent];
  const amount = BigInt(duel.amount);
  const loser = duel.winner === duel.challenger ? duel.opponent : duel.challenger;
  let current = duel;
  if (current.state === 'pending') {
    for (const player of players) {
      try {
        await deps.stakes.claim(player, key('stake', player), amount);
        await deps.memberVault(player, { type: 'reserve_solaris', key: key('reserve', player), holdId, amount });
      } catch (error) {
        const code = codeOf(error);
        if (code !== 'INSUFFICIENT_FUNDS' && code !== 'DAILY_LIMIT') throw error;
        current = await move(deps, current, {
          state: 'returning',
          failureCode: code === 'DAILY_LIMIT' ? 'DAILY_LIMIT' : 'INSUFFICIENT_BANK_FUNDS',
          failedUser: player,
        });
        break;
      }
    }
  }
  if (current.state === 'pending') {
    try {
      await deps.memberVault(current.winner, { type: 'credit_solaris', key: key('credit', current.winner), amount });
    } catch (error) {
      if (codeOf(error) !== 'BALANCE_LIMIT') throw error;
      // Recorded before the release, so a retry can never credit after the stakes went back.
      current = await move(deps, current, {
        state: 'returning',
        failureCode: 'BALANCE_LIMIT',
        failedUser: current.winner,
      });
    }
  }
  const release = async (player: string) => {
    try {
      await deps.memberVault(player, { type: 'release', key: key('release', player), holdId });
    } catch (error) {
      if (codeOf(error) !== 'HOLD_NOT_FOUND') throw error;
    }
  };
  if (current.state === 'returning') {
    for (const player of players) {
      await release(player);
      await deps.stakes.release(player, key('stake', player));
    }
    return move(deps, current, { state: 'failed' });
  }
  if (current.state === 'pending') {
    await release(current.winner);
    await deps.memberVault(loser, { type: 'finalize', key: key('finalize', loser), holdId });
    return move(deps, current, { state: 'completed' });
  }
  return current;
}

export async function playDuel(
  deps: DuelDeps,
  input: { challenger: string; opponent: string; amount: string; game: DuelGame; idempotencyKey: string },
): Promise<Duel> {
  if (input.challenger === input.opponent) throw bankError('DUEL_SELF', 'You cannot duel yourself');
  const amount = duelAmount(input.amount);
  const id = `${input.challenger}.${input.idempotencyKey}`;
  const now = deps.now();
  const fresh: Duel = {
    id,
    challenger: input.challenger,
    opponent: input.opponent,
    amount,
    game: input.game,
    ...draw(deps, input.game, input.challenger, input.opponent),
    state: 'pending',
    createdAt: now,
    updatedAt: now,
  };
  if (await deps.store.create(fresh)) return drive(deps, fresh);
  const existing = await deps.store.get(id);
  if (!existing || existing.opponent !== input.opponent || existing.amount !== amount || existing.game !== input.game)
    throw bankError('IDEMPOTENCY_CONFLICT', 'That request key was already used');
  return drive(deps, existing);
}

/** Finishes duels a crash or outage left open. The age limit keeps it clear of requests still running. */
export async function recoverDuels(deps: DuelDeps, minAgeMs = 60_000, limit = 25): Promise<number> {
  let finished = 0;
  for (const id of await deps.store.listOpen(deps.now() - minAgeMs, limit)) {
    try {
      const duel = await deps.store.get(id);
      if (!duel) continue;
      const result = await drive(deps, duel);
      if (result.state === 'completed' || result.state === 'failed') finished += 1;
    } catch {
      // Left open: the next pass repeats the same steps.
    }
  }
  return finished;
}
