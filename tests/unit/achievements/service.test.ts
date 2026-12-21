import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  env: {
    LOG_LEVEL: 'FATAL',
    NODE_ENV: 'test',
    BANK_ENABLED: true,
    ACHIEVEMENT_TIER_REWARDS: '10000,50000,250000,1000000',
  } as Record<string, unknown>,
  vault: vi.fn(async (_owner: string, _op: unknown) => undefined),
  audit: vi.fn(async () => undefined),
  weeks: new Map<string, unknown>(),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => mocks.env }));
vi.mock('../../../src/features/bank/server/vault-store', () => ({ vaultStore: { apply: mocks.vault } }));
vi.mock('../../../src/features/weekly-races/server/race', () => ({
  loadRaceWeek: async (board: string, id: string) => mocks.weeks.get(`${board}:${id}`) ?? null,
}));

import { weekId, weekStart } from '../../../src/features/solaris/server/weekly';
import {
  achievementsFor,
  claimAchievement,
  reportDiscordAchievements,
  tierReward,
} from '../../../src/features/achievements/server/service';
import { resetAchievementStoreForTests } from '../../../src/features/achievements/server/store';
import { DISCORD_ACHIEVEMENTS } from '../../../src/features/achievements/model';

const NOW = Date.parse('2026-12-09T12:00:00.000Z');
const OWNER = '100000000000000001';
const PAWN = '7';
const CONTROLLER = '8';
const character = { ids: new Set([PAWN, CONTROLLER]) };

function record(board: 'pvp' | 'playtime', id: string, value: number) {
  const key = `${board}:${weekId(weekStart(NOW))}`;
  const week = (mocks.weeks.get(key) as { characters: Record<string, unknown> } | undefined) ?? { characters: {} };
  week.characters[id] = { name: 'Paul', base: 0, value, at: 0 };
  mocks.weeks.set(key, week);
}

const state = (views: Awaited<ReturnType<typeof achievementsFor>>, id: string) => views.find((view) => view.id === id);

beforeEach(() => {
  resetAchievementStoreForTests();
  mocks.weeks.clear();
  mocks.vault.mockReset();
  mocks.vault.mockResolvedValue(undefined);
  mocks.env.BANK_ENABLED = true;
  mocks.env.ACHIEVEMENT_TIER_REWARDS = '10000,50000,250000,1000000';
});

describe('achievement rewards', () => {
  it('reads tier rewards, with 0 or a missing tier paying nothing', () => {
    expect(tierReward(1)).toBe(10_000n);
    expect(tierReward(4)).toBe(1_000_000n);
    mocks.env.ACHIEVEMENT_TIER_REWARDS = '500,0';
    expect(tierReward(1)).toBe(500n);
    expect(tierReward(2)).toBe(0n);
    expect(tierReward(3)).toBe(0n);
    mocks.env.ACHIEVEMENT_TIER_REWARDS = '';
    expect(tierReward(1)).toBe(0n);
  });

  it('shows game progress from the recorded totals and pays each earned milestone once', async () => {
    record('pvp', CONTROLLER, 12);
    record('playtime', PAWN, 9 * 3_600);
    const views = await achievementsFor(OWNER, character, NOW);
    expect(state(views, 'pvp-kills-1')).toMatchObject({ state: 'available', progress: 12, reward: '10000' });
    expect(state(views, 'pvp-kills-10')).toMatchObject({ state: 'available', reward: '50000' });
    expect(state(views, 'pvp-kills-100')).toMatchObject({ state: 'locked', progress: 12 });
    expect(state(views, 'playtime-10h')).toMatchObject({ state: 'locked', progress: 9 * 3_600 });

    await expect(claimAchievement({ id: 'pvp-kills-10', owner: OWNER, character, now: NOW })).resolves.toEqual({
      state: 'claimed',
      amount: '50000',
    });
    expect(mocks.vault).toHaveBeenCalledWith(OWNER, {
      type: 'credit_solaris',
      key: `achievement:game:pvp-kills-10:${CONTROLLER}`,
      amount: 50_000n,
      flow: 'achievement',
    });
    // Collecting again answers the same and credits nothing more.
    await claimAchievement({ id: 'pvp-kills-10', owner: OWNER, character, now: NOW });
    expect(mocks.vault).toHaveBeenCalledTimes(1);
    expect(state(await achievementsFor(OWNER, character, NOW), 'pvp-kills-10')).toMatchObject({ state: 'claimed' });
  });

  it('refuses milestones not earned yet, another account and a closed bank', async () => {
    record('pvp', CONTROLLER, 3);
    await expect(claimAchievement({ id: 'pvp-kills-10', owner: OWNER, character, now: NOW })).rejects.toMatchObject({
      code: 'NOT_EARNED',
    });
    await expect(
      claimAchievement({ id: 'pvp-kills-1', owner: OWNER, character: null, now: NOW }),
    ).rejects.toMatchObject({ code: 'NOT_LINKED' });
    await claimAchievement({ id: 'pvp-kills-1', owner: OWNER, character, now: NOW });
    await expect(
      claimAchievement({ id: 'pvp-kills-1', owner: '100000000000000009', character, now: NOW }),
    ).rejects.toMatchObject({ code: 'ACHIEVEMENT_CONFLICT' });
    mocks.env.BANK_ENABLED = false;
    record('playtime', PAWN, 11 * 3_600);
    await expect(claimAchievement({ id: 'playtime-10h', owner: OWNER, character, now: NOW })).rejects.toMatchObject({
      code: 'FEATURE_DISABLED',
    });
    await expect(claimAchievement({ id: 'nope', owner: OWNER, character, now: NOW })).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });

  it('frees a reward the bank refused for its balance limit, and keeps it on any other failure', async () => {
    record('pvp', CONTROLLER, 1);
    mocks.vault.mockRejectedValueOnce(Object.assign(new Error('BALANCE_LIMIT'), { code: 'BALANCE_LIMIT' }));
    await expect(claimAchievement({ id: 'pvp-kills-1', owner: OWNER, character, now: NOW })).rejects.toMatchObject({
      code: 'ACHIEVEMENT_CONFLICT',
    });
    mocks.vault.mockRejectedValueOnce(new Error('timeout'));
    await expect(claimAchievement({ id: 'pvp-kills-1', owner: OWNER, character, now: NOW })).rejects.toThrow('timeout');
    // Retrying after an uncertain failure reuses the same idempotent step key and the locked amount.
    mocks.env.ACHIEVEMENT_TIER_REWARDS = '99';
    await expect(claimAchievement({ id: 'pvp-kills-1', owner: OWNER, character, now: NOW })).resolves.toEqual({
      state: 'claimed',
      amount: '10000',
    });
    expect(mocks.vault).toHaveBeenLastCalledWith(OWNER, {
      type: 'credit_solaris',
      key: `achievement:game:pvp-kills-1:${CONTROLLER}`,
      amount: 10_000n,
      flow: 'achievement',
    });
  });

  it('shows earned achievements without a reward when the tier pays nothing', async () => {
    mocks.env.ACHIEVEMENT_TIER_REWARDS = '';
    record('pvp', CONTROLLER, 1);
    expect(state(await achievementsFor(OWNER, character, NOW), 'pvp-kills-1')).toMatchObject({
      state: 'earned',
      reward: null,
    });
    await expect(claimAchievement({ id: 'pvp-kills-1', owner: OWNER, character, now: NOW })).rejects.toMatchObject({
      code: 'NO_REWARD',
    });
  });
});

describe('Discord achievements', () => {
  it('pays reported achievements straight away, once, and ignores unknown ids', async () => {
    const first = await reportDiscordAchievements(OWNER, ['level-kwisatz-bronze', 'not-a-real-one'], NOW);
    expect(first).toEqual([{ id: 'level-kwisatz-bronze', state: 'paid', amount: '10000' }]);
    const again = await reportDiscordAchievements(OWNER, ['level-kwisatz-bronze', 'level-kwisatz-silver'], NOW);
    expect(again).toEqual([
      { id: 'level-kwisatz-bronze', state: 'paid', amount: '10000' },
      { id: 'level-kwisatz-silver', state: 'paid', amount: '50000' },
    ]);
    expect(mocks.vault).toHaveBeenCalledTimes(2);
    const views = await achievementsFor(OWNER, null, NOW);
    expect(state(views, 'level-kwisatz-silver')).toMatchObject({ state: 'claimed', reward: '50000' });
    expect(state(views, 'level-kwisatz-gold')).toMatchObject({ state: 'locked' });
    expect(views.filter((view) => view.source === 'discord')).toHaveLength(DISCORD_ACHIEVEMENTS.length);
  });

  it('keeps rewards waiting while the bank is closed, collectable on the page once it opens', async () => {
    mocks.env.BANK_ENABLED = false;
    expect(await reportDiscordAchievements(OWNER, ['voice-sietch-bronze'], NOW)).toEqual([
      { id: 'voice-sietch-bronze', state: 'waiting', amount: '10000' },
    ]);
    expect(mocks.vault).not.toHaveBeenCalled();
    mocks.env.BANK_ENABLED = true;
    await expect(
      claimAchievement({ id: 'voice-sietch-bronze', owner: OWNER, character: null, now: NOW }),
    ).resolves.toEqual({ state: 'claimed', amount: '10000' });
    await expect(
      claimAchievement({ id: 'voice-sietch-silver', owner: OWNER, character: null, now: NOW }),
    ).rejects.toMatchObject({ code: 'NOT_EARNED' });
  });
});
