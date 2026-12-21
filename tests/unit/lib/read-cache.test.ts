import { afterEach, expect, it, vi } from 'vitest';
import { ReadCache } from '../../../src/lib/cache/read-cache';
afterEach(() => {
  vi.useRealTimers();
});
it('coalesces simultaneous reads, caches for 30 seconds and supports forced refresh', async () => {
  vi.useFakeTimers();
  const cache = new ReadCache<number>(
    () => 1,
    () => true,
  );
  const load = vi.fn().mockResolvedValue(10);
  await Promise.all([cache.get('a', load), cache.get('a', load)]);
  await vi.advanceTimersByTimeAsync(29999);
  await cache.get('a', load);
  expect(load).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  await cache.get('a', load);
  expect(load).toHaveBeenCalledTimes(2);
  await cache.get('a', load, true);
  expect(load).toHaveBeenCalledTimes(3);
});
it('does not cache failures and isolates keys', async () => {
  const cache = new ReadCache<number>(
    () => 1,
    (value) => value > 0,
  );
  const load = vi.fn().mockResolvedValue(0);
  await cache.get('a', load);
  await cache.get('a', load);
  expect(load).toHaveBeenCalledTimes(2);
  load.mockResolvedValue(1);
  await cache.get('a', load);
  await cache.get('b', load);
  expect(load).toHaveBeenCalledTimes(4);
  await expect(
    cache.get('error', async () => {
      throw new Error('down');
    }),
  ).rejects.toThrow();
  expect((await cache.get('error', async () => 2)).data).toBe(2);
});
it('does not resurrect an invalidated in-flight reading', async () => {
  const cache = new ReadCache<number>(
    () => 1,
    () => true,
  );
  let finish: (value: number) => void = () => undefined;
  const pending = cache.get(
    'user:a',
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  cache.clear('user:');
  finish(1);
  await pending;
  expect((await cache.get('user:a', async () => 2)).data).toBe(2);
});

it('coalesces a burst but rejects distinct work beyond the pending budget', async () => {
  const cache = new ReadCache<number>(
    () => 1,
    () => true,
    { maxPending: 1 },
  );
  let finish: (value: number) => void;
  const load = vi.fn(
    () =>
      new Promise<number>((resolve) => {
        finish = resolve;
      }),
  );
  const burst = Array.from({ length: 1000 }, () => cache.get('shared', load));
  const overflow = vi.fn().mockResolvedValue(2);
  await expect(cache.get('other', overflow)).rejects.toMatchObject({ statusCode: 503, code: 'SERVER_BUSY' });
  expect(load).toHaveBeenCalledTimes(1);
  expect(overflow).not.toHaveBeenCalled();
  finish!(1);
  await Promise.all(burst);
  expect((await cache.get('other', overflow)).data).toBe(2);
});

it('answers a stale reading at once and refreshes it once in the background', async () => {
  vi.useFakeTimers();
  const cache = new ReadCache<number>(
    () => 1,
    () => true,
    { ttlMs: 1000, staleMs: 10_000 },
  );
  let finish: (value: number) => void = () => undefined;
  const load = vi.fn().mockResolvedValueOnce(1);
  expect((await cache.get('a', load)).data).toBe(1);
  await vi.advanceTimersByTimeAsync(1500);
  load.mockImplementation(
    () =>
      new Promise<number>((resolve) => {
        finish = resolve;
      }),
  );
  expect((await cache.get('a', load)).data).toBe(1);
  expect((await cache.get('a', load)).data).toBe(1);
  expect(load).toHaveBeenCalledTimes(2);
  finish(2);
  await vi.advanceTimersByTimeAsync(0);
  expect((await cache.get('a', load)).data).toBe(2);
  await vi.advanceTimersByTimeAsync(11_000);
  load.mockResolvedValue(3);
  expect((await cache.get('a', load)).data).toBe(3);
});

it('keeps the stale reading when a background refresh fails', async () => {
  vi.useFakeTimers();
  const cache = new ReadCache<number>(
    () => 1,
    () => true,
    { ttlMs: 1000, staleMs: 10_000 },
  );
  expect((await cache.get('a', async () => 1)).data).toBe(1);
  await vi.advanceTimersByTimeAsync(1500);
  expect(
    (
      await cache.get('a', async () => {
        throw new Error('down');
      })
    ).data,
  ).toBe(1);
  await vi.advanceTimersByTimeAsync(0);
  expect((await cache.get('a', async () => 4)).data).toBe(1);
});
