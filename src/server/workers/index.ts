import '../../lib/assert-server';
import { sweepTransfers, quarantinedTransferCount } from '../../features/casino/server/service';
import { recoverClaims } from '../../features/seasons/server/claims';
import { ensureDefaultGenerator, resumeBlockedGenerator, runGenerator } from '../../features/seasons/server/generator';
import { listSeasons } from '../../features/seasons/server/store';
import { startWorkers, type WorkerDefinition } from './runner';

/**
 * The only background operations the dashboard performs on its own. None of them accepts input from a player, none is
 * exposed over HTTP, and none can send a game grant or Solaris transfer that was not already authorized by the
 * player's own click and recorded durably before the worker existed.
 */
const WORKERS: ReadonlyArray<WorkerDefinition> = [
  {
    name: 'seasons',
    scope:
      'Creates, publishes and archives generated seasons through the existing compare-and-set path. No game writes.',
    intervalMs: 60_000,
    timeoutMs: 45_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const resumed = await resumeBlockedGenerator();
      await ensureDefaultGenerator();
      const status = await runGenerator();
      return { resumed: resumed ? 1 : 0, enabled: status.enabled ? 1 : 0 };
    },
  },
  {
    name: 'casino-recovery',
    scope:
      'Finishes confirmed wallet steps and parks interrupted transfers. Never resends an unconfirmed Console adjustment.',
    intervalMs: 60_000,
    timeoutMs: 45_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const summary = await sweepTransfers();
      return { ...summary, quarantined: await quarantinedTransferCount() };
    },
  },
  {
    name: 'reward-recovery',
    scope:
      'Parks interrupted season reward sends as quarantined and reports counts. Reads claim records only; never contacts the game.',
    intervalMs: 60_000,
    timeoutMs: 45_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      let parked = 0,
        quarantined = 0,
        cleared = 0;
      for (const season of await listSeasons(0)) {
        const result = await recoverClaims(season.id);
        parked += result.parked;
        quarantined += result.quarantined;
        cleared += result.cleared;
      }
      return { parked, quarantined, cleared };
    },
  },
  {
    name: 'solaris-weekly',
    scope:
      'Keeps the shared Solaris leaderboard fresh, records it in the running week and closes finished weeks. Reads the Console only; prizes are paid solely when a winner collects one.',
    intervalMs: 60_000,
    // A full crawl reads two routes per character; the coordinated refresh may take a few minutes on a big server.
    timeoutMs: 240_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { tickWeekly } = await import('../../features/solaris/server/weekly');
      return tickWeekly();
    },
  },
  {
    name: 'health-observations',
    scope: 'Records bounded, sanitized Console health observations in Redis. Never changes game or Console state.',
    intervalMs: 60_000,
    timeoutMs: 15_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { observeServerHealth } = await import('../../features/monitoring/server/health');
      return observeServerHealth();
    },
  },
  {
    name: 'redis-backup',
    scope:
      'Writes a Redis backup file to REDIS_BACKUP_DIR when one is due and prunes old ones. Reads Redis only; never restores.',
    intervalMs: 15 * 60_000,
    timeoutMs: 10 * 60_000,
    retryBudget: 3,
    cooldownMs: 60 * 60_000,
    async run() {
      const { runScheduledBackup } = await import('../../features/monitoring/server/redis-backups');
      return runScheduledBackup();
    },
  },
  {
    name: 'web-push',
    scope:
      'Pushes new inbox alerts to members who turned on device notifications, honouring their preferences. Reads inboxes only; never changes game state.',
    intervalMs: 5 * 60_000,
    timeoutMs: 4 * 60_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { runPushPass } = await import('../../features/inbox/server/push');
      return runPushPass();
    },
  },
];
export function startBackgroundWorkers() {
  startWorkers(WORKERS);
}

/** Names only, for the administrator health overview. */
export function backgroundWorkerNames(): string[] {
  return WORKERS.map((worker) => worker.name);
}
