import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/lib/security/rate-limit', () => ({
  checkRateLimit: async () => ({ allowed: true, storageUnavailable: false }),
}));
vi.mock('../../../src/features/bank/server/service', () => ({
  publicTransfer: (row: { id: string }) => ({ id: row.id }),
  toBankError: (error: unknown) => error,
}));
vi.mock('../../../src/features/bank/server/trade-service', () => ({
  party: () => ({ owner: 'me' }),
  publicTrade: (row: { id: string }) => ({ id: row.id }),
}));
vi.mock('../../../src/features/bank/server/trade-store', () => ({
  TRADE_HISTORY: 100,
  tradeStore: { listFor: async () => [{ id: 't1' }] },
}));
vi.mock('../../../src/features/bank/server/transfer-store', () => ({
  BANK_TRANSFER_HISTORY: 200,
  listBankTransfers: async (owner: string) => [{ id: `b-${owner}`, secret: 'x' }],
}));
vi.mock('../../../src/features/casino/server/service', () => ({
  ownTransfers: async () => [],
  walletEntries: async (_session: unknown, offset: number) =>
    Array.from({ length: offset === 0 ? 25 : 3 }, (_, index) => ({ seq: offset + index })),
}));

import { exportMoneyRecords } from '../../../src/features/personal-data/server/money-export';

describe('bank and casino export (#341)', () => {
  it('holds the member’s own records in their public shape and reads every wallet page', async () => {
    const result = await exportMoneyRecords({} as never);
    expect(result.bank).toEqual({ transfers: [{ id: 'b-me' }], trades: [{ id: 't1' }] });
    expect(result.casino.walletEntries).toHaveLength(28);
  });
});
