import { expect, it, vi } from 'vitest';

vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'INFO' }) }));
import { observeSeconds, incrementCounter } from '../../../src/lib/metrics/registry';
import { renderMetrics } from '../../../src/features/monitoring/server/metrics';

it('renders per-route counters and histograms in the Prometheus format (#23)', () => {
  incrementCounter('arrakis_http_requests_total', { route: '/api/v2/inbox', method: 'GET', status: '2xx' });
  observeSeconds('arrakis_http_request_duration_seconds', { route: '/api/v2/inbox', method: 'GET' }, 0.03);
  const text = renderMetrics('2.0.9');
  expect(text).toContain('# TYPE arrakis_http_request_duration_seconds histogram');
  expect(text).toContain('arrakis_http_requests_total{route="/api/v2/inbox",method="GET",status="2xx"} 1');
  expect(text).toContain(
    'arrakis_http_request_duration_seconds_bucket{route="/api/v2/inbox",method="GET",le="0.05"} 1',
  );
  expect(text).toContain(
    'arrakis_http_request_duration_seconds_bucket{route="/api/v2/inbox",method="GET",le="0.025"} 0',
  );
  expect(text).toContain('arrakis_http_request_duration_seconds_count{route="/api/v2/inbox",method="GET"} 1');
});

it('adds the bot metrics from its last check-in, and marks a silent bot as down (#95)', () => {
  const now = Date.parse('2027-03-08T12:00:00Z');
  const bot = {
    version: '2.1.1',
    intervalSeconds: 60,
    startedAt: '2027-03-08T10:00:00.000Z',
    gateway: { ready: true, pingMs: 42 },
    database: { configured: true, healthy: true },
    chatBridge: { configured: false, connected: false },
    music: { configured: false, connected: false },
    eventLoopP99Ms: 12,
    memoryMb: 300,
    commands: { total: 1284, errors: 3 },
    receivedAt: now - 30_000,
  };
  const text = renderMetrics('2.1.1', bot, now);
  expect(text).toContain('arrakis_bot_up 1');
  expect(text).toContain('arrakis_bot_heartbeat_age_seconds 30');
  expect(text).toContain('arrakis_bot_gateway_ping_seconds 0.042');
  expect(text).toContain(`arrakis_bot_resident_memory_bytes ${300 * 1024 * 1024}`);
  expect(text).toContain('# TYPE arrakis_bot_commands_total counter');
  expect(text).toContain('arrakis_bot_commands_total 1284');
  expect(text).toContain('arrakis_bot_command_errors_total 3');
  expect(text).toContain('arrakis_bot_info{version="2.1.1"} 1');

  const silent = renderMetrics('2.1.1', { ...bot, commands: undefined, receivedAt: now - 10 * 60_000 }, now);
  expect(silent).toContain('arrakis_bot_up 0');
  expect(silent).not.toContain('arrakis_bot_commands_total');
  expect(renderMetrics('2.1.1', null, now)).not.toContain('arrakis_bot_');
});
