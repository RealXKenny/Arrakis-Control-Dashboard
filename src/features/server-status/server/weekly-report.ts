import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { metricsSnapshot } from '../../../lib/metrics/registry';
import { reportDay, weeklyReportText } from '../weekly-report';
import { tellOwners } from './error-rate';
import { checkRedisMemory } from './redis-memory';

const KEY = 'arrakis:{workers}:weekly-report:';

/** Sends the report once on Monday. Reads only the dashboard's own health records. */
export async function sendWeeklyReport(
  workers: ReadonlyArray<{ name: string; lastOk: boolean | null }>,
  now = Date.now(),
): Promise<boolean> {
  const day = reportDay(now);
  if (!day) return false;
  const first = await getRedisClient()!.command(['SET', KEY + day, '1', 'EX', 8 * 86400, 'NX']);
  if (first !== 'OK') return false;
  let requests = 0;
  let failed = 0;
  for (const counter of metricsSnapshot().counters) {
    if (counter.name !== 'arrakis_http_requests_total') continue;
    requests += counter.value;
    if (counter.labels.status === '5xx') failed += counter.value;
  }
  const memory = await checkRedisMemory(now).catch(() => null);
  const cpu = process.cpuUsage();
  await tellOwners(
    weeklyReportText({
      uptimeHours: process.uptime() / 3600,
      memoryMb: process.memoryUsage().rss / 1_048_576,
      cpuHours: (cpu.user + cpu.system) / 3_600_000_000,
      requests,
      failed,
      redisPercent: memory?.reading.percent ?? null,
      workers: workers.length,
      failingWorkers: workers.filter((worker) => worker.lastOk === false).map((worker) => worker.name),
    }),
  );
  return true;
}
