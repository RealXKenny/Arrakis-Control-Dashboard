import '../../../lib/assert-server';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { sharedCacheMetrics } from '../../../lib/cache/shared-cache';
import { bucketQuantile, metricsSnapshot, type HistogramSnapshot } from '../../../lib/metrics/registry';

/**
 * The administrator health overview (#23): the same numbers as `/api/metrics`, summarised for people without Grafana.
 * Counts are since this process started. Nothing here names a member.
 */
export type LatencyRow = {
  key: string;
  count: number;
  errors: number;
  p50: number | null;
  p95: number | null;
  mean: number | null;
};

// Derived from the function so it survives @types/node renaming the histogram type.
type IntervalHistogram = ReturnType<typeof monitorEventLoopDelay>;
const globals = globalThis as typeof globalThis & { arrakisEventLoopDelay?: IntervalHistogram };
function loop(): IntervalHistogram {
  if (!globals.arrakisEventLoopDelay) {
    globals.arrakisEventLoopDelay = monitorEventLoopDelay({ resolution: 20 });
    globals.arrakisEventLoopDelay.enable();
  }
  return globals.arrakisEventLoopDelay;
}

/** Merges histogram series that share `keyOf` (outcome labels fold into an error count). */
export function summarise(
  rows: HistogramSnapshot[],
  keyOf: (labels: Readonly<Record<string, string>>) => string,
  isError: (labels: Readonly<Record<string, string>>) => boolean = (labels) => labels.outcome === 'error',
  limit = 25,
): LatencyRow[] {
  const merged = new Map<string, { buckets: number[]; sum: number; count: number; errors: number }>();
  for (const row of rows) {
    const key = keyOf(row.labels);
    const entry = merged.get(key) ?? { buckets: row.buckets.map(() => 0), sum: 0, count: 0, errors: 0 };
    row.buckets.forEach((value, index) => (entry.buckets[index] += value));
    entry.sum += row.sum;
    entry.count += row.count;
    if (isError(row.labels)) entry.errors += row.count;
    merged.set(key, entry);
  }
  return [...merged]
    .map(([key, value]) => ({
      key,
      count: value.count,
      errors: value.errors,
      p50: bucketQuantile(value.buckets, value.count, 0.5),
      p95: bucketQuantile(value.buckets, value.count, 0.95),
      mean: value.count ? value.sum / value.count : null,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export async function adminHealthOverview() {
  const snapshot = metricsSnapshot();
  const histograms = (name: string) => snapshot.histograms.filter((row) => row.name === name);
  const httpErrors = new Map<string, number>();
  for (const counter of snapshot.counters.filter((row) => row.name === 'arrakis_http_requests_total'))
    if (counter.labels.status === '5xx') {
      const key = `${counter.labels.method} ${counter.labels.route}`;
      httpErrors.set(key, (httpErrors.get(key) ?? 0) + counter.value);
    }
  const http = summarise(
    histograms('arrakis_http_request_duration_seconds'),
    (labels) => `${labels.method} ${labels.route}`,
    () => false,
  ).map((row) => ({ ...row, errors: httpErrors.get(row.key) ?? 0 }));

  const upstreamFailures = new Map<string, number>();
  for (const counter of snapshot.counters.filter((row) => row.name === 'arrakis_upstream_requests_total'))
    if (counter.labels.outcome !== 'ok') {
      const key = `${counter.labels.provider} ${counter.labels.method} ${counter.labels.route}`;
      upstreamFailures.set(key, (upstreamFailures.get(key) ?? 0) + counter.value);
    }
  const upstream = summarise(
    histograms('arrakis_upstream_request_duration_seconds'),
    (labels) => `${labels.provider} ${labels.method} ${labels.route}`,
    () => false,
  ).map((row) => ({ ...row, errors: upstreamFailures.get(row.key) ?? 0 }));

  const redis = summarise(histograms('arrakis_redis_command_duration_seconds'), (labels) => labels.command);
  const jobs = summarise(histograms('arrakis_job_duration_seconds'), (labels) => labels.job);

  const { backgroundWorkerNames } = await import('../../../server/workers');
  const { readWorkerHealth } = await import('../../../server/workers/runner');
  const workers = await Promise.all(
    backgroundWorkerNames().map(async (name) => ({ name, health: await readWorkerHealth(name).catch(() => null) })),
  );

  const caches = Object.entries(sharedCacheMetrics()).map(([family, value]) => ({
    family,
    hits: value.hits,
    staleHits: value.staleHits,
    misses: value.misses,
    refreshFailures: value.refreshFailures,
    hitRatio: value.hitRatio,
  }));

  const memory = process.memoryUsage();
  const eventLoop = loop();
  const { version } = await import('../../../../package.json');
  return {
    checkedAt: Date.now(),
    version,
    uptimeSeconds: process.uptime(),
    memory: { rss: memory.rss, heapUsed: memory.heapUsed },
    eventLoop: { p50: eventLoop.percentile(50) / 1e9, p99: eventLoop.percentile(99) / 1e9 },
    totals: {
      requests: http.reduce((sum, row) => sum + row.count, 0),
      serverErrors: [...httpErrors.values()].reduce((sum, value) => sum + value, 0),
    },
    http,
    upstream,
    redis,
    jobs,
    workers,
    caches,
  };
}
