import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({ BANK_ENABLED: true, LOG_LEVEL: 'FATAL' }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => env }));
const board = vi.hoisted(() => ({ reading: null as unknown }));
vi.mock('../../../src/features/solaris/server/leaderboard', () => ({ peekSolarisBoard: async () => board.reading }));

import { AdminEconomy } from '../../../src/features/admin/components/admin-economy';
import { noteEconomyEvent, resetWeeklyEconomy } from '../../../src/features/bank/server/weekly-economy';
import { economyFlowsOf, type StoredEntry } from '../../../src/features/casino/server/wallet-store';
import { buildEconomyView, economyWindow } from '../../../src/features/economy/model';
import { boardTotal, recordCirculation } from '../../../src/features/economy/server/circulation';
import {
  noteCirculation,
  noteEconomyFlow,
  noteEconomyFlows,
  readEconomyView,
  resetEconomyForTests,
} from '../../../src/features/economy/server/store';

const NOW = Date.parse('2027-03-15T12:00:00.000Z');
const DAY = 86_400_000;

beforeEach(() => {
  resetEconomyForTests();
  resetWeeklyEconomy();
  board.reading = null;
});

const entry = (patch: Partial<StoredEntry>): StoredEntry => ({
  seq: 1,
  id: 'tx:1',
  idempotencyKey: 'k',
  kind: 'settle',
  holdId: 'h',
  availableDelta: 0n,
  reservedDelta: 0n,
  availableAfter: 0n,
  reservedAfter: 0n,
  fingerprint: 'f',
  ...patch,
});

describe('economy overview model (#148)', () => {
  it('covers the last 30 UTC days, oldest first, ending today', () => {
    const days = economyWindow(NOW);
    expect(days).toHaveLength(30);
    expect(days[0]).toBe('2027-02-14');
    expect(days.at(-1)).toBe('2027-03-15');
  });

  it('adds sources, subtracts sinks, leaves movements out of the net and reads damaged counters as zero', () => {
    const view = buildEconomyView(
      [
        {
          day: '2027-03-14',
          fields: {
            'streak:n': '2',
            'streak:sum': '3000',
            'casino-payout:n': '1',
            'casino-payout:sum': '5000',
            'casino-stake:n': '3',
            'casino-stake:sum': '12000',
            'bank-deposit:n': '1',
            'bank-deposit:sum': '900000',
            'unknown:sum': '7',
            'event:sum': 'abc',
          },
        },
        { day: '2027-03-15', fields: { 'weekly-prize:n': '1', 'weekly-prize:sum': '500000' } },
        { day: '2020-01-01', fields: { 'streak:n': '1', 'streak:sum': '99' } },
      ],
      NOW,
    );
    const yesterday = view.days.find((day) => day.day === '2027-03-14')!;
    expect(yesterday.created).toBe('8000');
    expect(yesterday.removed).toBe('12000');
    expect(yesterday.net).toBe('-4000');
    expect(yesterday.flows['bank-deposit']).toEqual({ count: 1, solari: '900000' });
    expect(yesterday.flows.event).toBeUndefined();
    expect(view.totals.streak).toEqual({ count: 2, solari: '3000' });
    expect(view.created).toBe('508000');
    expect(view.removed).toBe('12000');
    expect(view.net).toBe('496000');
    expect(view.days.filter((day) => day.created !== '0')).toHaveLength(2);
  });

  it('shows the newest circulation reading of the window', () => {
    const view = buildEconomyView(
      [
        {
          day: '2027-03-13',
          fields: { circulation: '700', circulationPlayers: '4', circulationAt: String(NOW - 2 * DAY) },
        },
        {
          day: '2027-03-14',
          fields: { circulation: '900', circulationPlayers: '5', circulationAt: String(NOW - DAY) },
        },
        { day: '2027-03-15', fields: { circulation: 'bad', circulationAt: String(NOW) } },
      ],
      NOW,
    );
    expect(view.circulation).toEqual({ solari: '900', players: 5, at: NOW - DAY });
    expect(view.days.at(-1)!.circulation).toBeNull();
  });
});

describe('economy counters (#148)', () => {
  it('counts each flow on its UTC day and skips zero or malformed amounts', async () => {
    await noteEconomyFlow('achievement', 25_000n, NOW);
    await noteEconomyFlow('achievement', '5000', NOW);
    await noteEconomyFlow('achievement', 0n, NOW);
    await noteEconomyFlows([{ flow: 'casino-stake', amount: -4n }], NOW);
    await noteEconomyFlow('event', 1000n, NOW - DAY);
    const view = await readEconomyView(NOW);
    expect(view.totals.achievement).toEqual({ count: 2, solari: '30000' });
    expect(view.totals['casino-stake']).toEqual({ count: 0, solari: '0' });
    expect(view.days.at(-2)!.flows.event).toEqual({ count: 1, solari: '1000' });
  });

  it('feeds completed bank deposits, withdrawals and bounties from the existing bank events', async () => {
    const ok = (event: string, data: Record<string, unknown>) => ({ event, outcome: 'success' as const, data });
    await noteEconomyEvent(ok('bank.deposit.completed', { asset: 'solaris', amount: '400' }), NOW);
    await noteEconomyEvent(ok('bank.withdrawal.completed', { asset: 'item', quantity: 2 }), NOW);
    await noteEconomyEvent(ok('bank.bounty.claimed', { amount: '2000' }), NOW);
    const view = await readEconomyView(NOW);
    expect(view.totals['bank-deposit']).toEqual({ count: 1, solari: '400' });
    expect(view.totals['bank-withdrawal']).toEqual({ count: 0, solari: '0' });
    expect(view.totals.bounty).toEqual({ count: 1, solari: '2000' });
    expect(view.created).toBe('0');
  });

  it('reads a settled casino round as its stake and payout, and deposits and withdrawals as movements', () => {
    expect(economyFlowsOf(entry({ kind: 'settle', reservedDelta: -300n, availableDelta: 750n }))).toEqual([
      { flow: 'casino-stake', amount: 300n },
      { flow: 'casino-payout', amount: 750n },
    ]);
    expect(economyFlowsOf(entry({ kind: 'deposit_credit', availableDelta: 9000n }))).toEqual([
      { flow: 'casino-deposit', amount: 9000n },
    ]);
    expect(economyFlowsOf(entry({ kind: 'withdrawal_finalize', reservedDelta: -800n }))).toEqual([
      { flow: 'casino-withdrawal', amount: 800n },
    ]);
    expect(economyFlowsOf(entry({ kind: 'release', reservedDelta: -300n, availableDelta: 300n }))).toEqual([]);
    expect(economyFlowsOf(entry({ kind: 'reserve', reservedDelta: 300n, availableDelta: -300n }))).toEqual([]);
  });

  it('keeps only the newest circulation reading of a day', async () => {
    expect(await noteCirculation({ solari: '1000', players: 3, at: NOW })).toBe(true);
    expect(await noteCirculation({ solari: '900', players: 3, at: NOW - 60_000 })).toBe(false);
    expect(await noteCirculation({ solari: '-1', players: 3, at: NOW + 1 })).toBe(false);
    expect((await readEconomyView(NOW)).circulation).toEqual({ solari: '1000', players: 3, at: NOW });
  });

  it('records the Solaris board total from the stored reading only', async () => {
    expect(await recordCirculation()).toEqual({ recorded: 0 });
    const rows = [
      { id: 'a', name: 'A', bank: '1', coins: '2', stored: '3', balance: '6' },
      { id: 'b', name: 'B', bank: '0', coins: '0', stored: '0', balance: '9007199254740993' },
    ];
    expect(boardTotal({ rows, players: 2, unreadable: 0, truncated: false })).toEqual({
      solari: '9007199254740999',
      players: 2,
    });
    board.reading = { data: { rows, players: 2, unreadable: 0, truncated: false }, fetchedAt: NOW, attemptedAt: NOW };
    expect(await recordCirculation()).toEqual({ recorded: 1 });
    expect(await recordCirculation()).toEqual({ recorded: 0 });
    expect((await readEconomyView(NOW)).circulation?.solari).toBe('9007199254740999');
  });
});

describe('economy overview page (#148)', () => {
  it('shows circulation, totals by kind and daily rows, newest day first', () => {
    const view = buildEconomyView(
      [
        {
          day: '2027-03-15',
          fields: {
            'weekly-prize:n': '1',
            'weekly-prize:sum': '500000',
            'casino-stake:n': '1',
            'casino-stake:sum': '600000',
            circulation: '123456789',
            circulationPlayers: '42',
            circulationAt: String(NOW),
          },
        },
      ],
      NOW,
    );
    const html = renderToStaticMarkup(createElement(AdminEconomy, { view }));
    expect(html).toContain('123,456,789');
    expect(html).toContain('Weekly Solaris and dungeon prizes');
    expect(html).toContain('Casino stakes');
    expect(html).toContain('−100,000');
    expect(html.indexOf('data-economy-day="2027-03-15"')).toBeLessThan(html.indexOf('data-economy-day="2027-03-14"'));
    expect(html.match(/data-economy-day=/g)).toHaveLength(30);
  });

  it('says when the figures could not be read', () => {
    expect(renderToStaticMarkup(createElement(AdminEconomy, { view: null }))).toContain(
      'The economy figures could not be read.',
    );
  });
});
