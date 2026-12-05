/** One podium place of a closed weekly race. Character names only, never player ids. */
export type HallWinner = { place: number; name: string | null; prize: string; gain?: string; runs?: number };

/** One closed week: the Solaris race and the dungeon runs race podiums (either may be empty). */
export type HallWeek = { weekId: string; solaris: HallWinner[]; dungeons: HallWinner[] };

/** A character who won a race (first place) at least once in the weeks kept. */
export type HallChampion = { name: string | null; wins: number; podiums: number };

export type HallOfFame = {
  /** Newest first, only weeks with at least one winner. */
  weeks: HallWeek[];
  champions: { solaris: HallChampion[]; dungeons: HallChampion[] };
  /** How many past weeks were looked at (the dashboard keeps eight). */
  weeksKept: number;
};

export const HALL_OF_FAME_WEEKS = 8;
export const HALL_OF_FAME_CHAMPIONS = 5;
