import { describe, expect, it } from 'vitest';
import { gameAchievements } from '../../src/features/game-records/achievements';

describe('game achievements', () => {
  it('shows the next goal and caps at the last one', () => {
    expect(gameAchievements({ dungeons: 10, tracks: [{ track: 'Combat', level: 100 }] })).toEqual([
      { name: 'Dungeon runs', value: 10, goal: 50 },
      { name: 'Combat', value: 100, goal: 100 },
    ]);
  });
});
