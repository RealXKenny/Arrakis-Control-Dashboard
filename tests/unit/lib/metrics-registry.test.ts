import { describe, expect, it } from 'vitest';
import {
  bucketQuantile,
  incrementCounter,
  metricsSnapshot,
  observeSeconds,
  routeTemplate,
  timed,
} from '../../../src/lib/metrics/registry';

describe('operator metrics registry (#23)', () => {
  it('keeps identifiers out of route labels', () => {
    expect(routeTemplate('/api/v2/guilds/123456789012345678/operations')).toBe('/api/v2/guilds/:id/operations');
    expect(routeTemplate('/api/v2/bases/2f1c1d2e-9a7b-4c1d-8e9f-0a1b2c3d4e5f')).toBe('/api/v2/bases/:id');
    expect(routeTemplate('/api/v2/players/name%20with%20space')).toBe('/api/v2/players/:id');
    expect(routeTemplate('/api/v2/roadmap/votes')).toBe('/api/v2/roadmap/votes');
  });

  it('records cumulative buckets and estimates quantiles', async () => {
    observeSeconds('test_latency_seconds', { route: '/a' }, 0.004);
    observeSeconds('test_latency_seconds', { route: '/a' }, 0.2);
    await expect(
      timed('test_timed_seconds', { job: 'x' }, async () => Promise.reject(new Error('no'))),
    ).rejects.toThrow();
    const row = metricsSnapshot().histograms.find((entry) => entry.name === 'test_latency_seconds')!;
    expect(row.count).toBe(2);
    expect(row.buckets[0]).toBe(1);
    expect(row.buckets.at(-1)).toBe(2);
    expect(bucketQuantile(row.buckets, row.count, 0.5)).toBe(0.005);
    expect(bucketQuantile(row.buckets, row.count, 0.95)).toBe(0.25);
    expect(metricsSnapshot().histograms.find((entry) => entry.name === 'test_timed_seconds')?.labels.outcome).toBe(
      'error',
    );
  });

  it('caps label combinations so a scanner cannot grow memory', () => {
    for (let index = 0; index < 300; index += 1)
      incrementCounter('test_capped_total', { route: `/r${'x'.repeat(index % 20)}${index}` });
    const rows = metricsSnapshot().counters.filter((entry) => entry.name === 'test_capped_total');
    expect(rows.length).toBeLessThanOrEqual(201);
    expect(rows.reduce((sum, row) => sum + row.value, 0)).toBe(300);
  });
});
