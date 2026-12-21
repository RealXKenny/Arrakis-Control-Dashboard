import { describe, expect, it } from 'vitest';
import { isOfflineCopy, offlineCopySavedAt } from '../../../src/lib/ui/offline-copy';

const root = (value: string | null) => ({
  getAttribute: (name: string) => (name === 'data-offline-copy' ? value : null),
});

describe('offline copy marker (#115)', () => {
  it('reads the saved time from <html>', () => {
    expect(offlineCopySavedAt(root('2026-12-17T10:00:00.000Z'))).toBe(Date.parse('2026-12-17T10:00:00.000Z'));
    expect(isOfflineCopy(root('2026-12-17T10:00:00.000Z'))).toBe(true);
  });

  it('treats a live page as live', () => {
    expect(offlineCopySavedAt(root(null))).toBeNull();
    expect(isOfflineCopy(root(null))).toBe(false);
    expect(isOfflineCopy(null)).toBe(false);
  });

  it('still marks a copy whose time is unreadable as offline, with an unknown time', () => {
    expect(offlineCopySavedAt(root(''))).toBe(0);
    expect(isOfflineCopy(root('not a date'))).toBe(true);
  });
});
