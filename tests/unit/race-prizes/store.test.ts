import { beforeEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({
  SOLARIS_WEEKLY_PRIZES: '500000,250000',
  DUNGEON_WEEKLY_PRIZES: '',
  PVP_WEEKLY_PRIZES: '300000',
  PLAYTIME_WEEKLY_PRIZES: '',
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...env }) }));

import { isHolidayBonusWeek, withBonus } from '../../../src/features/race-prizes/model';
import {
  readPrizeSettings,
  resetPrizeAmountsForTests,
  savePrizeSettings,
  weekPrizes,
} from '../../../src/features/race-prizes/server/store';

const actor = { id: '100000000000000009', name: 'Kenny' };

beforeEach(() => resetPrizeAmountsForTests());

describe('weekly race prize amounts', () => {
  it('uses the server setting until an administrator saves amounts for a board', async () => {
    expect(await weekPrizes('solaris', '2026-12-07')).toEqual({ prizes: ['500000', '250000'], bonus: false });
    expect(await weekPrizes('dungeons', '2026-12-07')).toEqual({ prizes: [], bonus: false });
    expect((await readPrizeSettings()).revision).toBe(0);
  });

  it('applies saved amounts from the next week, never to a week already shown', async () => {
    expect((await weekPrizes('pvp', '2026-12-14')).prizes).toEqual(['300000']);
    await savePrizeSettings({
      expectedRevision: 0,
      boards: { pvp: ['100000', '50000'], playtime: [] },
      holidayBonus: true,
      actor,
    });
    expect((await weekPrizes('pvp', '2026-12-14')).prizes).toEqual(['300000']);
    expect((await weekPrizes('pvp', '2026-12-21')).prizes).toEqual(['100000', '50000']);
    // Boards left out keep their server setting.
    expect((await weekPrizes('solaris', '2026-12-21')).prizes).toEqual(['500000', '250000']);
  });

  it('refuses a save over someone else’s newer save', async () => {
    await savePrizeSettings({ expectedRevision: 0, boards: {}, holidayBonus: false, actor });
    await expect(
      savePrizeSettings({ expectedRevision: 0, boards: {}, holidayBonus: true, actor }),
    ).rejects.toMatchObject({
      code: 'RACE_PRIZES_CONFLICT',
    });
    await expect(
      savePrizeSettings({ expectedRevision: 1, boards: { pvp: ['0'] }, holidayBonus: true, actor }),
    ).rejects.toThrow();
  });

  it('doubles the week between Christmas and New Year unless the bonus is off', async () => {
    expect(isHolidayBonusWeek('2026-12-28')).toBe(true);
    expect(isHolidayBonusWeek('2026-12-21')).toBe(false);
    expect(isHolidayBonusWeek('2027-01-04')).toBe(false);
    expect(isHolidayBonusWeek('2027-12-27')).toBe(true);
    expect(isHolidayBonusWeek('2028-12-25')).toBe(true);
    expect(withBonus(['9999999999'], true)).toEqual(['19999999998']);
    expect(await weekPrizes('solaris', '2026-12-28')).toEqual({ prizes: ['1000000', '500000'], bonus: true });
    await savePrizeSettings({ expectedRevision: 0, boards: {}, holidayBonus: false, actor });
    expect(await weekPrizes('pvp', '2026-12-28')).toEqual({ prizes: ['300000'], bonus: false });
  });
});
