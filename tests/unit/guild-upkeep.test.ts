import { describe, expect, it } from 'vitest';
import { baseUpkeep } from '../../src/features/guilds/upkeep';

describe('base upkeep', () => {
  it('keeps the newest warning for member bases and counts down from it', () => {
    const now = 10 * 86_400_000;
    const warnings = [
      { player: '1', base: 'Sietch', secondsLeft: 7200, at: now - 3_600_000 },
      { player: '1', base: 'Sietch', secondsLeft: 999999, at: now - 7_200_000 },
      { player: '2', base: 'Camp', secondsLeft: 100, at: now - 8 * 86_400_000 },
      { player: '9', base: 'Stranger', secondsLeft: 100, at: now },
    ];
    expect(
      baseUpkeep(
        warnings,
        new Map([
          ['1', 'paul'],
          ['2', 'chani'],
        ]),
        now,
      ),
    ).toEqual([{ member: 'paul', base: 'Sietch', hoursLeft: 1, readingAt: now - 3_600_000 }]);
  });
});
