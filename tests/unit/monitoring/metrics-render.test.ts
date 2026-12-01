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
