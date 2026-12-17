import '../lib/assert-server';

/**
 * Cache warm-up after start (#176).
 *
 * After an update the dashboard process starts with empty in-process caches, and shared readings in Redis may have
 * gone stale while it was down. The first member to open the Portal, a leaderboard or the status page would then wait
 * for the Console. This fills the most used shared readings once, in the background, right after start.
 *
 * Contract:
 * - It never blocks serving. `startCacheWarmup` schedules the run and returns at once; `register()` does not await it.
 * - It finishes within two minutes of start: one overall deadline (`WARMUP_DEADLINE_MS`) plus a per-reading timeout.
 *   A reading still running at the deadline is reported as `timed-out` and left to finish on its own (the shared
 *   cache keeps whatever it stores); nothing is retried.
 * - It only reads. Every task goes through the same cached readers pages use (`readShared` single-flight and its Redis
 *   refresh lock), so several dashboard instances warming at once still cost one Console read per reading, and a
 *   reading that is already fresh costs no Console call at all.
 * - It respects the Console circuit breaker: when the breaker is open, Console readings are skipped instead of adding
 *   load to a Console that is already failing.
 * - Readings that a background worker already keeps fresh (the Solaris board, the status board, guild boards) are not
 *   repeated here.
 * - `CACHE_WARMUP=off` turns it off (the browser test fixture does, so tests see only their own Console requests).
 */

/** The whole warm-up stops waiting after this long; 110 s leaves margin inside the two-minute promise. */
export const WARMUP_DEADLINE_MS = 110_000;
/** One reading may take at most this long before the warm-up moves on. */
export const WARMUP_TASK_TIMEOUT_MS = 45_000;
/** Readings warmed at the same time, so a cold start never bursts every Console route at once. */
export const WARMUP_CONCURRENCY = 3;

export type WarmupTask = {
  /** Short, stable name for the log line. */
  name: string;
  /** Reads the Dune Console (skipped while its circuit breaker is open). */
  console: boolean;
  run: () => Promise<unknown>;
};

export type WarmupOutcome = 'warmed' | 'failed' | 'timed-out' | 'skipped';
export type WarmupResult = { name: string; outcome: WarmupOutcome; ms: number };
export type WarmupSummary = {
  results: WarmupResult[];
  /** Time from the start of the run until it stopped waiting. */
  ms: number;
  counts: Record<WarmupOutcome, number>;
};

type RunOptions = {
  deadlineMs?: number;
  taskTimeoutMs?: number;
  concurrency?: number;
  /** Whether the Console breaker is open right now; checked before each Console task starts. */
  consoleOpen?: () => boolean;
  now?: () => number;
};

const SETTLED = Symbol('settled');

/**
 * Runs the tasks with bounded concurrency, a per-task timeout and one overall deadline. Never throws: every task ends
 * as warmed, failed, timed-out or skipped. Tasks that have not started when the deadline passes are skipped.
 */
export async function runWarmup(tasks: readonly WarmupTask[], options: RunOptions = {}): Promise<WarmupSummary> {
  const now = options.now ?? Date.now;
  const deadlineMs = options.deadlineMs ?? WARMUP_DEADLINE_MS;
  const taskTimeoutMs = options.taskTimeoutMs ?? WARMUP_TASK_TIMEOUT_MS;
  const concurrency = Math.max(1, options.concurrency ?? WARMUP_CONCURRENCY);
  const started = now();
  const results: WarmupResult[] = tasks.map((task) => ({ name: task.name, outcome: 'skipped', ms: 0 }));
  let next = 0;

  let deadlineTimer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<typeof SETTLED>((resolve) => {
    deadlineTimer = setTimeout(() => resolve(SETTLED), deadlineMs);
    deadlineTimer.unref?.();
  });
  let pastDeadline = false;
  void deadline.then(() => (pastDeadline = true));

  async function runOne(index: number) {
    const task = tasks[index];
    if (task.console && options.consoleOpen?.()) return; // stays 'skipped'
    const begun = now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<'timed-out'>((resolve) => {
      timer = setTimeout(() => resolve('timed-out'), taskTimeoutMs);
      timer.unref?.();
    });
    // Each task runs at most once; a timed-out task keeps running in the background but is not awaited or retried.
    const work = Promise.resolve()
      .then(task.run)
      .then(
        () => 'warmed' as const,
        () => 'failed' as const,
      );
    const outcome = await Promise.race([work, timeout, deadline.then(() => 'timed-out' as const)]);
    clearTimeout(timer);
    results[index] = { name: task.name, outcome, ms: now() - begun };
  }

  async function lane() {
    while (!pastDeadline && next < tasks.length) await runOne(next++);
  }

  await Promise.race([Promise.all(Array.from({ length: Math.min(concurrency, tasks.length) }, lane)), deadline]);
  clearTimeout(deadlineTimer);
  const counts: Record<WarmupOutcome, number> = { warmed: 0, failed: 0, 'timed-out': 0, skipped: 0 };
  for (const result of results) counts[result.outcome]++;
  return { results, ms: now() - started, counts };
}

/**
 * The readings members open most, roughly in order of traffic. Imports are lazy so this module stays cheap to load
 * and a broken optional feature cannot stop the others.
 */
export function defaultWarmupTasks(): WarmupTask[] {
  return [
    // The Portal (the home page) and the live map share these world readings; they live in this process's memory, so
    // they are always cold after an update.
    {
      name: 'world:HaggaBasin',
      console: true,
      run: async () => (await import('../features/portal/server/world')).readWorld('HaggaBasin'),
    },
    {
      name: 'world:DeepDesert',
      console: true,
      run: async () => (await import('../features/portal/server/world')).readWorld('DeepDesert'),
    },
    // Service status: player counts, server settings and the restart history.
    {
      name: 'status:telemetry',
      console: true,
      run: async () => (await import('../features/server-status/server/status')).readServerTelemetry(),
    },
    {
      name: 'status:server-config',
      console: true,
      run: async () => (await import('../features/server-config/server/load-server-config')).loadServerConfig(),
    },
    {
      name: 'status:restart-history',
      console: true,
      run: async () => (await import('../features/monitoring/server/restart-history')).readRestartHistory(),
    },
    // Leaderboards that no worker refreshes on its own.
    {
      name: 'leaderboard:pvp',
      console: true,
      run: async () => (await import('../features/pvp/server/leaderboard')).readPvpBoard(),
    },
    {
      name: 'leaderboard:dungeons',
      console: true,
      run: async () => (await import('../features/dungeons/server/leaderboard')).readDungeonBoard(),
    },
    {
      name: 'leaderboard:holdings',
      console: true,
      run: async () => (await import('../features/holdings/server/leaderboard')).readHoldingsBoard(),
    },
    {
      name: 'leaderboard:factions',
      console: true,
      run: async () => (await import('../features/factions/server/split')).readFactionSplit(),
    },
    // GitHub-backed pages: the public roadmap and the bot release notes on the changelog.
    {
      name: 'roadmap',
      console: false,
      run: async () => (await import('../features/roadmap/server/roadmap')).readRoadmap(),
    },
    {
      name: 'changelog:bot-notes',
      console: false,
      run: async () => (await import('../features/changelog/server/live-bot-notes')).readLiveBotNotes(),
    },
  ];
}

type WarmupLogger = {
  info(message: string, details?: unknown): void;
  warn(message: string, details?: unknown): void;
  debug(message: string, details?: unknown): void;
};

/**
 * Starts the warm-up in the background and returns at once (never awaited by startup). The returned promise is for
 * tests; it resolves with the summary and never rejects.
 */
export function startCacheWarmup(
  logger: WarmupLogger,
  tasks: readonly WarmupTask[] = defaultWarmupTasks(),
  options: RunOptions = {},
): Promise<WarmupSummary> {
  return new Promise<WarmupSummary>((resolve) => {
    // A macrotask later, so startup finishes and the server starts listening before any warm-up work begins.
    const timer = setTimeout(async () => {
      const consoleOpen =
        options.consoleOpen ??
        (await import('./integrations/dunedocker/provider-health')
          .then(
            ({ providerHealth }) =>
              () =>
                providerHealth('console').breakerOpen,
          )
          .catch(() => () => false));
      const summary = await runWarmup(tasks, { ...options, consoleOpen });
      for (const result of summary.results) logger.debug('Cache warm-up reading', result);
      const unfinished = summary.counts.failed + summary.counts['timed-out'];
      (unfinished ? logger.warn : logger.info).call(logger, 'Cache warm-up finished', {
        ...summary.counts,
        ms: summary.ms,
        ...(unfinished
          ? {
              unfinished: summary.results
                .filter((result) => result.outcome === 'failed' || result.outcome === 'timed-out')
                .map((result) => result.name)
                .join(', '),
            }
          : {}),
      });
      resolve(summary);
    }, 0);
    timer.unref?.();
  });
}
