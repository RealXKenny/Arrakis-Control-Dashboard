import { describe, expect, it } from 'vitest';
import { cachedFreshnessLabel, freshnessPhase, isOutOfDate, readingAge } from '../../../src/lib/ui/reading-freshness';
import { LIVE_REFRESH_MS, shouldLiveRefresh } from '../../../src/lib/ui/live-refresh';

const now = 1_000 * 60 * 60 * 24;
const reading = (ageMs: number, state: 'fresh' | 'stale', refreshFailed = false) => ({
  fetchedAt: now - ageMs,
  state,
  refreshFailed,
});

describe('cached reading freshness', () => {
  it('calls a long-pending refresh delayed instead of "on the way"', () => {
    const refreshMs = 10 * 60_000;
    expect(freshnessPhase(reading(30_000, 'fresh'), now, refreshMs)).toBe('current');
    expect(freshnessPhase(reading(11 * 60_000, 'stale'), now, refreshMs)).toBe('refreshing');
    expect(freshnessPhase(reading(768 * 60_000, 'stale'), now, refreshMs)).toBe('delayed');
    expect(freshnessPhase(reading(60_000, 'fresh', true), now, refreshMs)).toBe('cached');
    expect(cachedFreshnessLabel(reading(11 * 60_000, 'stale'), now, refreshMs)).toBe(
      'Updated 11 minutes ago. A refresh is on the way.',
    );
    expect(cachedFreshnessLabel(reading(768 * 60_000, 'stale'), now, refreshMs)).toContain(
      'Updated 12 hours 48 minutes ago. The refresh is taking longer than usual',
    );
  });

  it('treats every phase but current as out of date', () => {
    expect(isOutOfDate('current')).toBe(false);
    expect(['refreshing', 'delayed', 'cached'].every((phase) => isOutOfDate(phase as never))).toBe(true);
  });

  it('writes long ages in hours and days', () => {
    expect(readingAge(20_000)).toBe('less than a minute ago');
    expect(readingAge(60_000)).toBe('1 minute ago');
    expect(readingAge(89 * 60_000)).toBe('89 minutes ago');
    expect(readingAge(120 * 60_000)).toBe('2 hours ago');
    expect(readingAge(121 * 60_000)).toBe('2 hours 1 minute ago');
    expect(readingAge(50 * 3_600_000)).toBe('2 days 2 hours ago');
  });
});

describe('live page refresh', () => {
  it('refreshes visible, online pages once per interval only', () => {
    const last = 5_000;
    const at = (offset: number, extra = {}) => ({ hidden: false, offline: false, last, now: last + offset, ...extra });
    expect(shouldLiveRefresh(at(LIVE_REFRESH_MS - 1))).toBe(false);
    expect(shouldLiveRefresh(at(LIVE_REFRESH_MS))).toBe(true);
    expect(shouldLiveRefresh(at(120_000), 120_000)).toBe(true);
    expect(shouldLiveRefresh(at(119_999), 120_000)).toBe(false);
    expect(shouldLiveRefresh(at(LIVE_REFRESH_MS, { hidden: true }))).toBe(false);
    expect(shouldLiveRefresh(at(LIVE_REFRESH_MS, { offline: true }))).toBe(false);
  });
});
