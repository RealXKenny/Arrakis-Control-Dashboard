import { describe, expect, it } from 'vitest';
import {
  RECURRING_VERIFY_GRACE_MS,
  followingRun,
  nextRunAfter,
  publicRecurring,
  type RecurringTransfer,
} from '../../../src/features/bank/recurring/model';
import {
  acceptRecurring,
  cancelRecurring,
  createGuildRecurring,
  createMemberRecurring,
  pauseRecurring,
  resumeRecurring,
  runRecurring,
  tickRecurring,
  type GuildPayment,
  type RecurringDeps,
} from '../../../src/features/bank/recurring/service';
import type { VaultOperation } from '../../../src/features/bank/transfers/service';

const DAY = 86_400_000;
const T0 = Date.UTC(2027, 0, 31, 12, 0, 0);

/** In-memory deps: vaults with holds and idempotent step keys like the Lua vault script. */
function harness(options: { balances?: Record<string, bigint>; maxBalance?: bigint } = {}) {
  let now = T0;
  let ids = 0;
  let codes = 0;
  const orders = new Map<string, RecurringTransfer>();
  const lists = new Map<string, string[]>();
  const vaults = new Map<string, bigint>(Object.entries(options.balances ?? {}));
  const holds = new Map<string, bigint>();
  const steps = new Set<string>();
  const ops: string[] = [];
  const audits: string[] = [];
  const roster = { member: true as boolean | null };
  const guild = { result: { outcome: 'paid' } as GuildPayment, keys: [] as string[] };
  const list = (owner: string, id: string) =>
    lists.set(owner, [id, ...(lists.get(owner) ?? []).filter((x) => x !== id)]);
  const error = (code: string) => Object.assign(new Error(code), { code });
  const deps: RecurringDeps = {
    store: {
      async create(order) {
        if ([...orders.values()].some((row) => row.code && row.code === order.code)) throw error('CODE_TAKEN');
        orders.set(order.id, structuredClone(order));
        list(order.payer.owner, order.id);
      },
      async get(id) {
        const order = orders.get(id);
        return order ? structuredClone(order) : null;
      },
      async save(order, patch, opts = {}) {
        const stored = orders.get(order.id)!;
        if (stored.rev !== order.rev) throw error('STATE_CONFLICT');
        const next = { ...order, ...patch, rev: order.rev + 1 } as RecurringTransfer;
        for (const key of Object.keys(next) as Array<keyof RecurringTransfer>)
          if (next[key] === undefined) delete next[key];
        orders.set(order.id, structuredClone(next));
        if (opts.listFor) list(opts.listFor, order.id);
        return next;
      },
      async byCode(code) {
        return [...orders.values()].find((row) => row.code === code) ?? null;
      },
      async listFor(owner) {
        return (lists.get(owner) ?? []).map((id) => structuredClone(orders.get(id)!));
      },
      async listDue(at) {
        return [...orders.values()]
          .filter((row) =>
            row.current
              ? true
              : row.state === 'active'
                ? row.nextRunAt <= at
                : row.state === 'pending' && (row.codeExpiresAt ?? 0) <= at,
          )
          .map((row) => row.id);
      },
    },
    async memberVault(owner: string, op: VaultOperation) {
      ops.push(`${owner}:${op.type}:${op.key}`);
      if (steps.has(op.key)) return;
      const balance = vaults.get(owner) ?? 0n;
      if (op.type === 'reserve_solaris') {
        if (balance < op.amount) throw error('INSUFFICIENT_FUNDS');
        vaults.set(owner, balance - op.amount);
        holds.set(`${owner}|${op.holdId}`, op.amount);
      } else if (op.type === 'credit_solaris') {
        if (balance + op.amount > (options.maxBalance ?? 10n ** 15n)) throw error('BALANCE_LIMIT');
        vaults.set(owner, balance + op.amount);
      } else if (op.type === 'release') {
        const held = holds.get(`${owner}|${op.holdId}`);
        if (held === undefined) throw error('HOLD_NOT_FOUND');
        vaults.set(owner, balance + held);
        holds.delete(`${owner}|${op.holdId}`);
      } else if (op.type === 'finalize') {
        if (!holds.delete(`${owner}|${op.holdId}`)) throw error('HOLD_NOT_FOUND');
      }
      steps.add(op.key);
    },
    async payGuild(_order, key) {
      guild.keys.push(key);
      return guild.result;
    },
    async onGuildRoster() {
      return roster.member;
    },
    now: () => now,
    newId: () => `rt_${String(++ids).padStart(32, '0')}`,
    newCode: () => `CODE${String(++codes).padStart(4, '2')}`.replace(/[01]/g, '2'),
    audit: (event) => audits.push(event.event),
  };
  return {
    deps,
    vaults,
    holds,
    ops,
    audits,
    roster,
    guild,
    orders,
    advance: (ms: number) => (now += ms),
    at: () => now,
  };
}

const payer = { owner: 'payer', name: 'Paul' };
const friend = { owner: 'friend', name: 'Chani' };

describe('recurring transfer schedule (#167)', () => {
  it('pays weekly every seven days', () => {
    expect(followingRun(T0, 'week', 31)).toBe(T0 + 7 * DAY);
  });

  it('keeps the day of month, using the last day of shorter months', () => {
    const feb = followingRun(T0, 'month', 31);
    expect(new Date(feb).toISOString()).toBe('2027-02-28T12:00:00.000Z');
    const march = followingRun(feb, 'month', 31);
    expect(new Date(march).toISOString()).toBe('2027-03-31T12:00:00.000Z');
    expect(new Date(followingRun(Date.UTC(2027, 11, 15), 'month', 15)).toISOString()).toBe('2028-01-15T00:00:00.000Z');
  });

  it('skips dates that are already past instead of paying them later', () => {
    const next = nextRunAfter(T0, T0 + 20 * DAY, 'week', 31);
    expect(next).toBe(T0 + 21 * DAY);
  });
});

describe('recurring transfers to another member (#167)', () => {
  async function accepted(h: ReturnType<typeof harness>) {
    const order = await createMemberRecurring(h.deps, { payer, amount: '500', every: 'week' });
    expect(order.state).toBe('pending');
    expect(order.code).toMatch(/^[A-Z2-9]{8}$/);
    return acceptRecurring(h.deps, { recipient: friend, code: order.code!.toLowerCase() });
  }

  it('waits for the code, then pays every week from bank to bank', async () => {
    const h = harness({ balances: { payer: 1200n } });
    const order = await accepted(h);
    expect(order.state).toBe('active');
    expect(await runRecurring(h.deps, order.id)).toBe('paid');
    expect(h.vaults.get('payer')).toBe(700n);
    expect(h.vaults.get('friend')).toBe(500n);
    expect(h.holds.size).toBe(0);
    // Not due again until a week later.
    expect(await runRecurring(h.deps, order.id)).toBe('idle');
    h.advance(7 * DAY);
    expect((await tickRecurring(h.deps)).paid).toBe(1);
    expect(h.vaults.get('friend')).toBe(1000n);
    // Third week: only 200 left, so the payment is skipped and nothing stays reserved.
    h.advance(7 * DAY);
    expect(await runRecurring(h.deps, order.id)).toBe('skipped');
    expect(h.vaults.get('payer')).toBe(200n);
    expect(h.holds.size).toBe(0);
    const stored = h.orders.get(order.id)!;
    expect(stored.history[0]).toMatchObject({ n: 3, outcome: 'skipped', reason: 'INSUFFICIENT_FUNDS' });
    expect(stored.state).toBe('active');
    expect(h.audits).toContain('bank.recurring.skipped');
  });

  it('gives the reservation back when the recipient bank is full', async () => {
    const h = harness({ balances: { payer: 1000n, friend: 900n }, maxBalance: 1000n });
    const order = await accepted(h);
    expect(await runRecurring(h.deps, order.id)).toBe('skipped');
    expect(h.vaults.get('payer')).toBe(1000n);
    expect(h.orders.get(order.id)!.history[0].reason).toBe('RECEIVER_LIMIT');
  });

  it('finishes an interrupted payment with the same steps and never pays twice', async () => {
    const h = harness({ balances: { payer: 1000n } });
    const order = await accepted(h);
    // A crash after the payment started: `current` is recorded and the reserve and credit already happened.
    const started = await h.deps.store.save(order, { current: { n: 1, since: h.at() } });
    await h.deps.memberVault('payer', {
      type: 'reserve_solaris',
      key: `r:${order.id}:1:reserve`,
      holdId: `r:${order.id}:1`,
      amount: 500n,
    });
    await h.deps.memberVault('friend', { type: 'credit_solaris', key: `r:${order.id}:1:credit`, amount: 500n });
    expect(started.current?.n).toBe(1);
    expect(await runRecurring(h.deps, order.id)).toBe('paid');
    expect(h.vaults.get('payer')).toBe(500n);
    expect(h.vaults.get('friend')).toBe(500n);
    expect(h.orders.get(order.id)!.runs).toBe(1);
  });

  it('refuses your own code, unknown codes and expired codes', async () => {
    const h = harness();
    const order = await createMemberRecurring(h.deps, { payer, amount: '10', every: 'month' });
    await expect(acceptRecurring(h.deps, { recipient: payer, code: order.code! })).rejects.toMatchObject({
      code: 'RECURRING_OWN',
    });
    await expect(acceptRecurring(h.deps, { recipient: friend, code: 'ZZZZZZZZ' })).rejects.toMatchObject({
      code: 'RECURRING_NOT_FOUND',
    });
    h.advance(8 * DAY);
    await expect(acceptRecurring(h.deps, { recipient: friend, code: order.code! })).rejects.toMatchObject({
      code: 'RECURRING_NOT_FOUND',
    });
    expect(await runRecurring(h.deps, order.id)).toBe('expired');
    expect(h.orders.get(order.id)).toMatchObject({ state: 'cancelled', cancelledBy: 'system' });
    expect(h.orders.get(order.id)!.code).toBeUndefined();
  });

  it('pauses, resumes without paying missed dates, and either side can cancel', async () => {
    const h = harness({ balances: { payer: 5000n } });
    const order = await accepted(h);
    await runRecurring(h.deps, order.id);
    await pauseRecurring(h.deps, { owner: 'payer', id: order.id });
    await expect(pauseRecurring(h.deps, { owner: 'friend', id: order.id })).rejects.toMatchObject({
      code: 'RECURRING_NOT_FOUND',
    });
    h.advance(30 * DAY);
    expect(await runRecurring(h.deps, order.id)).toBe('idle');
    const resumed = await resumeRecurring(h.deps, { owner: 'payer', id: order.id });
    expect(resumed.nextRunAt).toBe(T0 + 35 * DAY);
    expect(h.vaults.get('friend')).toBe(500n);
    const cancelled = await cancelRecurring(h.deps, { owner: 'friend', id: order.id });
    expect(cancelled).toMatchObject({ state: 'cancelled', cancelledBy: 'recipient' });
    h.advance(10 * DAY);
    expect(await runRecurring(h.deps, order.id)).toBe('idle');
    await expect(cancelRecurring(h.deps, { owner: 'stranger', id: order.id })).rejects.toMatchObject({
      code: 'RECURRING_NOT_FOUND',
    });
  });

  it('limits how many a member pays and validates the amount', async () => {
    const h = harness();
    for (let i = 0; i < 5; i += 1) await createMemberRecurring(h.deps, { payer, amount: '1', every: 'week' });
    await expect(createMemberRecurring(h.deps, { payer, amount: '1', every: 'week' })).rejects.toMatchObject({
      code: 'RECURRING_LIMIT',
    });
    await expect(createMemberRecurring(harness().deps, { payer, amount: '0', every: 'week' })).rejects.toBeTruthy();
    await expect(
      createMemberRecurring(harness().deps, { payer, amount: '5', every: 'day' as 'week' }),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
  });

  it('shows the code only to the payer and never an account id', async () => {
    const h = harness({ balances: { payer: 1000n } });
    const pending = await createMemberRecurring(h.deps, { payer, amount: '5', every: 'week' });
    expect(publicRecurring(pending, 'payer').code).toBe(pending.code);
    const order = await acceptRecurring(h.deps, { recipient: friend, code: pending.code! });
    const forFriend = publicRecurring(order, 'friend');
    expect(forFriend).toMatchObject({
      role: 'recipient',
      otherName: 'Paul',
      code: null,
      canPause: false,
      canCancel: true,
    });
    expect(JSON.stringify(forFriend)).not.toContain('payer"');
    expect(JSON.stringify(publicRecurring(order, 'payer'))).not.toContain('friend');
  });
});

describe('recurring transfers into a guild bank (#167)', () => {
  const setup = {
    payer,
    guildId: 'g1',
    guildName: 'House Atreides',
    memberId: 'm1',
    amount: '100',
    every: 'month' as const,
  };

  it('pays as a guild deposit with a key per payment', async () => {
    const h = harness();
    const order = await createGuildRecurring(h.deps, setup);
    expect(order.state).toBe('active');
    expect(await runRecurring(h.deps, order.id)).toBe('paid');
    expect(h.guild.keys).toEqual([`rt-${order.id.slice(3)}-1`]);
    expect(h.guild.keys[0]).toMatch(/^[A-Za-z0-9_.-]{8,64}$/);
  });

  it('skips and pauses when the payer left the guild', async () => {
    const h = harness();
    const order = await createGuildRecurring(h.deps, setup);
    h.roster.member = false;
    expect(await runRecurring(h.deps, order.id)).toBe('skipped');
    expect(h.guild.keys).toEqual([]);
    expect(h.orders.get(order.id)).toMatchObject({ state: 'paused', pausedReason: 'LEFT_GUILD' });
  });

  it('waits while the roster cannot be read, then skips after the grace period', async () => {
    const h = harness();
    const order = await createGuildRecurring(h.deps, setup);
    h.roster.member = null;
    expect(await runRecurring(h.deps, order.id)).toBe('waiting');
    h.advance(RECURRING_VERIFY_GRACE_MS);
    expect(await runRecurring(h.deps, order.id)).toBe('skipped');
    expect(h.orders.get(order.id)!.history[0].reason).toBe('UNVERIFIED');
    expect(h.orders.get(order.id)!.state).toBe('active');
  });

  it('retries a guild payment the guild bank is still running, and keeps the same key', async () => {
    const h = harness();
    const order = await createGuildRecurring(h.deps, setup);
    h.guild.result = { outcome: 'busy' };
    expect(await runRecurring(h.deps, order.id)).toBe('waiting');
    expect(h.orders.get(order.id)!.current?.n).toBe(1);
    // A payment under way cannot be cancelled until it finishes.
    await expect(cancelRecurring(h.deps, { owner: 'payer', id: order.id })).rejects.toMatchObject({
      code: 'STATE_CONFLICT',
    });
    h.guild.result = { outcome: 'paid' };
    expect(await runRecurring(h.deps, order.id)).toBe('paid');
    expect(h.guild.keys).toEqual([`rt-${order.id.slice(3)}-1`, `rt-${order.id.slice(3)}-1`]);
  });
});
