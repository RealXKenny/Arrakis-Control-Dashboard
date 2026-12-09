import { afterEach, expect, it, vi } from 'vitest';
import { LastGood } from '../../../src/lib/cache/last-good';

afterEach(() => vi.useRealTimers());

it('returns the last good reading with the time it was saved', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-08T10:00:00Z'));
  const store = new LastGood<{ value: number }>();
  expect(store.recall('a')).toBeNull();
  store.remember('a', { value: 1 });
  vi.setSystemTime(new Date('2026-12-08T10:05:00Z'));
  store.remember('a', { value: 2 });
  expect(store.recall('a')).toEqual({ data: { value: 2 }, savedAt: '2026-12-08T10:05:00.000Z' });
});

it('forgets readings older than its limit and drops the oldest key when full', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-08T10:00:00Z'));
  const store = new LastGood<number>({ maxEntries: 2, maxAgeMs: 60_000 });
  store.remember('a', 1);
  store.remember('b', 2);
  store.remember('c', 3);
  expect(store.recall('a')).toBeNull();
  expect(store.recall('c')?.data).toBe(3);
  vi.setSystemTime(new Date('2026-12-08T10:02:00Z'));
  expect(store.recall('b')).toBeNull();
});
