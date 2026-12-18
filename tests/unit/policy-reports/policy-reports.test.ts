import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PolicyReportsCard } from '../../../src/features/policy-reports/components/policy-reports-card';
import {
  OVERFLOW_GROUP,
  normalizeBlocked,
  normalizePage,
  parsePolicyReports,
  summarizePolicyReports,
} from '../../../src/features/policy-reports/model';

const mocks = vi.hoisted(() => ({ record: vi.fn(), limit: vi.fn() }));
vi.mock('../../../src/features/policy-reports/server/store', () => ({ recordPolicyReports: mocks.record }));
vi.mock('../../../src/lib/security/rate-limit', () => ({
  checkRateLimit: mocks.limit,
  getClientAddress: () => '203.0.113.9',
}));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dash.example' }),
}));

/* #213: browser policy reports: parsing untrusted reports, grouping, the endpoint and the Health page card. */
const ORIGIN = 'https://dash.example';
const legacy = (patch: Record<string, unknown> = {}) => ({
  'csp-report': {
    'document-uri': `${ORIGIN}/guilds/1234567890/bank?token=secret#x`,
    'violated-directive': "script-src-elem 'self' 'nonce-abc'",
    'effective-directive': 'script-src-elem',
    'blocked-uri': 'https://evil.example/path/script.js?id=99',
    'script-sample': 'alert(document.cookie)',
    ...patch,
  },
});
const modern = (body: Record<string, unknown>, type = 'csp-violation') => ({ type, age: 10, url: ORIGIN, body });

describe('parsePolicyReports', () => {
  it('reads the legacy report-uri format and keeps only directive, blocked origin and page path', () => {
    expect(parsePolicyReports(legacy())).toEqual([
      { directive: 'script-src-elem', blocked: 'https://evil.example', page: '/guilds/:id/bank' },
    ]);
    // Query strings, fragments, script samples and full URLs never come through.
    expect(JSON.stringify(parsePolicyReports(legacy()))).not.toMatch(/secret|cookie|script\.js|99/);
  });

  it('reads Reporting API batches, skips other report types and stops at 20', () => {
    const body = {
      documentURL: `${ORIGIN}/map/DeepDesert`,
      effectiveDirective: 'img-src',
      blockedURL: 'data',
    };
    const reports = parsePolicyReports([
      modern(body),
      modern(body, 'deprecation'),
      modern({ ...body, blockedURL: 'inline', effectiveDirective: 'style-src-attr' }),
    ]);
    expect(reports).toEqual([
      { directive: 'img-src', blocked: 'data', page: '/map/DeepDesert' },
      { directive: 'style-src-attr', blocked: 'inline', page: '/map/DeepDesert' },
    ]);
    expect(parsePolicyReports(Array.from({ length: 50 }, () => modern(body)))).toHaveLength(20);
  });

  it('keeps only reports about the allowed origin when one is given', () => {
    expect(parsePolicyReports(legacy({ 'document-uri': 'https://other.example/' }), ORIGIN)).toEqual([]);
    expect(parsePolicyReports(legacy(), ORIGIN)).toHaveLength(1);
  });

  it('refuses reports without a usable directive, blocked item or page', () => {
    expect(parsePolicyReports(legacy({ 'effective-directive': 'DROP TABLE', 'violated-directive': '' }))).toEqual([]);
    expect(parsePolicyReports(legacy({ 'blocked-uri': '' }))).toEqual([]);
    expect(parsePolicyReports(legacy({ 'document-uri': 'javascript:alert(1)' }))).toEqual([]);
    expect(parsePolicyReports('nonsense')).toEqual([]);
    expect(parsePolicyReports({ other: 1 })).toEqual([]);
  });

  it('names blocked items by origin or keyword', () => {
    expect(normalizeBlocked(`${ORIGIN}/api/x`, ORIGIN)).toBe('self');
    expect(normalizeBlocked('blob:https://dash.example/1', ORIGIN)).toBe('blob');
    expect(normalizeBlocked('chrome-extension', null)).toBe('chrome-extension');
    expect(normalizeBlocked('eval', null)).toBe('eval');
    expect(normalizeBlocked('ftp://files.example/a', null)).toBe('other');
    expect(normalizeBlocked('not a url', null)).toBe('other');
    expect(normalizePage(`${ORIGIN}/a b/0f8fad5b-d9cb-469f-a165-70867728950e`).page).toBe('/a_b/:id');
  });
});

describe('summarizePolicyReports', () => {
  it('adds groups up across days, counts overflow apart and sorts by count', () => {
    const a = 'script-src-elem|https://evil.example|/';
    const b = 'img-src|data|/map';
    const summary = summarizePolicyReports([
      { counts: { [a]: 2, [b]: 5, [OVERFLOW_GROUP]: 3, 'bad key': 4 }, lastSeen: { [a]: 100, [b]: 50 } },
      { counts: { [a]: 4, [b]: 0 }, lastSeen: { [a]: 300 } },
    ]);
    expect(summary.total).toBe(18);
    expect(summary.overflow).toBe(3);
    expect(summary.groupCount).toBe(2);
    expect(summary.groups).toEqual([
      { directive: 'script-src-elem', blocked: 'https://evil.example', page: '/', count: 6, days: 2, lastSeen: 300 },
      { directive: 'img-src', blocked: 'data', page: '/map', count: 5, days: 1, lastSeen: 50 },
    ]);
  });
});

describe('PolicyReportsCard', () => {
  it('shows the groups, the empty state and a read failure', () => {
    const summary = summarizePolicyReports([
      { counts: { 'img-src|data|/map': 5 }, lastSeen: { 'img-src|data|/map': Date.parse('2027-06-01T00:00:00Z') } },
    ]);
    const html = renderToStaticMarkup(createElement(PolicyReportsCard, { summary }));
    expect(html).toContain('Browser policy reports');
    expect(html).toContain('img-src');
    expect(html).toContain('/map');
    expect(renderToStaticMarkup(createElement(PolicyReportsCard, { summary: summarizePolicyReports([]) }))).toContain(
      'No reports in the last 30 days.',
    );
    expect(renderToStaticMarkup(createElement(PolicyReportsCard, { summary: null }))).toContain('could not be read');
  });
});

describe('receivePolicyReport', () => {
  beforeEach(() => {
    mocks.record.mockReset().mockResolvedValue(undefined);
    mocks.limit.mockReset().mockResolvedValue({ allowed: true });
  });
  const post = (body: string, type = 'application/csp-report') =>
    new Request(`${ORIGIN}/api/v2/security/csp-report`, {
      method: 'POST',
      headers: { 'content-type': type },
      body,
    });
  const load = () => import('../../../src/app/api/v2/security/csp-report/route');

  it('records the dashboard’s own reports and answers 204', async () => {
    const { POST } = await load();
    const response = await POST(post(JSON.stringify(legacy())));
    expect(response.status).toBe(204);
    expect(mocks.record).toHaveBeenCalledWith(
      [{ directive: 'script-src-elem', blocked: 'https://evil.example', page: '/guilds/:id/bank' }],
      expect.any(Number),
    );
  });

  it('drops reports about other sites but still answers 204', async () => {
    const { POST } = await load();
    const response = await POST(post(JSON.stringify(legacy({ 'document-uri': 'https://other.example/' }))));
    expect(response.status).toBe(204);
    expect(mocks.record).toHaveBeenCalledWith([], expect.any(Number));
  });

  it('refuses the wrong type, oversized and broken bodies, and callers over the limit', async () => {
    const { POST } = await load();
    expect((await POST(post('{}', 'text/plain'))).status).toBe(415);
    expect((await POST(post('x'.repeat(20_000)))).status).toBe(413);
    expect((await POST(post('{not json'))).status).toBe(400);
    mocks.limit.mockResolvedValueOnce({ allowed: false });
    expect((await POST(post(JSON.stringify(legacy())))).status).toBe(429);
    expect(mocks.record).not.toHaveBeenCalled();
  });

  it('still answers 204 when the reports cannot be stored', async () => {
    mocks.record.mockRejectedValueOnce(new Error('redis down'));
    const { POST } = await load();
    expect((await POST(post(JSON.stringify(legacy())))).status).toBe(204);
  });
});
