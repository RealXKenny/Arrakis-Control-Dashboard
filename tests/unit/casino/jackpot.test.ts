import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  env: { LOG_LEVEL: 'FATAL', NODE_ENV: 'test', BANK_ENABLED: true, CASINO_JACKPOT_SHARE_BPS: 100 },
  vault: vi.fn(async (..._args: unknown[]) => true),
  audit: vi.fn(async (..._args: unknown[]) => undefined),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => mocks.env }));
vi.mock('../../../src/features/bank/server/vault-store', () => ({ vaultStore: { apply: mocks.vault } }));

import { jackpotShare, pickJackpotWinner } from '../../../src/features/casino/jackpot';
import {
  contributeToJackpot,
  jackpotView,
  loadJackpotDraw,
  loadJackpotWeek,
  resetJackpotForTests,
  tickJackpot,
} from '../../../src/features/casino/server/jackpot-store';
import { startRound, type EngineDeps } from '../../../src/features/casino/engine/round';
import { engineError, type GameModule } from '../../../src/features/casino/engine/types';
import { build, O, S } from '../../helpers/casino-engine';

/** Weekly community jackpot (#126). */

// Monday 2027-02-01 00:00 UTC starts the week; the draw is due from Monday 2027-02-08.
const WEEK = Date.UTC(2027, 1, 1, 5); // Monday 12:00 AM Eastern
const DAY = 86_400_000;
const NEXT = WEEK + 7 * DAY;

beforeEach(() => {
  resetJackpotForTests();
  mocks.vault.mockClear();
  mocks.audit.mockClear();
  mocks.env.BANK_ENABLED = true;
  mocks.env.CASINO_JACKPOT_SHARE_BPS = 100;
});

describe('jackpot arithmetic', () => {
  it('takes the share in basis points, rounded down, and never more than 10%', () => {
    expect(jackpotShare(10_000n, 100)).toBe(100n);
    expect(jackpotShare(99n, 100)).toBe(0n);
    expect(jackpotShare(1_000n, 250)).toBe(25n);
    expect(jackpotShare(1_000n, 5_000)).toBe(100n);
    expect(jackpotShare(1_000n, 0)).toBe(0n);
    expect(jackpotShare(-5n, 100)).toBe(0n);
  });

  it('maps a ticket number to an owner by sorted id and ticket counts', () => {
    const entries = [
      { owner: 'zed', tickets: 1 },
      { owner: 'amy', tickets: 2 },
      { owner: 'bob', tickets: 0 },
    ];
    expect(pickJackpotWinner(entries, 0)?.owner).toBe('amy');
    expect(pickJackpotWinner(entries, 1)?.owner).toBe('amy');
    expect(pickJackpotWinner(entries, 2)?.owner).toBe('zed');
    expect(pickJackpotWinner(entries, 3)).toBeNull();
  });
});

describe('contributions', () => {
  it('adds the share and one ticket per settled round to the week the round settled in', async () => {
    await contributeToJackpot({ owner: 'amy', wager: '10000' }, WEEK + DAY);
    await contributeToJackpot({ owner: 'amy', wager: '50' }, WEEK + 2 * DAY);
    await contributeToJackpot({ owner: 'bob', wager: '2000' }, WEEK + 6 * DAY);
    await contributeToJackpot({ owner: 'cat', wager: '5000' }, NEXT + 1);
    const week = await loadJackpotWeek('2027-02-01');
    expect(week.pot).toBe(120n);
    expect(week.tickets).toBe(3);
    expect(week.entries).toEqual(
      expect.arrayContaining([
        { owner: 'amy', tickets: 2 },
        { owner: 'bob', tickets: 1 },
      ]),
    );
    expect((await loadJackpotWeek('2027-02-08')).pot).toBe(50n);
  });

  it('does nothing while the share is 0', async () => {
    mocks.env.CASINO_JACKPOT_SHARE_BPS = 0;
    await contributeToJackpot({ owner: 'amy', wager: '10000' }, WEEK + DAY);
    expect((await loadJackpotWeek('2027-02-01')).tickets).toBe(0);
    expect(await tickJackpot(NEXT + DAY)).toEqual({ drawn: 0, paid: 0, waiting: 0 });
  });
});

describe('weekly draw', () => {
  it('draws once after the week ends, pays the winner’s bank once and audits both', async () => {
    await contributeToJackpot({ owner: 'amy', wager: '10000' }, WEEK + DAY);
    await contributeToJackpot({ owner: 'bob', wager: '10000' }, WEEK + DAY);
    await contributeToJackpot({ owner: 'bob', wager: '10000' }, WEEK + DAY);
    expect(await tickJackpot(WEEK + 6 * DAY, () => 0)).toEqual({ drawn: 0, paid: 0, waiting: 0 });

    const pick = vi.fn(() => 2); // tickets: amy 0, bob 1-2
    expect(await tickJackpot(NEXT + 60_000, pick)).toMatchObject({ drawn: 1, paid: 1 });
    expect(pick).toHaveBeenCalledWith(3);
    expect(mocks.vault).toHaveBeenCalledTimes(1);
    expect(mocks.vault).toHaveBeenCalledWith('bob', {
      type: 'credit_solaris',
      key: 'jackpot:2027-02-01',
      amount: 300n,
      flow: 'casino-jackpot',
    });
    const draw = await loadJackpotDraw('2027-02-01');
    expect(draw).toMatchObject({ state: 'won', winner: 'bob', ticket: 2, pot: '300', tickets: 3 });
    expect(draw?.paidAt).toBeGreaterThan(0);
    const events = mocks.audit.mock.calls.map(([event]) => (event as { event: string }).event);
    expect(events).toEqual(['casino.jackpot_drawn', 'casino.jackpot_paid']);

    // Later ticks neither draw again nor pay twice.
    expect(await tickJackpot(NEXT + DAY, () => 0)).toMatchObject({ drawn: 0, paid: 0 });
    expect(mocks.vault).toHaveBeenCalledTimes(1);
  });

  it('keeps the pot waiting while the bank is closed or full, auditing the refusal once', async () => {
    await contributeToJackpot({ owner: 'amy', wager: '10000' }, WEEK + DAY);
    mocks.env.BANK_ENABLED = false;
    expect(await tickJackpot(NEXT + 1, () => 0)).toMatchObject({ drawn: 1, waiting: 1 });
    expect(await tickJackpot(NEXT + 2, () => 0)).toMatchObject({ waiting: 1 });
    expect(mocks.vault).not.toHaveBeenCalled();

    mocks.env.BANK_ENABLED = true;
    mocks.vault.mockRejectedValueOnce(Object.assign(new Error('full'), { code: 'BALANCE_LIMIT' }));
    expect(await tickJackpot(NEXT + 3, () => 0)).toMatchObject({ waiting: 1 });
    expect(await tickJackpot(NEXT + 4, () => 0)).toMatchObject({ paid: 1 });
    const events = mocks.audit.mock.calls.map(([event]) => (event as { event: string }).event);
    expect(events.filter((event) => event === 'casino.jackpot_payout_waiting')).toHaveLength(1);
    expect(events.at(-1)).toBe('casino.jackpot_paid');
  });

  it('rethrows an uncertain vault failure so the same step key is retried', async () => {
    await contributeToJackpot({ owner: 'amy', wager: '10000' }, WEEK + DAY);
    mocks.vault.mockRejectedValueOnce(new Error('redis timeout'));
    await expect(tickJackpot(NEXT + 1, () => 0)).rejects.toThrow('redis timeout');
    expect(await tickJackpot(NEXT + 2, () => 0)).toMatchObject({ drawn: 0, paid: 1 });
    expect(mocks.vault).toHaveBeenCalledTimes(2);
    expect(mocks.vault.mock.calls[1]![1]).toMatchObject({ key: 'jackpot:2027-02-01' });
  });

  it('makes no draw for a week nobody played', async () => {
    expect(await tickJackpot(NEXT + 1, () => 0)).toEqual({ drawn: 0, paid: 0, waiting: 0 });
    expect(await loadJackpotDraw('2027-02-01')).toBeNull();
    expect((await jackpotView('amy', NEXT + 2)).last).toBeNull();
  });
});

describe('page view', () => {
  it('shows the pot, the member’s own tickets and only whether they won', async () => {
    await contributeToJackpot({ owner: 'amy', wager: '10000' }, WEEK + DAY);
    await contributeToJackpot({ owner: 'bob', wager: '20000' }, WEEK + DAY);
    const during = await jackpotView('amy', WEEK + 2 * DAY);
    expect(during).toMatchObject({
      enabled: true,
      shareBps: 100,
      week: { id: '2027-02-01', endsAt: NEXT, pot: '300', tickets: 2, yourTickets: 1 },
      last: null,
    });
    await tickJackpot(NEXT + 1, () => 1); // bob
    const bob = await jackpotView('bob', NEXT + 2);
    expect(bob.last).toMatchObject({ youWon: true, paid: true, pot: '300', tickets: 2 });
    const amy = await jackpotView('amy', NEXT + 2);
    expect(amy.last).toMatchObject({ youWon: false, paid: false });
    expect(JSON.stringify(amy)).not.toContain('bob');
  });
});

describe('round engine hook', () => {
  const flip: GameModule<{ win: boolean }, never> = {
    id: 'flip',
    minWager: 1n,
    maxWager: 1000n,
    parseParams: () => ({}),
    parseAction: () => {
      throw engineError('INVALID_ACTION', 'none');
    },
    start: () => ({ state: { win: false }, settlement: { payout: 0n, result: { win: false } } }),
    act: (state) => ({ state }),
    view: (state) => state,
  };

  it('contributes once per settled round and never fails the round when the jackpot is down', async () => {
    const harness = build(1000n, { flip: flip as GameModule });
    const contribute = vi.fn(async (_round: unknown) => undefined);
    const deps: EngineDeps = { ...harness.deps, jackpot: { contribute } };
    const view = await startRound(deps, {
      owner: O,
      server: S,
      game: 'flip',
      wager: '100',
      idempotencyKey: 'jp-key-01',
    });
    expect(view.status).toBe('settled');
    expect(contribute).toHaveBeenCalledTimes(1);
    expect(contribute.mock.calls[0]![0]).toMatchObject({ owner: O, wager: '100', status: 'settled' });

    const failing = vi.fn(async () => {
      throw new Error('redis down');
    });
    const down: EngineDeps = { ...harness.deps, jackpot: { contribute: failing } };
    const second = await startRound(down, {
      owner: O,
      server: S,
      game: 'flip',
      wager: '100',
      idempotencyKey: 'jp-key-02',
    });
    expect(second.status).toBe('settled');
    expect(harness.deps.audit).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'casino.jackpot_contribution_failed', outcome: 'failure' }),
    );
  });
});
