import { beforeEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({ BANK_ENABLED: true, LOG_LEVEL: 'FATAL' }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => env }));

import {
  economyCounter,
  noteEconomyEvent,
  resetWeeklyEconomy,
  weeklyEconomyView,
} from '../../../src/features/bank/server/weekly-economy';

// Wednesday 2026-12-09; the recap shows the week before: Monday 2026-11-30.
const LAST_WEEK = Date.parse('2026-12-02T12:00:00.000Z');
const NOW = Date.parse('2026-12-09T12:00:00.000Z');
const ok = (event: string, data: Record<string, unknown>) => ({ event, outcome: 'success', data });

beforeEach(() => {
  resetWeeklyEconomy();
  env.BANK_ENABLED = true;
});

describe('weekly bank and bounty totals', () => {
  it('counts only completed Solari deposits, withdrawals and paid bounties', () => {
    expect(economyCounter(ok('bank.deposit.completed', { asset: 'solaris', amount: '5000' }))).toEqual({
      counter: 'deposit',
      amount: '5000',
    });
    expect(economyCounter(ok('bank.withdrawal.completed', { asset: 'item', quantity: 3 }))).toEqual({
      counter: 'withdrawal',
      amount: '0',
    });
    expect(economyCounter(ok('bank.bounty.claimed', { amount: '200000' }))?.counter).toBe('bounty');
    expect(economyCounter({ event: 'bank.deposit.completed', outcome: 'failure', data: {} })).toBeNull();
    expect(economyCounter(ok('bank.deposit.started', { asset: 'solaris', amount: '1' }))).toBeNull();
    expect(economyCounter(ok('bank.deposit.completed', { asset: 'solaris', amount: '-5' }))?.amount).toBe('0');
  });

  it("serves last week's totals and largest amounts, never who moved them", async () => {
    await noteEconomyEvent(ok('bank.deposit.completed', { asset: 'solaris', amount: '500000' }), LAST_WEEK);
    await noteEconomyEvent(ok('bank.deposit.completed', { asset: 'solaris', amount: '20400' }), LAST_WEEK);
    await noteEconomyEvent(ok('bank.deposit.completed', { asset: 'item', quantity: 2 }), LAST_WEEK);
    await noteEconomyEvent(ok('bank.withdrawal.completed', { asset: 'solaris', amount: '250000' }), LAST_WEEK);
    await noteEconomyEvent(ok('bank.bounty.claimed', { amount: '200000', poster: '1' }), LAST_WEEK);
    await noteEconomyEvent(ok('bank.bounty.claimed', { amount: '50000' }), LAST_WEEK);
    // This week's events are not in last week's totals.
    await noteEconomyEvent(ok('bank.deposit.completed', { asset: 'solaris', amount: '9' }), NOW);
    const view = await weeklyEconomyView(NOW);
    expect(view).toEqual({
      last: {
        id: '2026-11-30',
        bank: {
          deposits: 3,
          withdrawals: 1,
          depositedSolari: '520400',
          withdrawnSolari: '250000',
          biggestDeposit: '500000',
          biggestWithdrawal: '250000',
        },
        bounties: { claimed: 2, paidSolari: '250000', biggest: '200000' },
      },
    });
  });

  it('serves nothing while the bank is switched off', async () => {
    env.BANK_ENABLED = false;
    expect(await weeklyEconomyView(NOW)).toBeNull();
  });
});
