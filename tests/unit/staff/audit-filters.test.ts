import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  auditCsv,
  auditFiltersToQuery,
  auditWindow,
  csvCell,
  matchesAuditFilters,
  parseAuditFilters,
} from '../../../src/features/staff/audit-filters';

const access = { session: { user: { id: '100000000000000001' } }, sessionId: 's', level: 'admin' as string };
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ AUDIT_LOG_REDIS: true, LOG_LEVEL: 'INFO' }) }));
vi.mock('../../../src/features/staff/server/access', () => ({
  requireStaffApi: vi.fn(async (tier: string) => {
    const order = ['member', 'moderator', 'admin', 'owner'];
    if (order.indexOf(access.level) < order.indexOf(tier)) {
      const { AppError } = await import('../../../src/lib/errors');
      throw new AppError('denied', 403, 'FORBIDDEN', true);
    }
    return access;
  }),
  isConfiguredOwner: () => false,
  levelFrom: () => 'member',
}));
vi.mock('../../../src/lib/security/audit', () => ({
  recordAudit: vi.fn(async () => undefined),
  readAudit: vi.fn(async () => []),
  readAuditBetween: vi.fn(async () => events),
}));

const DAY = 86_400_000;
const events = [
  {
    id: 'e5',
    at: '2027-03-08T10:00:00.000Z',
    event: 'staff.member_timeout',
    outcome: 'success',
    actor: '111111111111111111',
    ip: '10.0.0.1',
    data: { target: '=HYPERLINK("x")' },
  },
  { id: 'e4', at: '2027-03-07T23:59:59.999Z', event: 'auth.login', outcome: 'success', actor: '222222222222222222' },
  {
    id: 'e3',
    at: '2027-03-05T12:00:00.000Z',
    event: 'auth.login_failed',
    outcome: 'failure',
    actor: '222222222222222222',
  },
  {
    id: 'e2',
    at: '2027-03-01T05:00:00.000Z',
    event: 'moderation.case_closed',
    outcome: 'success',
    actor: '111111111111111111',
  },
  { id: 'e1', at: '2027-03-01T04:59:59.999Z', event: 'auth.login', outcome: 'denied' },
];

const { recordAudit, readAuditBetween } = await import('../../../src/lib/security/audit');
const { getStaffAudit, exportStaffAudit } = await import('../../../src/features/staff/server/http');
const url = (path: string) => new Request(`https://dashboard.example.com${path}`);

beforeEach(() => {
  vi.clearAllMocks();
  access.level = 'admin';
});

describe('audit filters (#151)', () => {
  it('parses combined filters, ignores blanks and round-trips them through the page address', () => {
    const filters = parseAuditFilters(
      new URLSearchParams(
        'q=Auth.Login&actor=222222222222222222&outcome=success&from=2027-03-01&to=2027-03-07&x=1&limit=',
      ),
    );
    expect(filters).toEqual({
      q: 'auth.login',
      actor: '222222222222222222',
      outcome: 'success',
      from: '2027-03-01',
      to: '2027-03-07',
    });
    expect(auditFiltersToQuery(filters!)).toBe(
      '?q=auth.login&actor=222222222222222222&outcome=success&from=2027-03-01&to=2027-03-07',
    );
    expect(parseAuditFilters(new URLSearchParams(auditFiltersToQuery(filters!)))).toEqual(filters);
    expect(auditFiltersToQuery({})).toBe('');
    expect(parseAuditFilters({ from: ['2027-03-01', 'ignored'] })).toEqual({ from: '2027-03-01' });
  });

  it('refuses impossible dates, reversed ranges and malformed values', () => {
    expect(parseAuditFilters(new URLSearchParams('from=2027-02-31'))).toBeNull();
    expect(parseAuditFilters(new URLSearchParams('from=2027-03-08&to=2027-03-01'))).toBeNull();
    expect(parseAuditFilters(new URLSearchParams('actor=abc'))).toBeNull();
    expect(parseAuditFilters(new URLSearchParams('outcome=maybe'))).toBeNull();
    expect(parseAuditFilters(new URLSearchParams('limit=501'))).toBeNull();
  });

  it('includes whole New York days at both ends of the date range', () => {
    const filters = { from: '2027-03-01', to: '2027-03-07' };
    const { min, max } = auditWindow(filters);
    expect(min).toBe(Date.parse('2027-03-01T05:00:00Z'));
    expect(max).toBeLessThan(Date.parse('2027-03-01T05:00:00Z') + 7 * DAY);
    expect(max).toBeGreaterThanOrEqual(Date.parse('2027-03-08T04:59:59.999Z'));
    expect(events.filter((event) => matchesAuditFilters(event, filters)).map((event) => event.id)).toEqual([
      'e4',
      'e3',
      'e2',
    ]);
    expect(auditWindow({})).toEqual({ min: 0, max: Number.MAX_SAFE_INTEGER });
  });

  it('quotes CSV cells and defuses spreadsheet formulas', () => {
    expect(csvCell('plain')).toBe('"plain"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('=1+1')).toBe(`"'=1+1"`);
    expect(csvCell('-2')).toBe(`"'-2"`);
    expect(csvCell('@SUM(A1)')).toBe(`"'@SUM(A1)"`);
    const csv = auditCsv([events[0]!]);
    expect(csv.startsWith('﻿"id","at_utc","event","outcome","actor","details"\r\n')).toBe(true);
    expect(csv).toContain('"target==HYPERLINK(""x"")"');
    expect(csv).not.toContain('10.0.0.1');
  });
});

describe('audit API filters and CSV export (#151)', () => {
  it('reads the date window from Redis and combines the other filters', async () => {
    const response = await getStaffAudit(url('/api/v2/staff/audit?q=auth.login&from=2027-03-01&to=2027-03-07'));
    const body = (await response.json()) as { events: { id: string }[] };
    expect(body.events.map((event) => event.id)).toEqual(['e4', 'e3']);
    expect(readAuditBetween).toHaveBeenCalledWith(Date.parse('2027-03-01T05:00:00Z'), expect.any(Number), 5000);
  });

  it('answers 400 for invalid filters', async () => {
    await expect(getStaffAudit(url('/api/v2/staff/audit?from=2027-13-01'))).rejects.toMatchObject({
      statusCode: 400,
      code: 'INVALID_AUDIT_QUERY',
    });
  });

  it('exports exactly the filtered list as CSV for administrators and audits the export', async () => {
    const query = 'actor=222222222222222222&outcome=failure';
    const list = (await (await getStaffAudit(url(`/api/v2/staff/audit?${query}`))).json()) as {
      events: { id: string }[];
    };
    const response = await exportStaffAudit(url(`/api/v2/staff/audit-export?${query}&format=csv`));
    expect(response.headers.get('content-type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('cache-control')).toBe('no-store');
    const rows = (await response.text()).trim().split('\r\n').slice(1);
    expect(rows.map((row) => JSON.parse(`[${row}]`)[0])).toEqual(list.events.map((event) => event.id));
    expect(recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'staff.audit_export',
        data: expect.objectContaining({ format: 'csv', count: 1, filtered: true }),
      }),
    );
  });

  it('keeps the JSON export for owners only', async () => {
    await expect(exportStaffAudit(url('/api/v2/staff/audit-export'))).rejects.toMatchObject({ statusCode: 403 });
    access.level = 'owner';
    const body = (await (await exportStaffAudit(url('/api/v2/staff/audit-export'))).json()) as { events: unknown[] };
    expect(body.events).toHaveLength(5);
  });

  it('refuses the CSV export to moderators', async () => {
    access.level = 'moderator';
    await expect(exportStaffAudit(url('/api/v2/staff/audit-export?format=csv'))).rejects.toMatchObject({
      statusCode: 403,
    });
  });
});
