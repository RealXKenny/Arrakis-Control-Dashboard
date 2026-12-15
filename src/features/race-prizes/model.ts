/**
 * Weekly race prize amounts that administrators set on `/admin/prizes` (#250), and the holiday bonus week (#252).
 * Browser-safe: shapes, limits and the bonus week rule only.
 */
export const PRIZE_BOARDS = ['solaris', 'dungeons', 'pvp', 'playtime'] as const;
export type PrizeBoard = (typeof PRIZE_BOARDS)[number];

export const PRIZE_LIMITS = { places: 10, digits: 10 } as const;
/** One whole Solaris amount per place, the same rule as the `*_WEEKLY_PRIZES` settings. */
export const PRIZE_AMOUNT = /^[1-9]\d{0,9}$/;
/** Prizes are multiplied by this in the holiday bonus week. */
export const HOLIDAY_BONUS_MULTIPLIER = 2;

export type PrizeSettings = {
  /** 0 until an administrator saves for the first time. */
  revision: number;
  /**
   * Amounts per board, first place first. A board left out (or null) still uses its server setting
   * (`SOLARIS_WEEKLY_PRIZES` and friends); an empty list turns that board's prizes off.
   */
  boards: Partial<Record<PrizeBoard, string[] | null>>;
  /** Double the prizes of the week between Christmas and New Year. On unless turned off. */
  holidayBonus: boolean;
  updatedAt: string | null;
  updatedBy: { id: string; name: string } | null;
};

/** What a race page shows for its current week: the amounts that will be paid, and whether it is the bonus week. */
export type WeekPrizes = { prizes: string[]; bonus: boolean };

/**
 * The holiday bonus week is the Monday-UTC race week that contains December 28, so it always falls between Christmas
 * and New Year's Day (it starts on December 22 at the earliest and ends on January 3 at the latest).
 */
export function isHolidayBonusWeek(weekId: string): boolean {
  const start = Date.parse(`${weekId}T00:00:00Z`);
  if (!Number.isFinite(start)) return false;
  const startDay = new Date(start);
  const year = startDay.getUTCMonth() === 11 ? startDay.getUTCFullYear() : startDay.getUTCFullYear() - 1;
  const dec28 = Date.UTC(year, 11, 28);
  return dec28 >= start && dec28 < start + 7 * 86_400_000;
}

/** `amounts` multiplied for the bonus week, kept as whole-number strings. */
export function withBonus(amounts: readonly string[], bonus: boolean): string[] {
  return bonus ? amounts.map((amount) => (BigInt(amount) * BigInt(HOLIDAY_BONUS_MULTIPLIER)).toString()) : [...amounts];
}
