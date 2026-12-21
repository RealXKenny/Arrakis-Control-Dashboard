import { describe, expect, it } from 'vitest';
import { activeStorm } from '../../../src/features/map/utils/coriolis';

describe('live map storm overlay', () => {
  const wipe = Date.UTC(2027, 0, 5, 10);
  const cycle = new Date(wipe).toISOString();
  const hour = 3_600_000;

  it('shows only while the storm builds or peaks', () => {
    expect(activeStorm(cycle, wipe - 20 * hour)).toBeNull();
    expect(activeStorm(cycle, wipe - 12 * hour)).toBeNull();
    expect(activeStorm(cycle, wipe - 5 * hour)).toEqual({ stage: 'buildUp', wipeAt: wipe });
    expect(activeStorm(cycle, wipe - hour / 2)).toEqual({ stage: 'peak', wipeAt: wipe });
    expect(activeStorm(cycle, wipe + hour)).toBeNull();
  });
});
