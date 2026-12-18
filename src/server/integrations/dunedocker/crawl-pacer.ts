import '../../../lib/assert-server';
import type { DuneConsoleClient } from '../dune';

/**
 * Gentler leaderboard crawls (#214). A crawl that reads every character used to start as many requests as its workers
 * could (8 workers, each with up to three requests in flight, so about 24 at once), finish in a minute or two and then
 * leave the Console idle until the next refresh. That burst is what the Console notices.
 *
 * `pacedCaller` wraps the Console client for one crawl so its requests are spread evenly over a chosen window:
 * - the rate is the crawl's expected request count divided by the window, kept between `minPerSecond` and
 *   `maxPerSecond`, so a small directory is not slowed down to a crawl and a large one never bursts;
 * - every request takes the next slot `1 / rate` seconds after the previous one, in the order they were asked for;
 * - at most `maxInFlight` requests run at once, whatever the Console's latency.
 *
 * It only changes when requests start, never what is asked or how answers are read, so a paced crawl returns exactly
 * what an unpaced one would. Pacing is per crawl (per process); the shared cache's refresh lock already makes sure
 * only one instance crawls a board at a time.
 */

type Caller = Pick<DuneConsoleClient, 'request'>;

export interface PaceOptions {
  /** How long the crawl should take when it runs at its natural rate. */
  spreadMs: number;
  /** Requests the crawl expects to make, for the rate. */
  expectedRequests: number;
  minPerSecond: number;
  maxPerSecond: number;
  maxInFlight: number;
  /** For tests. */
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
}

export interface PaceStats {
  /** The rate the crawl was paced at, requests per second. */
  perSecond: number;
  requests: number;
  /** The most requests that were running at the same time. */
  peakInFlight: number;
}

export type PacedCaller = Caller & { stats(): PaceStats };

/** Requests per second for `expected` requests over `spreadMs`, kept within the bounds. Pure. */
export function paceRate(expected: number, spreadMs: number, minPerSecond: number, maxPerSecond: number): number {
  const wanted = spreadMs > 0 ? Math.max(0, expected) / (spreadMs / 1000) : maxPerSecond;
  return Math.min(maxPerSecond, Math.max(minPerSecond, wanted));
}

const realSleep = (ms: number) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    timer.unref?.();
  });

export function pacedCaller(client: Caller, options: PaceOptions): PacedCaller {
  const now = options.now ?? Date.now;
  const sleep = options.sleep ?? realSleep;
  const perSecond = paceRate(options.expectedRequests, options.spreadMs, options.minPerSecond, options.maxPerSecond);
  const gapMs = 1000 / perSecond;
  const maxInFlight = Math.max(1, Math.floor(options.maxInFlight));
  let nextSlot = 0;
  let inFlight = 0;
  let peakInFlight = 0;
  let requests = 0;
  const waiting: Array<() => void> = [];

  const acquire = async () => {
    if (inFlight < maxInFlight) {
      inFlight++;
      return;
    }
    // Woken by `release`, which hands its place straight over, so `inFlight` never goes past the limit.
    await new Promise<void>((resolve) => waiting.push(resolve));
  };
  const release = () => {
    const wake = waiting.shift();
    if (wake) wake();
    else inFlight--;
  };

  return {
    async request(method, route, requestOptions) {
      // Reserve the slot first, so requests start in the order they were asked for, `gapMs` apart.
      const at = Math.max(now(), nextSlot);
      nextSlot = at + gapMs;
      const wait = at - now();
      if (wait > 0) await sleep(wait);
      await acquire();
      requests++;
      peakInFlight = Math.max(peakInFlight, inFlight);
      try {
        return await client.request(method, route, requestOptions);
      } finally {
        release();
      }
    },
    stats: () => ({ perSecond, requests, peakInFlight }),
  };
}
