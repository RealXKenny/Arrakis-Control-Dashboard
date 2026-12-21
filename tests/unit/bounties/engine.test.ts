import { describe, expect, it, vi } from 'vitest';
import type { VaultOperation } from '../../../src/features/bank/transfers/service';
import {
  BOUNTY_TTL_MS,
  CLAIM_WINDOW_MS,
  bountyAmount,
  cancelBounty,
  claimBounty,
  matchKill,
  postBounty,
  resolveTarget,
  sweepBounties,
  type Bounty,
  type BountyDeps,
  type BountyPort,
  type BountyState,
  type Kill,
} from '../../../src/features/bounties/server/engine';
import { parseCombatFeed } from '../../../src/features/bounties/server/feed';

const fail = (code: string) => Object.assign(new Error(code), { code });

/** In-memory Solaris vaults with the Redis script's rules: idempotent by step key per owner, holds, a ceiling. */
function memoryVaults(ceiling = 10n ** 15n) {
  const sol = new Map<string, bigint>();
  const steps = new Set<string>();
  const holds = new Map<string, bigint>();
  const apply = vi.fn(async (owner: string, op: VaultOperation) => {
    if (steps.has(`${owner}|${op.key}`)) return;
    const have = sol.get(owner) ?? 0n;
    if (op.type === 'credit_solaris') {
      if (have + op.amount > ceiling) throw fail('BALANCE_LIMIT');
      sol.set(owner, have + op.amount);
    } else if (op.type === 'reserve_solaris') {
      if (holds.has(`${owner}|${op.holdId}`)) return;
      if (have < op.amount) throw fail('INSUFFICIENT_FUNDS');
      sol.set(owner, have - op.amount);
      holds.set(`${owner}|${op.holdId}`, op.amount);
    } else if (op.type === 'finalize' || op.type === 'release') {
      const held = holds.get(`${owner}|${op.holdId}`);
      if (held === undefined) throw fail('HOLD_NOT_FOUND');
      holds.delete(`${owner}|${op.holdId}`);
      if (op.type === 'release') sol.set(owner, have + held);
    } else throw new Error('unexpected');
    steps.add(`${owner}|${op.key}`);
  });
  return { apply, sol, holds, balance: (owner: string) => sol.get(owner) ?? 0n };
}

function memoryBounties(): BountyPort & { rows: Map<string, Bounty>; notices: string[] } {
  const rows = new Map<string, Bounty>();
  const owners = new Map<string, string[]>();
  const cooldowns = new Map<string, string>();
  const recent: string[] = [];
  const notices: string[] = [];
  const terminal = (state: BountyState) => ['claimed', 'expired', 'cancelled'].includes(state);
  return {
    rows,
    notices,
    async create(bounty) {
      const known = rows.get(bounty.id);
      if (known) return { bounty: known, created: false };
      rows.set(bounty.id, bounty);
      owners.set(bounty.poster.owner, [bounty.id, ...(owners.get(bounty.poster.owner) ?? [])]);
      return { bounty, created: true };
    },
    async get(id) {
      return rows.get(id) ?? null;
    },
    async save(bounty, to, patch = {}) {
      const known = rows.get(bounty.id);
      if (!known || known.rev !== bounty.rev) throw fail('STATE_CONFLICT');
      const next = { ...bounty, ...patch, state: to, rev: bounty.rev + 1 };
      rows.set(bounty.id, next);
      if (to === 'claimed') recent.unshift(bounty.id);
      return next;
    },
    async listActive() {
      return [...rows.values()].filter((row) => !terminal(row.state)).map((row) => row.id);
    },
    async listFor(owner) {
      return (owners.get(owner) ?? []).map((id) => rows.get(id)!);
    },
    async listRecent() {
      return recent.map((id) => rows.get(id)!);
    },
    async markCooldown(owner, target, kill) {
      const key = `${owner}|${target}`;
      const known = cooldowns.get(key);
      if (known && known !== kill) return false;
      cooldowns.set(key, kill);
      return true;
    },
    async notify(id, notice) {
      notices.push(`${notice.kind}:${notice.owner}:${id}`);
    },
  };
}

const T0 = Date.parse('2026-12-12T12:00:00Z');
const POSTER = { owner: '100000000000000001', name: 'Leto', ids: ['11'] };
const HUNTER = { owner: '100000000000000002', name: 'Gurney' };
const TARGET = { id: '33', name: 'Feyd' };

function setup() {
  const vault = memoryVaults();
  const bounties = memoryBounties();
  let now = T0;
  const audit = vi.fn();
  const deps: BountyDeps = {
    vault: { apply: vault.apply },
    bounties,
    now: () => now,
    audit,
    assertEnabled: () => undefined,
  };
  vault.sol.set(POSTER.owner, 50_000n);
  return {
    vault,
    bounties,
    deps,
    audit,
    advance(ms: number) {
      now += ms;
    },
    at: () => now,
  };
}

const ID = (n: number) => `bt_${String(n).padStart(32, '0')}`;
const kill = (over: Partial<Kill> = {}): Kill => ({
  id: 'k1',
  at: T0 + 60_000,
  killerId: '22',
  killerName: 'Gurney',
  victimId: '33',
  victimName: 'Feyd',
  ...over,
});
const claimant = (over: Partial<Parameters<typeof claimBounty>[1]> = {}) => ({
  id: ID(1),
  claimant: HUNTER,
  ids: new Set(['22', '220']),
  characterName: 'Gurney',
  guildOf: vi.fn(async (ids: readonly string[]) => (ids.includes('33') ? 'g-harkonnen' : 'g-atreides')),
  ...over,
});

async function wonBounty(t = setup()) {
  await postBounty(t.deps, { id: ID(1), poster: POSTER, target: TARGET, amount: '10000' });
  t.advance(120_000);
  await sweepBounties(t.deps, [kill()]);
  return t;
}

describe('bounty amounts and targets', () => {
  it('accepts whole Solaris from the minimum up', () => {
    expect(bountyAmount('1000')).toBe('1000');
    expect(() => bountyAmount('999')).toThrow(expect.objectContaining({ code: 'BOUNTY_TOO_SMALL' }));
    for (const bad of ['1.5', '-5', '1e6', '', 'abc', '10000000000000'])
      expect(() => bountyAmount(bad)).toThrow(expect.objectContaining({ code: 'INVALID_AMOUNT' }));
  });

  it('finds exactly one target by name, ignoring case', () => {
    const targets = [TARGET, { id: '44', name: 'Rabban' }];
    expect(resolveTarget(targets, ' feyd ')).toEqual(TARGET);
    expect(() => resolveTarget(targets, 'Paul')).toThrow(expect.objectContaining({ code: 'TARGET_NOT_FOUND' }));
    expect(() => resolveTarget([TARGET, { id: '55', name: 'FEYD' }], 'Feyd')).toThrow(
      expect.objectContaining({ code: 'TARGET_AMBIGUOUS' }),
    );
  });
});

describe('posting', () => {
  it('reserves the Solaris in the poster’s bank before the bounty goes on the board', async () => {
    const t = setup();
    const bounty = await postBounty(t.deps, { id: ID(1), poster: POSTER, target: TARGET, amount: '10000' });
    expect(bounty.state).toBe('open');
    expect(bounty.expiresAt).toBe(T0 + BOUNTY_TTL_MS);
    expect(t.vault.balance(POSTER.owner)).toBe(40_000n);
    expect(t.vault.holds.get(`${POSTER.owner}|bounty:${ID(1)}`)).toBe(10_000n);
    // The same idempotency key returns the same bounty and reserves nothing more.
    await postBounty(t.deps, { id: ID(1), poster: POSTER, target: TARGET, amount: '10000' });
    expect(t.vault.balance(POSTER.owner)).toBe(40_000n);
  });

  it('cancels a bounty the bank cannot cover without reserving anything', async () => {
    const t = setup();
    await expect(
      postBounty(t.deps, { id: ID(1), poster: POSTER, target: TARGET, amount: '60000' }),
    ).rejects.toMatchObject({ code: 'INSUFFICIENT_BANK_FUNDS' });
    expect(t.bounties.rows.get(ID(1))?.state).toBe('cancelled');
    expect(t.vault.balance(POSTER.owner)).toBe(50_000n);
  });

  it('refuses a bounty on the poster’s own character and more than five at once', async () => {
    const t = setup();
    await expect(
      postBounty(t.deps, { id: ID(1), poster: POSTER, target: { id: '11', name: 'Leto' }, amount: '1000' }),
    ).rejects.toMatchObject({ code: 'OWN_CHARACTER' });
    for (let n = 1; n <= 5; n += 1)
      await postBounty(t.deps, { id: ID(n), poster: POSTER, target: TARGET, amount: '1000' });
    await expect(
      postBounty(t.deps, { id: ID(6), poster: POSTER, target: TARGET, amount: '1000' }),
    ).rejects.toMatchObject({
      code: 'TOO_MANY_BOUNTIES',
    });
  });
});

describe('matching kills', () => {
  const bounty = {
    id: ID(1),
    rev: 2,
    state: 'open',
    poster: POSTER,
    target: TARGET,
    amount: '1000',
    createdAt: T0,
    updatedAt: T0,
    expiresAt: T0 + BOUNTY_TTL_MS,
  } satisfies Bounty;

  it('takes the earliest kill of the target after the bounty went up', () => {
    const early = kill({ id: 'k0', at: T0 - 1 });
    const late = kill({ id: 'k2', at: T0 + 120_000 });
    expect(matchKill(bounty, [late, early, kill()])?.id).toBe('k1');
  });

  it('matches by id when the Console reports one, else by name', () => {
    expect(matchKill(bounty, [kill({ victimId: '99' })])).toBeNull();
    expect(matchKill(bounty, [kill({ victimId: null, victimName: 'FEYD' })])?.id).toBe('k1');
  });

  it('never counts the poster’s own kill, a kill after the end or one refused before', () => {
    expect(matchKill(bounty, [kill({ killerId: '11' })])).toBeNull();
    expect(matchKill(bounty, [kill({ at: bounty.expiresAt + 1 })])).toBeNull();
    expect(matchKill({ ...bounty, skipped: ['k1'] }, [kill()])).toBeNull();
  });
});

describe('collecting', () => {
  it('pays the killer’s bank from the poster’s reservation exactly once', async () => {
    const t = await wonBounty();
    expect(t.bounties.rows.get(ID(1))?.state).toBe('won');
    const paid = await claimBounty(t.deps, claimant());
    expect(paid.state).toBe('claimed');
    expect(t.vault.balance(HUNTER.owner)).toBe(10_000n);
    expect(t.vault.balance(POSTER.owner)).toBe(40_000n);
    expect(t.vault.holds.size).toBe(0);
    expect(t.bounties.notices).toEqual([`claimed:${POSTER.owner}:${ID(1)}`]);
    await claimBounty(t.deps, claimant());
    expect(t.vault.balance(HUNTER.owner)).toBe(10_000n);
  });

  it('refuses anyone but the killer, without reopening the bounty', async () => {
    const t = await wonBounty();
    await expect(
      claimBounty(t.deps, claimant({ ids: new Set(['77']), characterName: 'Duncan' })),
    ).rejects.toMatchObject({
      code: 'NOT_YOUR_KILL',
    });
    expect(t.bounties.rows.get(ID(1))?.state).toBe('won');
  });

  it('refuses the poster and puts the bounty back on the board', async () => {
    const t = await wonBounty();
    await expect(
      claimBounty(t.deps, claimant({ claimant: { owner: POSTER.owner, name: 'Leto' } })),
    ).rejects.toMatchObject({ code: 'OWN_BOUNTY' });
    const row = t.bounties.rows.get(ID(1))!;
    expect(row.state).toBe('open');
    expect(row.skipped).toEqual(['k1']);
    expect(t.vault.holds.size).toBe(1);
  });

  it('refuses a guildmate of the target and reopens the bounty', async () => {
    const t = await wonBounty();
    await expect(claimBounty(t.deps, claimant({ guildOf: vi.fn(async () => 'g-same') }))).rejects.toMatchObject({
      code: 'SAME_GUILD',
    });
    expect(t.bounties.rows.get(ID(1))?.state).toBe('open');
  });

  it('keeps the win when guilds cannot be checked', async () => {
    const t = await wonBounty();
    await expect(
      claimBounty(t.deps, claimant({ guildOf: vi.fn(async () => Promise.reject(new Error('down'))) })),
    ).rejects.toMatchObject({ code: 'GUILD_CHECK_UNAVAILABLE' });
    expect(t.bounties.rows.get(ID(1))?.state).toBe('won');
  });

  it('pays several bounties for one kill but only one kill of the same target per day', async () => {
    const t = setup();
    await postBounty(t.deps, { id: ID(1), poster: POSTER, target: TARGET, amount: '1000' });
    await postBounty(t.deps, { id: ID(2), poster: POSTER, target: TARGET, amount: '2000' });
    t.advance(120_000);
    await sweepBounties(t.deps, [kill()]);
    await claimBounty(t.deps, claimant({ id: ID(1) }));
    await claimBounty(t.deps, claimant({ id: ID(2) }));
    expect(t.vault.balance(HUNTER.owner)).toBe(3_000n);

    await postBounty(t.deps, { id: ID(3), poster: POSTER, target: TARGET, amount: '1000' });
    t.advance(60_000);
    await sweepBounties(t.deps, [kill({ id: 'k2', at: t.at() })]);
    await expect(claimBounty(t.deps, claimant({ id: ID(3) }))).rejects.toMatchObject({ code: 'BOUNTY_COOLDOWN' });
    expect(t.bounties.rows.get(ID(3))?.state).toBe('open');
  });

  it('waits for room when the killer’s bank is full, then finishes from the sweep', async () => {
    const t = await wonBounty();
    t.vault.sol.set(HUNTER.owner, 10n ** 15n - 5n);
    const waiting = await claimBounty(t.deps, claimant());
    expect(waiting).toMatchObject({ state: 'paying', waitingOn: 'BALANCE_LIMIT' });
    expect(t.vault.holds.size).toBe(1);
    t.vault.sol.set(HUNTER.owner, 0n);
    await sweepBounties(t.deps, null);
    expect(t.bounties.rows.get(ID(1))?.state).toBe('claimed');
    expect(t.vault.balance(HUNTER.owner)).toBe(10_000n);
  });
});

describe('taking down and running out', () => {
  it('lets the poster take down an open bounty and refunds it', async () => {
    const t = setup();
    await postBounty(t.deps, { id: ID(1), poster: POSTER, target: TARGET, amount: '10000' });
    await expect(cancelBounty(t.deps, { id: ID(1), by: 'poster', owner: HUNTER.owner })).rejects.toMatchObject({
      code: 'BOUNTY_NOT_FOUND',
    });
    const done = await cancelBounty(t.deps, { id: ID(1), by: 'poster', owner: POSTER.owner });
    expect(done.state).toBe('cancelled');
    expect(t.vault.balance(POSTER.owner)).toBe(50_000n);
  });

  it('stops the poster but not staff once a kill is recorded', async () => {
    const t = await wonBounty();
    await expect(cancelBounty(t.deps, { id: ID(1), by: 'poster', owner: POSTER.owner })).rejects.toMatchObject({
      code: 'BOUNTY_WON',
    });
    expect((await cancelBounty(t.deps, { id: ID(1), by: 'staff', owner: 'staff' })).state).toBe('cancelled');
    expect(t.vault.balance(POSTER.owner)).toBe(50_000n);
  });

  it('puts an uncollected win back on the board after the claim window', async () => {
    const t = await wonBounty();
    t.advance(CLAIM_WINDOW_MS);
    const sweep = await sweepBounties(t.deps, [kill()]);
    expect(sweep.reopened).toBe(1);
    expect(t.bounties.rows.get(ID(1))).toMatchObject({ state: 'open', skipped: ['k1'], kill: null });
  });

  it('refunds a bounty that ran out', async () => {
    const t = setup();
    await postBounty(t.deps, { id: ID(1), poster: POSTER, target: TARGET, amount: '10000' });
    t.advance(BOUNTY_TTL_MS);
    expect((await sweepBounties(t.deps, [])).refunded).toBe(1);
    expect(t.bounties.rows.get(ID(1))?.state).toBe('expired');
    expect(t.vault.balance(POSTER.owner)).toBe(50_000n);
    expect(t.bounties.notices).toEqual([`expired:${POSTER.owner}:${ID(1)}`]);
  });
});

describe('combat feed', () => {
  it('keeps unique names as targets and reads kills with or without ids', () => {
    const feed = parseCombatFeed({
      supported: true,
      leaderboard: [
        { controllerId: '33', name: 'Feyd', kills: 1, deaths: 2 },
        { controllerId: 44, name: 'Twin', kills: 0, deaths: 1 },
        { controllerId: '45', name: 'twin', kills: 0, deaths: 1 },
        { controllerId: '46', name: 'Unknown Player', kills: 0, deaths: 1 },
      ],
      recentKills: [
        { id: 'a:1', time: '2026-12-12T12:01:00Z', killer: 'Gurney', victim: 'Feyd', killerId: '22', victimId: '33' },
        { time: '2026-12-12T12:02:00Z', killer: 'Gurney', victim: 'Feyd' },
        { time: 'not a time', killer: 'X', victim: 'Y' },
      ],
    })!;
    expect(feed.targets).toEqual([{ id: '33', name: 'Feyd' }]);
    expect(feed.kills).toHaveLength(2);
    expect(feed.kills[0]).toMatchObject({ id: 'a:1', killerId: '22', victimId: '33' });
    expect(feed.kills[1]).toMatchObject({ killerId: null, victimName: 'Feyd' });
    expect(feed.kills[1]!.id).toMatch(/^k:/);
  });

  it('is null when combat is not recorded and throws on a malformed reply', () => {
    expect(parseCombatFeed({ supported: false })).toBeNull();
    expect(() => parseCombatFeed({ leaderboard: 'x' })).toThrow();
    expect(() => parseCombatFeed(null)).toThrow();
  });
});
