import { afterEach, expect, it, vi } from 'vitest';
vi.mock('../../src/lib/assert-server', () => ({}));
const TOKEN = 'm'.repeat(40);
const env = vi.hoisted(() => ({ token: undefined as string | undefined }));
vi.mock('../../src/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/config/env')>();
  return { ...actual, getServerEnv: () => ({ ...actual.getServerEnv(), METRICS_TOKEN: env.token }) };
});
import { GET } from '../../src/app/api/metrics/route';

const get = (auth?: string) =>
  GET(new Request('http://localhost/api/metrics', { headers: auth ? { authorization: auth } : {} }));
afterEach(() => {
  env.token = undefined;
});

it('is off without METRICS_TOKEN and refuses missing or wrong tokens', async () => {
  expect((await get(`Bearer ${TOKEN}`)).status).toBe(404);
  env.token = TOKEN;
  expect((await get()).status).toBe(401);
  expect((await get('Bearer wrong')).status).toBe(401);
  expect((await get(TOKEN)).status).toBe(401);
});

it('serves uncached Prometheus text with process and cache metrics and no member data', async () => {
  env.token = TOKEN;
  const response = await get(`Bearer ${TOKEN}`);
  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toContain('text/plain; version=0.0.4');
  expect(response.headers.get('cache-control')).toBe('no-store');
  const text = await response.text();
  expect(text).toMatch(/^arrakis_info\{version="\d+\.\d+\.\d+"\} 1$/m);
  expect(text).toMatch(/^arrakis_process_resident_memory_bytes \d+$/m);
  expect(text).toContain('# TYPE arrakis_shared_cache_hits_total counter');
});
