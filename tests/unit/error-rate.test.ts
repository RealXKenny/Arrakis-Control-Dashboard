import { describe, expect, it } from 'vitest';
import { checkErrorRate, type ErrorRateState } from '../../src/features/server-status/error-rate';

const MINUTE = 60_000;
const start: ErrorRateState = { samples: [], alerting: false };

describe('request error-rate alert', () => {
  it('turns on when failures rise, and off only once they are well below', () => {
    let check = checkErrorRate(start, { at: 0, requests: 1000, failed: 10 });
    expect(check).toMatchObject({ percent: null, changed: null });
    check = checkErrorRate(check.state, { at: MINUTE, requests: 1100, failed: 30 });
    expect(check).toMatchObject({ percent: 20, changed: 'on' });
    check = checkErrorRate(check.state, { at: 2 * MINUTE, requests: 1300, failed: 34 });
    expect(check).toMatchObject({ percent: 8, changed: null });
    expect(check.state.alerting).toBe(true);
    check = checkErrorRate(check.state, { at: 3 * MINUTE, requests: 2000, failed: 34 });
    expect(check).toMatchObject({ changed: 'off' });
  });

  it('ignores quiet periods and restarts the window after a restart', () => {
    let check = checkErrorRate(start, { at: 0, requests: 100, failed: 0 });
    check = checkErrorRate(check.state, { at: MINUTE, requests: 120, failed: 20 });
    expect(check).toMatchObject({ percent: null, changed: null });
    check = checkErrorRate(check.state, { at: 2 * MINUTE, requests: 5, failed: 5 });
    expect(check.state.samples).toHaveLength(1);
    expect(check.percent).toBeNull();
  });
});
