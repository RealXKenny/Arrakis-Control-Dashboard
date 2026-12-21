import { INTL_TAGS, type Locale } from '../../lib/i18n/locales';
/**
 * Daily login streaks (browser-safe types). A streak day runs from one 4:00 AM Eastern server reboot to the next. A
 * character that is seen in the game on a streak day keeps its streak going; missing a whole day starts it over. Each
 * day played can earn Solaris (`LOGIN_STREAK_REWARDS`), collected into the player bank. Names only, never ids.
 */

/** One streak day's reward that the member can collect, or already collected. `day` is the streak day (YYYY-MM-DD). */
export type StreakReward = { day: string; streak: number; amount: string; state: 'available' | 'claimed' };

/** A character on the public board of current streaks. */
export type StreakStanding = { rank: number; name: string | null; streak: number; best: number };

export type StreakBoardResponse = {
  ok: true;
  /** The streak day running now, and when it ends (the next 4:00 AM Eastern reboot). */
  day: { id: string; endsAt: number };
  /** Solaris per streak day: entry 0 is day 1; days past the list earn the last amount. Empty: no rewards. */
  rewards: string[];
  bankOpen: boolean;
  standings: StreakStanding[];
  updatedAt: number | null;
};

export type StreakPersonalResponse = {
  ok: true;
  linked: boolean;
  /** Days in a row, counting today when played today; 0 when the streak has lapsed. */
  streak: number;
  best: number;
  playedToday: boolean;
  /** What the next streak day pays (today's if not played yet, otherwise tomorrow's). */
  nextReward: string;
  rewards: StreakReward[];
};

const DAY_ID = /^\d{4}-\d{2}-\d{2}$/;
export const isStreakDay = (value: unknown): value is string =>
  typeof value === 'string' && DAY_ID.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

/** The Solaris a streak of `streak` days earns on its latest day, from the configured list. */
export function streakReward(rewards: readonly string[], streak: number): string {
  if (rewards.length === 0 || streak < 1) return '0';
  return rewards[Math.min(streak, rewards.length) - 1] ?? '0';
}

export const formatStreak = (days: number, locale: Locale = 'en') =>
  `${new Intl.NumberFormat(INTL_TAGS[locale]).format(days)} ${days === 1 ? 'day' : 'days'}`;
