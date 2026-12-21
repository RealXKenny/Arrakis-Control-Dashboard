import { INTL_TAGS, type Locale } from '../../lib/i18n/locales';
/** One ranked character on the playtime leaderboard. Only the character name reaches the browser, never an id. */
export type PlaytimeEntry = { rank: number; name: string | null; seconds: number };

export type PlaytimeBoard = {
  entries: PlaytimeEntry[];
  /** Characters listed by the Console, ranked or not. */
  players: number;
  /** Seconds played by every ranked character together. */
  totalSeconds: number;
  truncated: boolean;
};

/** `state`, `refreshMs` and `checkedAt` let the page say when the shared reading is out of date (see lib/ui/reading-freshness). */
export type PlaytimeReading = {
  board: PlaytimeBoard;
  fetchedAt: number;
  state: 'fresh' | 'stale';
  refreshFailed: boolean;
  refreshMs: number;
  /** When the server rendered this reading, the moment its age is judged at. */
  checkedAt: number;
};

export const PLAYTIME_PAGE_SIZE = 50;

/** `1234567` seconds → `342h 56m`. Hours keep counting past a day, because players compare total hours. */
export function formatPlaytime(seconds: number, locale: Locale = 'en'): string {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  return `${new Intl.NumberFormat(INTL_TAGS[locale]).format(Math.floor(minutes / 60))}h ${minutes % 60}m`;
}
