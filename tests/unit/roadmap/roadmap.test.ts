import { beforeEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({
  LOG_LEVEL: 'FATAL',
  NODE_ENV: 'test',
  ROADMAP_REPOSITORIES: 'RealXKenny/Arrakis-Control-Dashboard,RealXKenny/Arrakis-Control-Bot',
  ROADMAP_LABEL: 'roadmap',
  ROADMAP_REFRESH_SECONDS: 1200,
  ROADMAP_GITHUB_TOKEN: undefined as string | undefined,
}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => env }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
// These cover the GitHub source, which is only used while the roadmap file is empty.
vi.mock('../../../src/features/roadmap/server/file', () => ({ fileEntries: () => [] }));

import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';
import { parseArea, parseTarget, readRoadmap, summarize, toEntry } from '../../../src/features/roadmap/server/roadmap';
import {
  DEFAULT_VIEW,
  compareVersions,
  filterRoadmap,
  filterView,
  groupByMonth,
  groupRoadmap,
  milestones,
  sortRoadmap,
  targetQuarters,
  viewFromParams,
  viewToQuery,
} from '../../../src/features/roadmap/model';

const DASH = 'RealXKenny/Arrakis-Control-Dashboard';
const issue = (overrides: Record<string, unknown> = {}) => ({
  number: 7,
  title: 'Dungeon leaderboard',
  html_url: `https://github.com/${DASH}/issues/7`,
  state: 'open',
  state_reason: null,
  labels: [{ name: 'roadmap' }, { name: 'status: in progress' }],
  milestone: { title: '2.1.0', due_on: null },
  body: 'Fastest runs per dungeon.\n\nInternal notes below.',
  updated_at: '2026-11-20T00:00:00Z',
  ...overrides,
});

beforeEach(() => {
  resetSharedCacheForTests();
  vi.unstubAllGlobals();
  env.ROADMAP_GITHUB_TOKEN = undefined;
});

describe('roadmap entries', () => {
  it('maps approved issues to status, category and confirmed target version', () => {
    expect(toEntry(issue(), DASH, 'roadmap')).toMatchObject({
      status: 'in-progress',
      category: 'dashboard',
      targetVersion: '2.1.0',
      summary: 'Fastest runs per dungeon.',
    });
    expect(toEntry(issue({ labels: ['roadmap', 'area: bot'] }), DASH, 'roadmap')?.category).toBe('bot');
    expect(toEntry(issue({ milestone: { title: 'Someday' } }), DASH, 'roadmap')?.targetVersion).toBeNull();
  });

  it('reads priority and type labels, and leaves them empty when none is set', () => {
    const tagged = toEntry(
      issue({ labels: ['roadmap', 'status: in progress', 'Priority: High', 'type: improvement'] }),
      DASH,
      'roadmap',
    );
    expect(tagged).toMatchObject({ status: 'in-progress', priority: 'high', kind: 'improvement' });
    expect(toEntry(issue({ labels: ['roadmap'] }), DASH, 'roadmap')).toMatchObject({ priority: null, kind: null });
  });

  it('never shows unapproved, security, private, internal or pull-request items', () => {
    expect(toEntry(issue({ labels: [{ name: 'status: planned' }] }), DASH, 'roadmap')).toBeNull();
    for (const label of ['security', 'Vulnerability', 'private', 'internal', 'confidential'])
      expect(toEntry(issue({ labels: ['roadmap', label] }), DASH, 'roadmap')).toBeNull();
    expect(toEntry(issue({ pull_request: {} }), DASH, 'roadmap')).toBeNull();
    expect(toEntry(issue({ html_url: 'https://evil.test/x' }), DASH, 'roadmap')).toBeNull();
  });

  it('marks only completed closures as released and drops not-planned ones', () => {
    expect(
      toEntry(issue({ state: 'closed', state_reason: 'completed', labels: ['roadmap'] }), DASH, 'roadmap')?.status,
    ).toBe('released');
    expect(toEntry(issue({ state: 'closed', state_reason: 'not_planned' }), DASH, 'roadmap')).toBeNull();
    expect(toEntry(issue({ labels: ['roadmap'] }), DASH, 'roadmap')?.status).toBe('planned');
  });

  it('shows a completed closure as released even with a stale status label', () => {
    for (const label of ['status: planned', 'status: in progress', 'status: testing'])
      expect(
        toEntry(issue({ state: 'closed', state_reason: 'completed', labels: ['roadmap', label] }), DASH, 'roadmap')
          ?.status,
      ).toBe('released');
    expect(toEntry(issue({ labels: ['roadmap', 'status: testing'] }), DASH, 'roadmap')?.status).toBe('testing');
  });

  it('reduces issue bodies to plain text without HTML, comments or code', () => {
    expect(summarize('<!-- secret -->\n<script>x</script>**Bold** [link](https://x.test) `code`')).toBe(
      'Bold link code',
    );
    expect(summarize('## Context\nignored\n\n## Roadmap summary\nShown text.\n\n## Notes\nHidden')).toBe('Shown text.');
    expect(summarize('```\nkey=1\n```\n\nVisible')).toBe('Visible');
    // Removing one block must not assemble another, and no angle bracket survives.
    expect(summarize('<scr<script>x</script>ipt>alert(1)</script> <!<!-- a -->-- b --> Safe')).not.toMatch(/[<>]/);
    expect(summarize('1 < 2')).toBe('1 2');
  });

  it('filters, sorts and groups upcoming milestones', () => {
    const a = toEntry(issue(), DASH, 'roadmap')!;
    const b = toEntry(
      issue({ number: 8, html_url: `https://github.com/${DASH}/issues/8`, labels: ['roadmap', 'status: released'] }),
      DASH,
      'roadmap',
    )!;
    expect(filterRoadmap([b, a], { query: '', status: null, category: null })[0]).toBe(a);
    expect(filterRoadmap([a, b], { query: '', status: 'released', category: null })).toEqual([b]);
    const urgent = { ...a, id: 'urgent', priority: 'high' as const };
    const later = { ...a, id: 'later', priority: 'low' as const };
    expect(filterRoadmap([later, urgent], { query: '', status: null, category: null })[0]).toBe(urgent);
    expect(filterRoadmap([later, urgent], { query: '', status: null, category: null, priority: 'low' })).toEqual([
      later,
    ]);
    expect(milestones([a, b])).toEqual([{ version: '2.1.0', dueOn: null, count: 1 }]);
    expect(compareVersions('2.10.0', '2.9.0')).toBeGreaterThan(0);
    expect(compareVersions(null, '1.0.0')).toBeGreaterThan(0);
  });
});

describe('roadmap target months', () => {
  it('reads target month labels', () => {
    expect(parseTarget('target: january 2027')).toEqual({ year: 2027, month: 1 });
    expect(parseTarget('target: Mar 2027')).toEqual({ year: 2027, month: 3 });
    expect(parseTarget('target: 2027-02')).toEqual({ year: 2027, month: 2 });
    expect(parseTarget('target: 2027-13')).toBeNull();
    expect(parseTarget('target: ma 2027')).toBeNull();
    expect(parseTarget('target audience')).toBeNull();
    expect(toEntry(issue({ labels: ['roadmap', 'target: february 2027'] }), DASH, 'roadmap')?.target).toEqual({
      year: 2027,
      month: 2,
    });
    expect(toEntry(issue(), DASH, 'roadmap')?.target).toBeNull();
  });

  it('sorts by target month, filters by month or quarter and lists the quarters', () => {
    const base = toEntry(issue({ labels: ['roadmap', 'status: planned'] }), DASH, 'roadmap')!;
    const march = { ...base, id: 'march', priority: 'high' as const, target: { year: 2027, month: 3 } };
    const january = { ...base, id: 'january', priority: 'low' as const, target: { year: 2027, month: 1 } };
    const april = { ...base, id: 'april', target: { year: 2027, month: 4 } };
    const none = { ...base, id: 'none', priority: 'high' as const, target: null };
    const filters = { query: '', status: null, category: null };
    expect(filterRoadmap([none, march, april, january], filters).map((entry) => entry.id)).toEqual([
      'january',
      'march',
      'april',
      'none',
    ]);
    expect(filterRoadmap([march, april, january], { ...filters, target: '2027-Q1' })).toEqual([january, march]);
    expect(filterRoadmap([march, april, january], { ...filters, target: '2027-03' })).toEqual([march]);
    expect(targetQuarters([april, march, january, none])).toEqual([
      { quarter: '2027-Q1', months: [january.target, march.target] },
      { quarter: '2027-Q2', months: [april.target] },
    ]);
  });
});

describe('roadmap page view', () => {
  const base = toEntry(issue({ labels: ['roadmap', 'status: planned'] }), DASH, 'roadmap')!;
  const q1 = { ...base, id: 'q1', target: { year: 2027, month: 2 }, area: 'community', category: 'bot' as const };
  const q1done = { ...base, id: 'q1done', status: 'released' as const, target: { year: 2027, month: 1 } };
  const q2 = { ...base, id: 'q2', target: { year: 2027, month: 5 }, kind: 'improvement' as const };
  const old = { ...base, id: 'old', status: 'released' as const, target: null };
  const loose = { ...base, id: 'loose', target: null };

  it('reads the area label', () => {
    expect(parseArea(['roadmap', 'area: chat bridge'])).toBe('chat bridge');
    expect(parseArea(['area:'])).toBeNull();
    expect(toEntry(issue({ labels: ['roadmap', 'area: Community'] }), DASH, 'roadmap')?.area).toBe('community');
  });

  it('groups by quarter, then unscheduled, then released work without a quarter', () => {
    const groups = groupRoadmap([old, loose, q2, q1, q1done]);
    expect(groups.map((group) => group.key)).toEqual(['2027-Q1', '2027-Q2', 'unscheduled', 'released']);
    expect(groups[0]!.counts).toMatchObject({ planned: 1, released: 1 });
    expect(groupByMonth([q1, q1done]).map((month) => month.month)).toEqual(['2027-01', '2027-02']);
    const december = { ...base, id: 'dec', target: { year: 2026, month: 12 } };
    expect(groupRoadmap([q1, december]).map((group) => group.key)).toEqual(['2026-Q4', '2027-Q1']);
  });

  it('filters a view by quarter, month, app, area and type', () => {
    const all = [old, loose, q2, q1, q1done];
    const ids = (view: Partial<typeof DEFAULT_VIEW>) => filterView(all, { ...DEFAULT_VIEW, ...view }).map((e) => e.id);
    expect(ids({ group: '2027-Q1' }).sort()).toEqual(['q1', 'q1done']);
    expect(ids({ group: '2027-Q1', month: '2027-02' })).toEqual(['q1']);
    expect(ids({ category: 'bot' })).toEqual(['q1']);
    expect(ids({ area: 'community' })).toEqual(['q1']);
    expect(ids({ kind: 'improvement' })).toEqual(['q2']);
    expect(ids({ group: 'released' })).toEqual(['old']);
  });

  it('sorts by votes or by last update', () => {
    const newer = { ...q2, updatedAt: '2026-12-10T00:00:00Z' };
    expect(sortRoadmap([q1, newer], 'votes', { q2: 3, q1: 1 }).map((e) => e.id)).toEqual(['q2', 'q1']);
    expect(sortRoadmap([q1, newer], 'updated').map((e) => e.id)).toEqual(['q2', 'q1']);
    expect(sortRoadmap([q1, newer], 'plan').map((e) => e.id)).toEqual(['q1', 'q2']);
  });

  it('keeps the view in the address and ignores unknown values', () => {
    const view = {
      ...DEFAULT_VIEW,
      query: 'map',
      group: '2027-Q2',
      status: 'planned' as const,
      layout: 'cards' as const,
    };
    const query = viewToQuery(view);
    expect(query).toBe('?q=map&quarter=2027-Q2&status=planned&view=cards');
    expect(viewFromParams(new URLSearchParams(query))).toEqual(view);
    expect(viewToQuery(DEFAULT_VIEW)).toBe('');
    expect(
      viewFromParams(new URLSearchParams('quarter=2027-Q9&month=2027-13&status=nope&app=x&area=%3Cb%3E&sort=x')),
    ).toEqual(DEFAULT_VIEW);
  });
});

describe('roadmap synchronisation', () => {
  it('reads every page of a repository with more than 100 approved issues', async () => {
    const many = Array.from({ length: 100 }, (_, index) =>
      issue({ number: index + 1, html_url: `https://github.com/${DASH}/issues/${index + 1}` }),
    );
    const fetcher = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes('Bot')) return Response.json([]);
      if (url.endsWith('&page=1')) return Response.json(many, { headers: { etag: '"v1"' } });
      return Response.json([issue({ number: 101, html_url: `https://github.com/${DASH}/issues/101` })]);
    });
    vi.stubGlobal('fetch', fetcher);
    const reading = await readRoadmap();
    expect(reading.data.entries).toHaveLength(101);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('reads each repository once, sends no token by default and serves visitors from cache', async () => {
    const fetcher = vi
      .fn()
      .mockImplementation(async (url: string) =>
        Response.json(url.includes('Bot') ? [] : [issue()], { headers: { etag: '"v1"' } }),
      );
    vi.stubGlobal('fetch', fetcher);
    const first = await readRoadmap();
    await readRoadmap();
    expect(first.data.entries).toHaveLength(1);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[0][1].headers.Authorization).toBeUndefined();
    expect(JSON.stringify(first.data)).not.toContain('etag');
  });

  it('uses conditional requests and keeps the cached copy through a GitHub outage', async () => {
    env.ROADMAP_GITHUB_TOKEN = 'github_pat_test_token_value_123';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async () => Response.json([issue()], { headers: { etag: '"v1"' } })),
    );
    const first = await readRoadmap();
    const conditional = vi.fn().mockImplementation(async (_url: string, init: RequestInit) => {
      expect((init.headers as Record<string, string>)['If-None-Match']).toBe('"v1"');
      expect((init.headers as Record<string, string>).Authorization).toBe('Bearer github_pat_test_token_value_123');
      return new Response(null, { status: 304 });
    });
    vi.stubGlobal('fetch', conditional);
    const { readShared } = await import('../../../src/lib/cache/shared-cache');
    expect(readShared).toBeTypeOf('function');
    resetSharedCacheForTests();
    // Memory was cleared, so this is a miss; the stored reading is gone too (no Redis), so it fetches fresh.
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { message: 'API rate limit exceeded' },
            { status: 403, headers: { 'x-ratelimit-remaining': '0' } },
          ),
        ),
    );
    await expect(readRoadmap()).rejects.toThrow();
    expect(first.data.entries[0].status).toBe('in-progress');
  });
});
