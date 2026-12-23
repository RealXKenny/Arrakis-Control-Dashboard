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

/** The best single week in each race among the weeks kept (roadmap d310). Null when nobody has raced. */
export function weekRecords(weeks: readonly HallWeek[]) {
  let gain: { name: string | null; value: string; weekId: string } | null = null;
  let runs: { name: string | null; value: number; weekId: string } | null = null;
  for (const week of weeks) {
    for (const winner of week.solaris)
      if (winner.gain && /^\d+$/.test(winner.gain) && (!gain || BigInt(winner.gain) > BigInt(gain.value)))
        gain = { name: winner.name, value: winner.gain, weekId: week.weekId };
    for (const winner of week.dungeons)
      if (winner.runs !== undefined && (!runs || winner.runs > runs.value))
        runs = { name: winner.name, value: winner.runs, weekId: week.weekId };
  }
  return { gain, runs };
}
export const HALL_OF_FAME_CHAMPIONS = 5;
