import '../../../lib/assert-server';
import { createHash, timingSafeEqual } from 'node:crypto';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { getServerEnv } from '../../../config/env';
import { sharedCacheMetrics } from '../../../lib/cache/shared-cache';

/**
 * Operator metrics (#23) in the Prometheus text format. Off unless `METRICS_TOKEN` is set, and then only for a request
 * carrying `Authorization: Bearer <token>`. Labels are fixed names (cache families), never member data.
 */
// Derived from the function so it survives @types/node renaming the histogram type (IntervalHistogram -> ELDHistogram).
type EventLoopHistogram = ReturnType<typeof monitorEventLoopDelay>;
const globals = globalThis as typeof globalThis & { arrakisEventLoopDelay?: EventLoopHistogram };
function eventLoop(): EventLoopHistogram {
  if (!globals.arrakisEventLoopDelay) {
    globals.arrakisEventLoopDelay = monitorEventLoopDelay({ resolution: 20 });
    globals.arrakisEventLoopDelay.enable();
  }
  return globals.arrakisEventLoopDelay;
}

function authorized(request: Request, token: string): boolean {
  const header = request.headers.get('authorization') ?? '';
  const supplied = header.startsWith('Bearer ') ? header.slice(7) : '';
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return supplied.length > 0 && timingSafeEqual(digest(supplied), digest(token));
}

const label = (value: string) => value.replace(/[^\w.:-]/g, '_').slice(0, 64);

export function renderMetrics(version: string): string {
  const lines: string[] = [];
  const metric = (name: string, type: 'gauge' | 'counter', help: string, rows: Array<[string, number]>) => {
    lines.push(`# HELP ${name} ${help}`, `# TYPE ${name} ${type}`);
    for (const [labels, value] of rows) lines.push(`${name}${labels} ${Number.isFinite(value) ? value : 0}`);
  };
  const memory = process.memoryUsage();
  const loop = eventLoop();
  metric('arrakis_info', 'gauge', 'Running dashboard version.', [[`{version="${label(version)}"}`, 1]]);
  metric('arrakis_process_uptime_seconds', 'gauge', 'Seconds since the process started.', [['', process.uptime()]]);
  metric('arrakis_process_resident_memory_bytes', 'gauge', 'Resident set size.', [['', memory.rss]]);
  metric('arrakis_process_heap_used_bytes', 'gauge', 'V8 heap in use.', [['', memory.heapUsed]]);
  metric('arrakis_event_loop_delay_seconds', 'gauge', 'Event loop delay since start (p50, p99, max).', [
    ['{quantile="0.5"}', loop.percentile(50) / 1e9],
    ['{quantile="0.99"}', loop.percentile(99) / 1e9],
    ['{quantile="1"}', loop.max / 1e9],
  ]);
  const cache = Object.entries(sharedCacheMetrics());
  const counter = (name: string, help: string, pick: (m: (typeof cache)[number][1]) => number) =>
    metric(
      name,
      'counter',
      help,
      cache.map(([family, m]) => [`{family="${label(family)}"}`, pick(m)]),
    );
  counter('arrakis_shared_cache_hits_total', 'Fresh shared-cache hits.', (m) => m.hits);
  counter(
    'arrakis_shared_cache_stale_hits_total',
    'Stale shared-cache hits served while refreshing.',
    (m) => m.staleHits,
  );
  counter('arrakis_shared_cache_misses_total', 'Shared-cache misses.', (m) => m.misses);
  counter('arrakis_shared_cache_refreshes_total', 'Upstream refreshes.', (m) => m.refreshes);
  counter('arrakis_shared_cache_refresh_failures_total', 'Failed upstream refreshes.', (m) => m.refreshFailures);
  return `${lines.join('\n')}\n`;
}

export async function metricsApi(request: Request): Promise<Response> {
  const token = getServerEnv().METRICS_TOKEN;
  const headers = { 'Cache-Control': 'no-store' };
  if (!token) return new Response('Not found', { status: 404, headers });
  if (!authorized(request, token))
    return new Response('Unauthorized', { status: 401, headers: { ...headers, 'WWW-Authenticate': 'Bearer' } });
  const { version } = await import('../../../../package.json');
  return new Response(renderMetrics(version), {
    headers: { ...headers, 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' },
  });
}
