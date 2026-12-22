import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  env: {
    LOG_LEVEL: 'FATAL',
    NODE_ENV: 'test',
    LOGIN_STREAK_REWARDS: '5000,10000,15000,20000,25000,30000,50000',
    BANK_ENABLED: true,
  },
  vault: vi.fn(async (_owner: string, _op: unknown) => undefined),
  audit: vi.fn(async () => undefined),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => mocks.env }));
vi.mock('../../../src/features/bank/server/vault-store', () => ({ vaultStore: { apply: mocks.vault } }));

import { streakReward } from '../../../src/features/login-streaks/model';
import {
  claimStreakRewards,
  resetStreakRewardsForTests,
  streakRewardsFor,
} from '../../../src/features/login-streaks/server/rewards';
import {
  currentStreak,
  loadStreakBoard,
  onlineCharacters,
  recordStreaks,
  resetLoginStreaksForTests,
  streakDay,
  streakStandings,
  tickStreaks,
} from '../../../src/features/login-streaks/server/streaks';

/** 2026-12-14 12:00 Eastern (EST, UTC-5). */
const NOON = Date.UTC(2026, 11, 14, 17);
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const row = (id: number, name: string, status: string) => ({
  actor_id: id,
  character_name: name,
  online_status: status,
});

beforeEach(() => {
  resetLoginStreaksForTests();
  resetStreakRewardsForTests();
  mocks.vault.mockReset();
  mocks.vault.mockResolvedValue(undefined);
  mocks.env.BANK_ENABLED = true;
  mocks.env.LOGIN_STREAK_REWARDS = '5000,10000,15000,20000,25000,30000,50000';
});

describe('streak days', () => {
  it('starts each day at 12:00 AM Eastern', () => {
    const midnight = Date.UTC(2026, 11, 14, 5); // 00:00 EST
    expect(streakDay(midnight - 1)).toBe('2026-12-13');
    expect(streakDay(midnight)).toBe('2026-12-14');
    expect(streakDay(NOON)).toBe('2026-12-14');
  });

  it('follows daylight saving time', () => {
    const midnightEdt = Date.UTC(2026, 6, 1, 4); // 00:00 EDT
    expect(streakDay(midnightEdt - 1)).toBe('2026-06-30');
    expect(streakDay(midnightEdt)).toBe('2026-07-01');
  });

  it('pays the ladder and repeats its last amount', () => {
    const ladder = ['5000', '10000', '50000'];
    expect(streakReward(ladder, 1)).toBe('5000');
    expect(streakReward(ladder, 3)).toBe('50000');
    expect(streakReward(ladder, 40)).toBe('50000');
    expect(streakReward([], 5)).toBe('0');
  });
});

describe('streak tracking', () => {
  it('counts only characters the directory reports online', () => {
    const online = onlineCharacters([
      row(11, 'Paul', 'Online'),
      row(12, 'Chani', 'Offline'),
      row(13, 'Stilgar', 'LoggingOut'),
    ]);
    expect([...online!.keys()]).toEqual(['11']);
    expect(onlineCharacters([{ actor_id: 11, character_name: 'Paul' }])).toBeNull();
  });

  it('grows a streak on consecutive days, ignores repeats and restarts after a missed day', () => {
    const rewards = ['5000', '10000', '15000'];
    const seen = new Map([['11', 'Paul']]);
    let { board, played } = recordStreaks(null, seen, rewards, NOON);
    expect(played).toEqual([{ id: '11', day: '2026-12-14', streak: 1, amount: '5000' }]);
    ({ board, played } = recordStreaks(board, seen, rewards, NOON + HOUR));
    expect(played).toEqual([]);
    ({ board, played } = recordStreaks(board, seen, rewards, NOON + DAY));
    expect(played[0]).toMatchObject({ streak: 2, amount: '10000' });
    expect(currentStreak(board.characters['11'], '2026-12-16')).toBe(2);
    expect(currentStreak(board.characters['11'], '2026-12-17')).toBe(0);
    ({ board, played } = recordStreaks(board, seen, rewards, NOON + 3 * DAY));
    expect(played[0]).toMatchObject({ streak: 1, amount: '5000' });
    expect(board.characters['11']).toMatchObject({ streak: 1, best: 2 });
  });

  it('ranks running streaks only', () => {
    const { board } = recordStreaks(
      { v: 1, updatedAt: 0, characters: { '12': { name: 'Chani', lastDay: '2026-12-10', streak: 9, best: 9 } } },
      new Map([['11', 'Paul']]),
      [],
      NOON,
    );
    expect(streakStandings(board, '2026-12-14').map((entry) => entry.name)).toEqual(['Paul']);
  });

  it('keeps earned days from the worker tick and lets the linked member collect them once', async () => {
    await tickStreaks([row(11, 'Paul', 'Online')], NOON);
    await tickStreaks([row(11, 'Paul', 'Online')], NOON + DAY);
    expect((await loadStreakBoard())?.characters['11']).toMatchObject({ streak: 2, best: 2 });
    const ids = new Set(['11']);
    expect((await streakRewardsFor(ids, NOON + DAY)).map((reward) => reward.amount)).toEqual(['10000', '5000']);

    const result = await claimStreakRewards({ owner: '100000000000000001', ids, now: NOON + DAY });
    expect(result).toMatchObject({ state: 'claimed', days: 2, amount: '15000', full: false });
    expect(mocks.vault.mock.calls.map(([, op]) => (op as { key: string }).key)).toEqual([
      'streak:11:2026-12-14',
      'streak:11:2026-12-15',
    ]);
    await expect(claimStreakRewards({ owner: '100000000000000001', ids, now: NOON + DAY })).rejects.toMatchObject({
      code: 'NOTHING_TO_COLLECT',
    });
    expect((await streakRewardsFor(ids, NOON + DAY)).every((reward) => reward.state === 'claimed')).toBe(true);
  });

  it('never pays another account a day someone already collected', async () => {
    await tickStreaks([row(11, 'Paul', 'Online')], NOON);
    await claimStreakRewards({ owner: '100000000000000001', ids: new Set(['11']), now: NOON });
    await expect(
      claimStreakRewards({ owner: '100000000000000002', ids: new Set(['11']), now: NOON }),
    ).rejects.toMatchObject({ code: 'NOTHING_TO_COLLECT' });
    expect(mocks.vault).toHaveBeenCalledTimes(1);
  });

  it('leaves a day collectable when the bank is full, and refuses while the bank is closed', async () => {
    await tickStreaks([row(11, 'Paul', 'Online')], NOON);
    mocks.vault.mockRejectedValueOnce(Object.assign(new Error('BALANCE_LIMIT'), { code: 'BALANCE_LIMIT' }));
    await expect(claimStreakRewards({ owner: 'a1', ids: new Set(['11']), now: NOON })).rejects.toMatchObject({
      code: 'STREAK_CONFLICT',
    });
    expect((await streakRewardsFor(new Set(['11']), NOON))[0]?.state).toBe('available');
    mocks.env.BANK_ENABLED = false;
    await expect(claimStreakRewards({ owner: 'a1', ids: new Set(['11']), now: NOON })).rejects.toMatchObject({
      code: 'FEATURE_DISABLED',
    });
  });

  it('earns nothing while rewards are off but still tracks the streak', async () => {
    mocks.env.LOGIN_STREAK_REWARDS = '';
    const tick = await tickStreaks([row(11, 'Paul', 'Online')], NOON);
    expect(tick).toMatchObject({ played: 1, rewarded: 0, supported: true });
    expect(await streakRewardsFor(new Set(['11']), NOON)).toEqual([]);
  });
});
