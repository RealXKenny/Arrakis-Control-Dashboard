import { describe, expect, it } from 'vitest';
import { suggestedGoals, type AchievementView } from '../../src/features/achievements/model';

const goal = (id: string, source: AchievementView['source'], threshold: number, progress: number | null) =>
  ({ id, source, threshold, progress, state: 'locked' }) as AchievementView;

describe('suggested goals (#292)', () => {
  it('offers the next milestone of each source, closest first, and skips unknown progress', () => {
    const picks = suggestedGoals([
      goal('pvp-10', 'pvp', 10, 2),
      goal('pvp-50', 'pvp', 50, 2),
      goal('time-10', 'playtime', 10, 9),
      goal('chat', 'discord', 1, null),
    ]);
    expect(picks.map((pick) => pick.id)).toEqual(['time-10', 'pvp-10']);
  });
});
