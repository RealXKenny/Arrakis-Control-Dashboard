import { INTL_TAGS, type Locale } from '../../lib/i18n/locales';
/**
 * Processed Ice and top base builder leaderboards. Only character names reach the browser, never ids.
 * Amounts are whole numbers well inside JavaScript's safe range (stacks of an item, building pieces).
 */
export type IceEntry = { rank: number; name: string | null; carried: number; stored: number; total: number };
export type BuilderEntry = { rank: number; name: string | null; pieces: number; placeables: number; bases: number };

export type HoldingsBoard = {
  /** False when this Console cannot read Processed Ice (a game version before 1.6.0). */
  iceSupported: boolean;
  /** False when this Console cannot list bases. */
  basesSupported: boolean;
  ice: IceEntry[];
  builders: BuilderEntry[];
  /** Characters listed by the Console, read or not. */
  players: number;
  /** Characters whose holdings could not be read this time. */
  unreadable: number;
  truncated: boolean;
};

/** `state`, `refreshMs` and `checkedAt` let the page say when the shared reading is out of date (see lib/ui/reading-freshness). */
export type HoldingsReading = {
  board: HoldingsBoard;
  fetchedAt: number;
  state: 'fresh' | 'stale';
  refreshFailed: boolean;
  refreshMs: number;
  /** When the server rendered this reading, the moment its age is judged at. */
  checkedAt: number;
};

export const HOLDINGS_PAGE_SIZE = 50;

export const formatCount = (value: number, locale: Locale = 'en'): string =>
  new Intl.NumberFormat(INTL_TAGS[locale]).format(value);
