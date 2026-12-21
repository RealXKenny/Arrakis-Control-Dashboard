import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pacedCaller, paceRate } from '../../../src/server/integrations/dunedocker/crawl-pacer';
import { crawlSolaris, CRAWL_DEADLINE_MS, CRAWL_PACE } from '../../../src/features/solaris/server/leaderboard';

/** A Console stand-in that answers after `latencyMs` (fake timers) and records when each request started. */
function fakeConsole(answer: (route: string) => unknown, latencyMs = 0) {
  const starts: number[] = [];
  let inFlight = 0;
  let peak = 0;
  return {
    starts,
    peak: () => peak,
    request: async (_method: string, route: string) => {
      starts.push(Date.now());
      inFlight++;
      peak = Math.max(peak, inFlight);
      try {
        if (latencyMs) await new Promise((resolve) => setTimeout(resolve, latencyMs));
        return answer(route);
      } finally {
        inFlight--;
      }
    },
  };
}

/** Runs `work` under fake timers to the end, so pacing is measured exactly without waiting. */
async function run<T>(work: () => Promise<T>): Promise<T> {
  const promise = work();
  promise.catch(() => undefined);
  await vi.runAllTimersAsync();
  return promise;
}

beforeEach(() => {
  vi.useFakeTimers({ now: 0 });
});
afterEach(() => {
  vi.useRealTimers();
});

describe('crawl pacing (#214)', () => {
  it('picks the rate from the expected requests and the window, within its bounds', () => {
    expect(paceRate(1_200, 240_000, 2, 25)).toBe(5);
    expect(paceRate(10, 240_000, 2, 25)).toBe(2);
    expect(paceRate(100_000, 240_000, 2, 25)).toBe(25);
    expect(paceRate(10, 0, 2, 25)).toBe(25);
  });

  it('starts requests evenly spaced, in order, with a limit on how many run at once', async () => {
    const upstream = fakeConsole(() => ({ ok: true }));
    const paced = pacedCaller(upstream, {
      spreadMs: 10_000,
      expectedRequests: 20,
      minPerSecond: 1,
      maxPerSecond: 100,
      maxInFlight: 3,
    });
    await run(() => Promise.all(Array.from({ length: 20 }, (_, index) => paced.request('GET', `/api/x/${index}`))));
    expect(paced.stats()).toMatchObject({ perSecond: 2, requests: 20 });
    // Two per second: 500 ms apart, the last at 9.5 s, inside the 10-second window.
    expect(upstream.starts).toEqual(Array.from({ length: 20 }, (_, index) => index * 500));
    expect(upstream.peak()).toBeLessThanOrEqual(3);
  });

  it('never lets more than maxInFlight requests run, even when the Console is slow', async () => {
    const upstream = fakeConsole(() => ({}), 5_000);
    const paced = pacedCaller(upstream, {
      spreadMs: 1_000,
      expectedRequests: 50,
      minPerSecond: 1,
      maxPerSecond: 50,
      maxInFlight: 4,
    });
    await run(() => Promise.all(Array.from({ length: 30 }, () => paced.request('GET', '/api/slow'))));
    expect(upstream.peak()).toBe(4);
    expect(paced.stats().peakInFlight).toBe(4);
  });

  it('passes failures through and frees the place of a failed request', async () => {
    let calls = 0;
    const paced = pacedCaller(
      {
        request: async () => {
          calls++;
          if (calls === 1) throw new Error('Console down');
          return 'ok';
        },
      },
      { spreadMs: 1_000, expectedRequests: 2, minPerSecond: 1, maxPerSecond: 10, maxInFlight: 1 },
    );
    await expect(run(() => paced.request('GET', '/a'))).rejects.toThrow('Console down');
    await expect(run(() => paced.request('GET', '/b'))).resolves.toBe('ok');
  });

  it('halves the Solaris crawl peak at least: 6 requests in flight at most and an even start rate', async () => {
    const players = Array.from({ length: 100 }, (_, index) => ({
      actor_id: 1000 + index,
      character_name: `P${index}`,
    }));
    const upstream = fakeConsole((route) => {
      if (route === '/api/players') return { rows: players, totalCount: players.length };
      if (route.endsWith('/currency'))
        return {
          capabilities: { currency: true },
          rows: [{ currency_id: 0, balance: '10', label: 'Solari Credit' }],
        };
      if (route.endsWith('/solaris-coin')) return { capabilities: { solarisCoin: true }, total: 1 };
      if (route.endsWith('/bases')) return { rows: [] };
      throw new Error(route);
    }, 200);
    // 100 characters, three reads each at a minimum of 2 per second: the reads spread over about 150 seconds.
    const board = await run(() => crawlSolaris(upstream));
    expect(board.players).toBe(100);
    expect(board.unreadable).toBe(0);
    expect(board.rows).toHaveLength(100);
    // Before #214: 8 workers with three requests each could have 24 in flight. Now at most CRAWL_PACE.maxInFlight.
    expect(upstream.peak()).toBeLessThanOrEqual(CRAWL_PACE.maxInFlight);
    expect(upstream.peak() * 2).toBeLessThanOrEqual(24);
    // No second of the crawl starts more than the rate cap, and the reads spread over most of the window.
    const perSecond = new Map<number, number>();
    for (const at of upstream.starts)
      perSecond.set(Math.floor(at / 1000), (perSecond.get(Math.floor(at / 1000)) ?? 0) + 1);
    expect(Math.max(...perSecond.values())).toBeLessThanOrEqual(CRAWL_PACE.maxPerSecond + 1);
    expect(Math.max(...upstream.starts)).toBeGreaterThan(CRAWL_DEADLINE_MS / 2);
    expect(Math.max(...perSecond.values())).toBeLessThanOrEqual(3);
    expect(Math.max(...upstream.starts)).toBeLessThanOrEqual(CRAWL_DEADLINE_MS + 1_000);
  });
});
