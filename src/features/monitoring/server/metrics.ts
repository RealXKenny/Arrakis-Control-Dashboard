import '../../../lib/assert-server';
import { createHash, timingSafeEqual } from 'node:crypto';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { getServerEnv } from '../../../config/env';
import { sharedCacheMetrics } from '../../../lib/cache/shared-cache';
import { LATENCY_BUCKETS, metricsSnapshot } from '../../../lib/metrics/registry';
import { readBotHeartbeat, type BotHeartbeat } from '../../server-status/server/bot-heartbeat';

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

/** A bot check-in older than this counts as the bot being down (it checks in once a minute). */
const BOT_FRESH_MS = 3 * 60_000;

/**
 * The bot's metrics (#95), taken from its last check-in, since the bot itself never opens an HTTP listener. Gauges are
 * the last reported values; the two counters are the bot's running totals since it started, which Prometheus'
 * `rate()`/`increase()` already treat as counter resets when the bot restarts. Nothing when the bot never checked in.
 */
function botMetricLines(
  metric: (name: string, type: 'gauge' | 'counter', help: string, rows: Array<[string, number]>) => void,
  bot: BotHeartbeat | null,
  now: number,
): void {
  if (!bot) return;
  const age = Math.max(0, now - bot.receivedAt);
  metric(
    'arrakis_bot_up',
    'gauge',
    'Whether the bot checked in within the last three minutes and is connected to Discord.',
    [['', age <= BOT_FRESH_MS && bot.gateway.ready ? 1 : 0]],
  );
  metric('arrakis_bot_heartbeat_age_seconds', 'gauge', 'Seconds since the bot last checked in.', [['', age / 1000]]);
  metric('arrakis_bot_info', 'gauge', 'Bot version from its last check-in.', [
    [`{version="${label(bot.version)}"}`, 1],
  ]);
  if (bot.gateway.pingMs !== null)
    metric('arrakis_bot_gateway_ping_seconds', 'gauge', 'Discord gateway ping at the last check-in.', [
      ['', bot.gateway.pingMs / 1000],
    ]);
  if (bot.memoryMb !== undefined)
    metric('arrakis_bot_resident_memory_bytes', 'gauge', 'Bot resident set size at the last check-in.', [
      ['', bot.memoryMb * 1024 * 1024],
    ]);
  if (bot.eventLoopP99Ms !== undefined)
    metric('arrakis_bot_event_loop_delay_p99_seconds', 'gauge', 'Bot event loop delay p99 at the last check-in.', [
      ['', bot.eventLoopP99Ms / 1000],
    ]);
  if (bot.commands) {
    metric('arrakis_bot_commands_total', 'counter', 'Slash and context menu commands run since the bot started.', [
      ['', bot.commands.total],
    ]);
    metric('arrakis_bot_command_errors_total', 'counter', 'Command and button errors since the bot started.', [
      ['', bot.commands.errors],
    ]);
  }
}

export function renderMetrics(version: string, bot: BotHeartbeat | null = null, now = Date.now()): string {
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
  botMetricLines(metric, bot, now);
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

  // Per-route HTTP, Console/adapter, Redis and background job metrics (#23).
  const HELP: Record<string, string> = {
    arrakis_http_requests_total: 'HTTP API requests by route template, method and status class.',
    arrakis_http_request_duration_seconds: 'HTTP API latency by route template and method.',
    arrakis_upstream_requests_total: 'Console and Discord adapter calls by route template and outcome.',
    arrakis_upstream_request_duration_seconds: 'Console and Discord adapter latency.',
    arrakis_redis_command_duration_seconds: 'Redis command latency by command name.',
    arrakis_job_runs_total: 'Background job runs by job and outcome.',
    arrakis_job_duration_seconds: 'Background job duration.',
  };
  const render = (labels: Readonly<Record<string, string>>, extra: Record<string, string> = {}) => {
    const all = { ...labels, ...extra };
    const text = Object.entries(all)
      .map(([key, value]) => `${key}="${value.replace(/[\\"\n]/g, '_').slice(0, 96)}"`)
      .join(',');
    return text ? `{${text}}` : '';
  };
  const snapshot = metricsSnapshot();
  for (const name of [...new Set(snapshot.counters.map((row) => row.name))]) {
    lines.push(`# HELP ${name} ${HELP[name] ?? name}`, `# TYPE ${name} counter`);
    for (const row of snapshot.counters.filter((entry) => entry.name === name))
      lines.push(`${name}${render(row.labels)} ${row.value}`);
  }
  for (const name of [...new Set(snapshot.histograms.map((row) => row.name))]) {
    lines.push(`# HELP ${name} ${HELP[name] ?? name}`, `# TYPE ${name} histogram`);
    for (const row of snapshot.histograms.filter((entry) => entry.name === name)) {
      // Registry buckets are already cumulative (each observation counts in every bucket at or above it).
      LATENCY_BUCKETS.forEach((bound, index) =>
        lines.push(`${name}_bucket${render(row.labels, { le: String(bound) })} ${row.buckets[index]}`),
      );
      lines.push(`${name}_bucket${render(row.labels, { le: '+Inf' })} ${row.count}`);
      lines.push(`${name}_sum${render(row.labels)} ${row.sum}`);
      lines.push(`${name}_count${render(row.labels)} ${row.count}`);
    }
  }
  return `${lines.join('\n')}\n`;
}

export async function metricsApi(request: Request): Promise<Response> {
  const token = getServerEnv().METRICS_TOKEN;
  const headers = { 'Cache-Control': 'no-store' };
  if (!token) return new Response('Not found', { status: 404, headers });
  if (!authorized(request, token))
    return new Response('Unauthorized', { status: 401, headers: { ...headers, 'WWW-Authenticate': 'Bearer' } });
  const { version } = await import('../../../../package.json');
  // A Redis hiccup leaves the bot lines out; the dashboard's own metrics are still worth scraping.
  const bot = await readBotHeartbeat().catch(() => null);
  return new Response(renderMetrics(version, bot), {
    headers: { ...headers, 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' },
  });
}
