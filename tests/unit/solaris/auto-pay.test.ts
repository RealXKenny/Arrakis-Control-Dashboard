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

import {
  WEEK_MS,
  loadCredits,
  loadWeek,
  resetWeeklyForTests,
  tickWeekly,
} from '../../../src/features/solaris/server/weekly';
import {
  AUTO_PAY_ACTOR,
  adminOpenPrizes,
  adminResolvePrize,
  autoPayPrizes,
  prizesFor,
  resetPrizesForTests,
  winnerPayments,
} from '../../../src/features/solaris/server/prizes';
import { resetPrizeAmountsForTests } from '../../../src/features/race-prizes/server/store';

const MONDAY = Date.UTC(2026, 10, 23, 5); // Monday 12:00 AM Eastern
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
/** `rows` is the `?status=online` list; `own` overrides a character's own status (default: listed status, else Offline). */
function online(rows: Array<Record<string, unknown>>, own: Record<string, string> = {}) {
  mocks.request.mockImplementation(async (_method: string, route: string) => {
    if (route === '/api/players') return { rows, totalCount: rows.length };
    const id = /^\/api\/players\/(\d+)$/.exec(route)?.[1];
    if (!id) throw new Error(route);
    const listed = rows.find((row) => String(row.actor_id) === id);
    return {
      player: {
        actor_id: Number(id),
        online_status: own[id] ?? (listed ? (listed.online_status ?? 'Online') : 'Offline'),
      },
    };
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
  resetPrizeAmountsForTests();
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

  it('waits for a winner who is logging out, although the online list leaves them out', async () => {
    await closedWeek();
    online([], { '1': 'LoggingOut', '2': 'Offline' });
    mocks.getBalance.mockResolvedValue(0n);
    mocks.adjust.mockResolvedValue('applied');
    expect(await autoPayPrizes('solaris', later)).toEqual({ paid: 1, waiting: 1 });
    expect(mocks.adjust).toHaveBeenCalledTimes(1);
    expect(mocks.adjust).toHaveBeenCalledWith('2', 250_000n, 250_000n);
    online([], { '1': 'Offline' });
    expect(await autoPayPrizes('solaris', later + 60_000)).toEqual({ paid: 1, waiting: 0 });
    expect(mocks.adjust).toHaveBeenLastCalledWith('1', 500_000n, 500_000n);
  });

  it('does nothing while in-game payments are not configured', async () => {
    await closedWeek();
    mocks.delivery.mockReturnValue(false);
    expect(await autoPayPrizes('solaris', later)).toEqual({ paid: 0, waiting: 0 });
    expect(mocks.request).not.toHaveBeenCalled();
  });
});

describe('administrator settlement of unconfirmed prizes', () => {
  async function unconfirmed() {
    await closedWeek();
    online([]);
    mocks.getBalance.mockResolvedValue(2_624n);
    mocks.adjust.mockResolvedValue('uncertain');
    await autoPayPrizes('solaris', later);
  }

  it('lists unconfirmed payments with the balance before and now', async () => {
    await unconfirmed();
    mocks.getBalance.mockResolvedValue(252_624n);
    expect(await adminOpenPrizes(later + 60_000)).toEqual([
      expect.objectContaining({ board: 'solaris', week: '2026-11-23', place: 1, name: 'Vox', interrupted: false }),
      expect.objectContaining({
        board: 'solaris',
        week: '2026-11-23',
        place: 2,
        playerId: '2',
        name: 'Badgergirl',
        amount: '250000',
        sentAt: later,
        before: '2624',
        now: '252624',
      }),
    ]);
  });

  it('marks a landed prize paid, never sends anything, and keeps it out of the weekly gain', async () => {
    await unconfirmed();
    mocks.adjust.mockClear();
    const input = {
      admin: 'admin-1',
      board: 'solaris' as const,
      week: '2026-11-23',
      place: 2,
      reason: 'Console shows it',
    };
    expect(await adminResolvePrize({ ...input, outcome: 'paid', now: later + 60_000 })).toBe('claimed');
    expect(mocks.adjust).not.toHaveBeenCalled();
    expect(await prizesFor('2', later + 60_000)).toMatchObject([{ state: 'claimed' }]);
    expect((await loadCredits('2026-11-30'))['2']).toBe('250000');
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'solaris.prize_resolved_paid', actor: 'admin-1' }),
    );
    // Already settled: a second decision is refused.
    await expect(adminResolvePrize({ ...input, outcome: 'not_paid', now: later + 120_000 })).rejects.toMatchObject({
      code: 'STATE_CONFLICT',
    });
    expect((await adminOpenPrizes(later + 120_000)).map((row) => row.place)).toEqual([1]);
  });

  it('puts a prize that never landed back to unpaid, so the next offline check pays it once', async () => {
    await unconfirmed();
    const input = {
      admin: 'admin-1',
      board: 'solaris' as const,
      week: '2026-11-23',
      place: 2,
      reason: 'Balance unchanged',
    };
    expect(await adminResolvePrize({ ...input, outcome: 'not_paid', now: later + 60_000 })).toBe('available');
    mocks.adjust.mockClear();
    mocks.adjust.mockResolvedValue('applied');
    expect(await autoPayPrizes('solaris', later + 120_000)).toEqual({ paid: 1, waiting: 0 });
    expect(mocks.adjust).toHaveBeenCalledTimes(1);
    expect(mocks.adjust).toHaveBeenCalledWith('2', 250_000n, 252_624n);
  });

  it('refuses to settle a prize that is not waiting for a check', async () => {
    await closedWeek();
    await expect(
      adminResolvePrize({
        admin: 'a',
        board: 'solaris',
        week: '2026-11-23',
        place: 1,
        outcome: 'paid',
        reason: 'xxxxx',
      }),
    ).rejects.toMatchObject({ code: 'STATE_CONFLICT' });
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
