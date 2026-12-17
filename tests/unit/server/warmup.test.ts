import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  defaultWarmupTasks,
  runWarmup,
  startCacheWarmup,
  WARMUP_DEADLINE_MS,
  type WarmupTask,
} from '../../../src/server/warmup';

/**
 * Cache warm-up after start (#176): bounded, never throws, never retries, finishes inside two minutes and never holds
 * up startup.
 */
const task = (name: string, run: () => Promise<unknown>, console = true): WarmupTask => ({ name, console, run });
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

afterEach(() => {
  vi.useRealTimers();
});

describe('runWarmup', () => {
  it('reports each reading as warmed or failed and never throws', async () => {
    const summary = await runWarmup([
      task('ok', async () => 1),
      task('broken', async () => {
        throw new Error('Console said no');
      }),
    ]);
    expect(summary.results).toEqual([
      { name: 'ok', outcome: 'warmed', ms: expect.any(Number) },
      { name: 'broken', outcome: 'failed', ms: expect.any(Number) },
    ]);
    expect(summary.counts).toEqual({ warmed: 1, failed: 1, 'timed-out': 0, skipped: 0 });
  });

  it('runs every task once, with at most the configured number at a time', async () => {
    let running = 0;
    let peak = 0;
    const calls: string[] = [];
    const tasks = Array.from({ length: 7 }, (_, index) =>
      task(`t${index}`, async () => {
        calls.push(`t${index}`);
        running++;
        peak = Math.max(peak, running);
        await wait(5);
        running--;
      }),
    );
    const summary = await runWarmup(tasks, { concurrency: 3 });
    expect(peak).toBe(3);
    expect(calls.sort()).toEqual(tasks.map((t) => t.name).sort());
    expect(summary.counts.warmed).toBe(7);
  });

  it('times out a slow reading without retrying it and moves on', async () => {
    const slow = vi.fn(() => wait(200));
    const summary = await runWarmup([task('slow', slow), task('fast', async () => 1)], {
      taskTimeoutMs: 20,
      concurrency: 1,
    });
    expect(summary.results.map((r) => r.outcome)).toEqual(['timed-out', 'warmed']);
    expect(slow).toHaveBeenCalledTimes(1);
  });

  it('stops waiting at the overall deadline and skips readings that never started', async () => {
    const never = vi.fn(async () => 1);
    const started = Date.now();
    const summary = await runWarmup([task('hang', () => new Promise(() => {})), task('later', never)], {
      deadlineMs: 30,
      taskTimeoutMs: 10_000,
      concurrency: 1,
    });
    expect(Date.now() - started).toBeLessThan(1_000);
    expect(summary.results.map((r) => r.outcome)).toEqual(['timed-out', 'skipped']);
    expect(never).not.toHaveBeenCalled();
  });

  it('skips Console readings while the circuit breaker is open, but still warms the others', async () => {
    const consoleRead = vi.fn(async () => 1);
    const github = vi.fn(async () => 1);
    const summary = await runWarmup([task('console', consoleRead, true), task('github', github, false)], {
      consoleOpen: () => true,
    });
    expect(consoleRead).not.toHaveBeenCalled();
    expect(github).toHaveBeenCalledTimes(1);
    expect(summary.counts).toEqual({ warmed: 1, failed: 0, 'timed-out': 0, skipped: 1 });
  });

  it('promises to finish inside two minutes', () => {
    expect(WARMUP_DEADLINE_MS).toBeLessThan(120_000);
  });
});

describe('startCacheWarmup', () => {
  const logger = () => ({ info: vi.fn(), warn: vi.fn(), debug: vi.fn() });

  it('returns before any reading starts, so startup is never held up', async () => {
    const run = vi.fn(async () => 1);
    const log = logger();
    const done = startCacheWarmup(log, [task('reading', run)], { consoleOpen: () => false });
    // Still synchronous: nothing has run yet.
    expect(run).not.toHaveBeenCalled();
    const summary = await done;
    expect(run).toHaveBeenCalledTimes(1);
    expect(summary.counts.warmed).toBe(1);
    expect(log.info).toHaveBeenCalledWith('Cache warm-up finished', expect.objectContaining({ warmed: 1 }));
  });

  it('logs a warning naming the readings that did not finish', async () => {
    const log = logger();
    await startCacheWarmup(
      log,
      [
        task('world:HaggaBasin', async () => {
          throw new Error('down');
        }),
      ],
      { consoleOpen: () => false },
    );
    expect(log.warn).toHaveBeenCalledWith(
      'Cache warm-up finished',
      expect.objectContaining({ failed: 1, unfinished: 'world:HaggaBasin' }),
    );
  });
});

describe('defaultWarmupTasks', () => {
  it('lists unique readings, Console ones flagged, and leaves worker-kept boards out', () => {
    const tasks = defaultWarmupTasks();
    const names = tasks.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toContain('world:HaggaBasin');
    expect(names).toContain('status:telemetry');
    expect(names.some((name) => /solaris|guild/.test(name))).toBe(false);
    expect(tasks.find((t) => t.name === 'roadmap')?.console).toBe(false);
    expect(tasks.find((t) => t.name === 'leaderboard:pvp')?.console).toBe(true);
  });
});
