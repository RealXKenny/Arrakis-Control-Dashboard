/** Achievements from what a player has done in the game (roadmap, bot #87). */
export type GameStats = { dungeons: number; tracks: { track: string; level: number }[] };
export type GameAchievement = { name: string; value: number; goal: number };

const DUNGEON_GOALS = [1, 10, 50];
const LEVEL_GOALS = [10, 50, 100];

/** The next goal not yet reached, or the last one when all are. */
const nextGoal = (value: number, goals: readonly number[]) => goals.find((goal) => value < goal) ?? goals.at(-1)!;

export function gameAchievements(stats: GameStats): GameAchievement[] {
  return [
    { name: 'Dungeon runs', value: stats.dungeons, goal: nextGoal(stats.dungeons, DUNGEON_GOALS) },
    ...[...stats.tracks]
      .sort((a, b) => a.track.localeCompare(b.track))
      .map(({ track, level }) => ({ name: track, value: level, goal: nextGoal(level, LEVEL_GOALS) })),
  ].map((row) => ({ ...row, value: Math.min(row.value, row.goal) }));
}
