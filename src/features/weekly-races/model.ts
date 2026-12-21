import { INTL_TAGS, type Locale } from '../../lib/i18n/locales';
/**
 * Weekly PvP and playtime races (browser-safe types). Each race ranks characters by what they added this week
 * (Monday 00:00 to Monday 00:00 UTC): PvP kills from the Console's combat history, or seconds played from the player
 * directory. Prizes are Solaris credited to the winner's player bank, collected on the page. Names only, never ids.
 */
export type RaceBoard = 'pvp' | 'playtime';
export const RACE_BOARDS: readonly RaceBoard[] = ['pvp', 'playtime'];
export const isRaceBoard = (value: unknown): value is RaceBoard => value === 'pvp' || value === 'playtime';

/** `score` is kills (PvP) or seconds played (playtime) added this week. */
export type RaceStanding = { rank: number; name: string | null; score: number };
/** `paid`: credited to the winner's bank. `waiting`: not collected yet. */
export type RacePayment = 'paid' | 'waiting';
export type RaceWinner = {
  place: number;
  name: string | null;
  score: number;
  prize: string;
  payment: RacePayment | null;
};
export type RacePrizeState = 'available' | 'claimed';
export type RacePrize = { weekId: string; place: number; amount: string; state: RacePrizeState };

export type RaceWeeklyResponse = {
  ok: true;
  board: RaceBoard;
  week: { id: string; startsAt: number; endsAt: number; updatedAt: number | null; standings: RaceStanding[] };
  prizes: string[];
  /** True in the holiday bonus week: `prizes` already include the bonus. */
  prizeBonus?: boolean;
  /** Whether prizes can be collected into the bank right now (`BANK_ENABLED`). */
  bankOpen: boolean;
  last: { id: string; winners: RaceWinner[] } | null;
};

export type RacePersonalResponse = {
  ok: true;
  linked: boolean;
  weekly: { rank: number; score: number } | null;
  prizes: RacePrize[];
};

/** Seconds as `12h 5m` (hours keep counting past a day). */
export function formatHours(seconds: number, locale: Locale = 'en'): string {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  return `${new Intl.NumberFormat(INTL_TAGS[locale]).format(Math.floor(minutes / 60))}h ${minutes % 60}m`;
}

export function formatRaceScore(board: RaceBoard, score: number, locale: Locale = 'en'): string {
  if (board === 'playtime') return formatHours(score, locale);
  return `${new Intl.NumberFormat(INTL_TAGS[locale]).format(score)} ${score === 1 ? 'kill' : 'kills'}`;
}
