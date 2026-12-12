import { describe, expect, it } from 'vitest';
import {
  PORTAL_REFRESH_MS,
  PORTAL_STALE_MS,
  portalReadingState,
  shouldRefreshPortal,
} from '../../../src/features/portal/live';
import { isOnlineStatus, pendingSkillPoints } from '../../../src/features/portal/character-summary';

describe('live portal refresh', () => {
  const last = Date.parse('2026-12-11T12:00:00Z');

  it('refreshes a visible, online page once a minute has passed', () => {
    expect(shouldRefreshPortal({ hidden: false, offline: false, last, now: last + PORTAL_REFRESH_MS - 1 })).toBe(false);
    expect(shouldRefreshPortal({ hidden: false, offline: false, last, now: last + PORTAL_REFRESH_MS })).toBe(true);
  });

  it('never refreshes a hidden or offline page', () => {
    const now = last + 10 * PORTAL_REFRESH_MS;
    expect(shouldRefreshPortal({ hidden: true, offline: false, last, now })).toBe(false);
    expect(shouldRefreshPortal({ hidden: false, offline: true, last, now })).toBe(false);
  });

  it('labels the world reading live, stale or ahead of the device clock', () => {
    const at = '2026-12-11T12:00:00.000Z';
    expect(portalReadingState(at, last + 30_000)).toBe('live');
    expect(portalReadingState(at, last + PORTAL_STALE_MS + 1)).toBe('stale');
    expect(portalReadingState(at, last - 5 * 60_000)).toBe('ahead');
    expect(portalReadingState(null, last)).toBe('stale');
    expect(portalReadingState('not a date', last)).toBe('stale');
  });
});

describe('portal character card', () => {
  it('only counts whole, positive unspent skill points', () => {
    expect(pendingSkillPoints(3)).toBe(3);
    expect(pendingSkillPoints('12')).toBe(12);
    for (const value of [0, -1, 1.5, null, undefined, '', 'many', {}]) expect(pendingSkillPoints(value)).toBeNull();
  });

  it('reads the Console status as online only when it says so', () => {
    expect(isOnlineStatus('Online')).toBe(true);
    expect(isOnlineStatus(' ONLINE ')).toBe(true);
    for (const status of ['Offline', 'Unknown', '', null, undefined]) expect(isOnlineStatus(status)).toBe(false);
  });
});
