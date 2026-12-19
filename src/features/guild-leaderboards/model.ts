/**
 * Browser-safe model of the guild leaderboards (#149): guilds ranked by their members' combined Solaris, playtime,
 * PvP kills and dungeon runs, in a weekly and an all-time view.
 *
 * The four categories have very different sizes (millions of Solaris, thousands of seconds, a handful of kills), so a
 * plain sum would only ever rank by Solaris. Instead each category is worth up to 25 points: the guild with the most
 * in a category gets 25, every other guild gets its share of that leader's amount. The score is the sum, 0 to 100.
 * A guild that leads every category scores 100; a guild with nothing in a category gets 0 for it.
 *
 * Everything here works on per-character amounts the server already read from the same records as the player boards
 * (see `server/board.ts`); character ids never reach this module's output, only guild ids, guild names and totals.
 */

import { formatIntegerIn } from '../../lib/i18n/format';
import { INTL_TAGS, type Locale } from '../../lib/i18n/locales';

export const GUILD_BOARD_CATEGORIES = ['solaris', 'playtime', 'kills', 'dungeons'] as const;
export type GuildBoardCategory = (typeof GUILD_BOARD_CATEGORIES)[number];
export type GuildBoardView = 'weekly' | 'all';

/** Points one category is worth; four categories make a score out of 100. */
export const CATEGORY_POINTS = 25;
/** Guilds shown on a board. */
export const GUILD_BOARD_LIMIT = 50;

/**
 * One guild's row. `solaris` is a decimal string because Solaris totals can pass `Number.MAX_SAFE_INTEGER`;
 * the other totals are plain counts (seconds, kills, runs). `members` counts the guild's characters that added
 * anything to any category on this board.
 */
export type GuildBoardRow = {
  rank: number;
  guildId: string;
  guild: string;
  score: number;
  solaris: string;
  playtime: number;
  kills: number;
  dungeons: number;
  members: number;
};

export type GuildBoard = {
  /** Weekly: Monday 00:00 UTC of the running week. All-time: null. */
  weekId: string | null;
  rows: GuildBoardRow[];
  /** Guilds with anything to show, before the limit. */
  guilds: number;
};

export type GuildBoardsResponse = {
  ok: true;
  /** When the worker built these boards; null when it has not run yet. */
  updatedAt: number | null;
  /** False until the guild wars worker has read the guild rosters once (no character can be placed in a guild). */
  rosterReady: boolean;
  weekly: GuildBoard;
  all: GuildBoard;
};

/** One guild's totals before ranking. */
export type GuildTotals = {
  guildId: string;
  guild: string;
  solaris: bigint;
  playtime: number;
  kills: number;
  dungeons: number;
  members: number;
};

/** The share of the category leader's amount, as a number from 0 to 1. BigInt-safe for Solaris. */
function share(value: bigint | number, best: bigint | number): number {
  if (typeof value === 'bigint' && typeof best === 'bigint') {
    if (best <= 0n || value <= 0n) return 0;
    // Six decimal places of precision is far more than a score rounded to one decimal needs.
    return Number((value * 1_000_000n) / best) / 1_000_000;
  }
  const amount = Number(value);
  const top = Number(best);
  return top > 0 && amount > 0 ? amount / top : 0;
}

/**
 * Scores and ranks guild totals. Pure.
 *
 * Highest score first; equal scores by more Solaris, then more playtime, more kills, more runs, then guild name and id
 * so the order never depends on input order. Equal scores still get their own rank (1, 2, 3…), because ties on every
 * one of those amounts are practically impossible.
 */
export function rankGuilds(totals: readonly GuildTotals[], limit = GUILD_BOARD_LIMIT): GuildBoardRow[] {
  const shown = totals.filter((row) => row.solaris > 0n || row.playtime > 0 || row.kills > 0 || row.dungeons > 0);
  const best = {
    solaris: shown.reduce((max, row) => (row.solaris > max ? row.solaris : max), 0n),
    playtime: Math.max(0, ...shown.map((row) => row.playtime)),
    kills: Math.max(0, ...shown.map((row) => row.kills)),
    dungeons: Math.max(0, ...shown.map((row) => row.dungeons)),
  };
  const scored = shown.map((row) => {
    const points =
      CATEGORY_POINTS *
      (share(row.solaris, best.solaris) +
        share(row.playtime, best.playtime) +
        share(row.kills, best.kills) +
        share(row.dungeons, best.dungeons));
    return { row, score: Math.round(points * 10) / 10 };
  });
  scored.sort(
    (a, b) =>
      b.score - a.score ||
      (a.row.solaris === b.row.solaris ? 0 : a.row.solaris > b.row.solaris ? -1 : 1) ||
      b.row.playtime - a.row.playtime ||
      b.row.kills - a.row.kills ||
      b.row.dungeons - a.row.dungeons ||
      a.row.guild.localeCompare(b.row.guild) ||
      a.row.guildId.localeCompare(b.row.guildId),
  );
  return scored.slice(0, limit).map(({ row, score }, index) => ({
    rank: index + 1,
    guildId: row.guildId,
    guild: row.guild,
    score,
    solaris: row.solaris.toString(),
    playtime: row.playtime,
    kills: row.kills,
    dungeons: row.dungeons,
    members: row.members,
  }));
}

/** "12h 5m" style playtime for the board. */
export function formatPlaytime(seconds: number, locale: Locale = 'en'): string {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  return hours > 0 ? `${formatIntegerIn(locale, hours)}h ${minutes}m` : `${minutes}m`;
}

/** Solaris with thousands separators; works on decimal strings of any length. */
export function formatSolaris(value: string, locale: Locale = 'en'): string {
  // Totals are decimal strings (they can pass 2^53); formatIntegerIn groups them as a BigInt in the reader's language.
  return /^\d+$/.test(value) ? formatIntegerIn(locale, value) : value;
}

/** A guild's board score with exactly one decimal (`12.0`, German `12,0`), in the reader's language (#178). */
export function formatScore(score: number, locale: Locale = 'en'): string {
  return new Intl.NumberFormat(INTL_TAGS[locale], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(score);
}

/** Guild ids as the Console reports them; also the guild page's `?guild=` parameter. */
export const GUILD_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

/** The guild page for a board row. */
export const guildPageHref = (guildId: string) => `/guilds?guild=${encodeURIComponent(guildId)}`;
