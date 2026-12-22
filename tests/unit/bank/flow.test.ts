import { expect, it } from 'vitest';
import { bankFlow } from '../../../src/features/bank/flow';
import type { PublicBankTransfer } from '../../../src/features/bank/contracts';

const transfer = (over: Partial<PublicBankTransfer>): PublicBankTransfer => ({
  id: 'x',
  kind: 'deposit',
  asset: 'solaris',
  amount: '100',
  itemName: null,
  state: 'completed',
  failureCode: null,
  restoreNote: null,
  createdAt: 0,
  updatedAt: Date.parse('2026-12-22T04:30:00Z'),
  ...over,
});

it('adds completed Solaris transfers to their New York day', () => {
  const now = Date.parse('2026-12-22T15:00:00Z');
  const days = bankFlow(
    [
      transfer({}),
      transfer({ kind: 'withdrawal', amount: '40', updatedAt: now }),
      transfer({ state: 'failed', updatedAt: now }),
      transfer({ asset: 'item', updatedAt: now }),
    ],
    now,
  );
  expect(days).toHaveLength(14);
  // 04:30 UTC is still 21 December in New York.
  expect(days.at(-2)).toEqual({ day: '2026-12-21', deposited: 100, withdrawn: 0 });
  expect(days.at(-1)).toEqual({ day: '2026-12-22', deposited: 0, withdrawn: 40 });
});
