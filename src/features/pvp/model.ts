/** One ranked player on the PvP leaderboard. Only the character name reaches the browser, never a controller id. */
export type PvpEntry = { rank: number; name: string | null; kills: number; deaths: number };
export type PvpKill = { at: number; killer: string | null; victim: string | null };

export type PvpBoard = {
  /** False when this Console does not record combat (yet). */
  supported: boolean;
  entries: PvpEntry[];
  recentKills: PvpKill[];
  /** When the Console's combat recording began, if it says. */
  recordedSince: number | null;
};

/** `state`, `refreshMs` and `checkedAt` let the page say when the shared reading is out of date (see lib/ui/reading-freshness). */
export type PvpReading = {
  board: PvpBoard;
  fetchedAt: number;
  state: 'fresh' | 'stale';
  refreshFailed: boolean;
  refreshMs: number;
  /** When the server rendered this reading, the moment its age is judged at. */
  checkedAt: number;
};

export const PVP_PAGE_SIZE = 50;

/** Kills per death, two decimals; a player who never died shows their kills. */
export function kdRatio(entry: { kills: number; deaths: number }): string {
  return entry.deaths === 0 ? entry.kills.toFixed(2) : (entry.kills / entry.deaths).toFixed(2);
}
