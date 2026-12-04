import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  board: vi.fn(),
  request: vi.fn(),
  getBalance: vi.fn(),
  adjust: vi.fn(),
  delivery: vi.fn(() => true),
  audit: vi.fn(async () => undefined),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({
    LOG_LEVEL: 'FATAL',
    NODE_ENV: 'test',
    SOLARIS_WEEKLY_PRIZES: '500000,250000',
    DUNGEON_WEEKLY_PRIZES: '',
  }),
}));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/features/solaris/server/leaderboard', async (actual) => ({
  ...(await actual<typeof import('../../../src/features/solaris/server/leaderboard')>()),
  readFullBoard: mocks.board,
  pollLiveBalances: async () => null,
}));
vi.mock('../../../src/features/casino/server/console-gateway', () => ({
  consoleGateway: { getBalance: mocks.getBalance, adjust: mocks.adjust },
  isOffline: (value: unknown) => typeof value === 'string' && value.toLowerCase() === 'offline',
}));
vi.mock('../../../src/features/seasons/server/delivery-gateway', () => ({ deliveryAvailable: mocks.delivery }));

import { WEEK_MS, loadWeek, resetWeeklyForTests, tickWeekly } from '../../../src/features/solaris/server/weekly';
import {
  AUTO_PAY_ACTOR,
  autoPayPrizes,
  prizesFor,
  resetPrizesForTests,
  winnerPayments,
} from '../../../src/features/solaris/server/prizes';

const MONDAY = Date.UTC(2026, 10, 23);
const row = (id: string, name: string, balance: number) => ({
  id,
  name,
  bank: String(balance),
  coins: '0',
  stored: '0',
  balance: String(balance),
});
function serve(at: number, rows: ReturnType<typeof row>[]) {
  mocks.board.mockResolvedValue({
    data: { rows, players: rows.length, unreadable: 0, truncated: false },
    fetchedAt: at,
    attemptedAt: at,
    state: 'fresh',
    refreshFailed: false,
  });
}
function online(rows: Array<Record<string, unknown>>) {
  mocks.request.mockImplementation(async (_method: string, route: string) => {
    if (route !== '/api/players') throw new Error(route);
    return { rows, totalCount: rows.length };
  });
}
async function closedWeek() {
  serve(MONDAY + 60_000, [row('1', 'Vox', 1000), row('2', 'Badgergirl', 1000)]);
  await tickWeekly(MONDAY + 60_000);
  serve(MONDAY + 86_400_000, [row('1', 'Vox', 448_216), row('2', 'Badgergirl', 2_624)]);
  await tickWeekly(MONDAY + 86_400_000);
  serve(MONDAY + WEEK_MS + 20 * 60_000, [row('1', 'Vox', 448_216), row('2', 'Badgergirl', 2_624)]);
  await tickWeekly(MONDAY + WEEK_MS + 20 * 60_000);
}
const later = MONDAY + WEEK_MS + 30 * 60_000;

beforeEach(() => {
  resetWeeklyForTests();
  resetPrizesForTests();
  for (const mock of [mocks.board, mocks.request, mocks.getBalance, mocks.adjust, mocks.audit]) mock.mockReset();
  mocks.delivery.mockReturnValue(true);
});

describe('automatic weekly prize payouts', () => {
  it('pays the full prize, not the weekly gain, to winners who are offline and waits for the rest', async () => {
    await closedWeek();
    expect((await loadWeek('2026-11-23'))!.closed!.winners).toMatchObject([
      { id: '1', gain: '447216', prize: '500000' },
      { id: '2', gain: '1624', prize: '250000' },
    ]);
    online([{ actor_id: 2, character_name: 'Badgergirl', online_status: 'Online' }]);
    mocks.getBalance.mockResolvedValue(448_216n);
    mocks.adjust.mockResolvedValue('applied');

    expect(await autoPayPrizes('solaris', later)).toEqual({ paid: 1, waiting: 1 });
    expect(mocks.adjust).toHaveBeenCalledTimes(1);
    expect(mocks.adjust).toHaveBeenCalledWith('1', 500_000n, 948_216n);
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'solaris.prize_paid', actor: AUTO_PAY_ACTOR }),
    );
    expect(await winnerPayments('solaris', (await loadWeek('2026-11-23'))!, later)).toEqual({
      1: 'paid',
      2: 'waiting',
    });

    // Badgergirl logs out: the next tick pays her 250,000, and nobody is paid twice.
    online([]);
    mocks.getBalance.mockResolvedValue(2_624n);
    expect(await autoPayPrizes('solaris', later + 60_000)).toEqual({ paid: 1, waiting: 0 });
    expect(mocks.adjust).toHaveBeenLastCalledWith('2', 250_000n, 252_624n);
    expect(await autoPayPrizes('solaris', later + 120_000)).toEqual({ paid: 0, waiting: 0 });
    expect(mocks.adjust).toHaveBeenCalledTimes(2);
    expect(await prizesFor('2', later + 120_000)).toMatchObject([{ state: 'claimed', amount: '250000' }]);
  });

  it('never retries a payment the game server did not confirm', async () => {
    await closedWeek();
    online([]);
    mocks.getBalance.mockResolvedValue(1n);
    mocks.adjust.mockResolvedValue('uncertain');
    await autoPayPrizes('solaris', later);
    expect(mocks.adjust).toHaveBeenCalledTimes(2);
    await autoPayPrizes('solaris', later + 60_000);
    expect(mocks.adjust).toHaveBeenCalledTimes(2);
    expect(await winnerPayments('solaris', (await loadWeek('2026-11-23'))!, later)).toEqual({
      1: 'checking',
      2: 'checking',
    });
  });

  it('pays nobody when the online list cannot be read, and treats unlabelled rows as online', async () => {
    await closedWeek();
    mocks.request.mockRejectedValue(new Error('down'));
    await expect(autoPayPrizes('solaris', later)).rejects.toThrow();
    online([{ actor_id: 1 }, { actor_id: 2, online_status: 'Offline' }]);
    mocks.getBalance.mockResolvedValue(0n);
    mocks.adjust.mockResolvedValue('applied');
    expect(await autoPayPrizes('solaris', later)).toEqual({ paid: 1, waiting: 1 });
    expect(mocks.adjust).toHaveBeenCalledWith('2', 250_000n, 250_000n);
  });

  it('does nothing while in-game payments are not configured', async () => {
    await closedWeek();
    mocks.delivery.mockReturnValue(false);
    expect(await autoPayPrizes('solaris', later)).toEqual({ paid: 0, waiting: 0 });
    expect(mocks.request).not.toHaveBeenCalled();
  });
});

describe('coins stored at bases', () => {
  it('starting to count base storage is never a weekly gain', async () => {
    const legacy = (id: string, balance: number) => {
      const { stored: _stored, ...rest } = row(id, 'Zorg', balance);
      return rest as ReturnType<typeof row>;
    };
    serve(MONDAY + 60_000, [legacy('1', 1000)]);
    await tickWeekly(MONDAY + 60_000);
    // After the upgrade the same character reads 50,000 higher only because base storage now counts.
    serve(MONDAY + 120_000, [{ ...row('1', 'Zorg', 51_200), stored: '50000' }]);
    await tickWeekly(MONDAY + 120_000);
    const week = (await loadWeek('2026-11-23'))!;
    expect(week.baseline['1']).toBe('51000');
    // Moving coins between pockets and base storage changes nothing; earning does.
    serve(MONDAY + 180_000, [{ ...row('1', 'Zorg', 51_200), coins: '20000', stored: '30000' }]);
    await tickWeekly(MONDAY + 180_000);
    expect((await loadWeek('2026-11-23'))!.baseline['1']).toBe('51000');
  });
});
