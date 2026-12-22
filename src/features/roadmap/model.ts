/**
 * Browser-safe roadmap model. Entries come from `roadmap.json`, or, while it is empty, from public GitHub issues a
 * maintainer explicitly approved by applying the roadmap label. Status, category and target version are read from labels and milestones; nothing is
 * inferred from issue text, and no date is shown unless a maintainer set a milestone due date.
 */
export type RoadmapStatus = 'planned' | 'in-progress' | 'testing' | 'released';
export type RoadmapCategory = 'dashboard' | 'bot' | 'integrations' | 'infrastructure';
export type RoadmapPriority = 'high' | 'medium' | 'low';
export type RoadmapKind = 'feature' | 'improvement' | 'bug';
/** Planned month from a `target: <month> <year>` label (month 1–12); a plan, not a promise. */
export type RoadmapTarget = { year: number; month: number };
export type RoadmapEntry = {
  /** Eight hexadecimal characters that never change. */
  id: string;
  /** The `owner/repository#number` key votes and follows used before 3.0.2, kept to carry them over. */
  legacyId: string;
  /** Ids of entries that belong with this one, and of entries that have to come first. */
  related?: string[];
  dependsOn?: string[];
  title: string;
  summary: string;
  status: RoadmapStatus;
  category: RoadmapCategory;
  /** From a `priority: …` label; absent when the maintainers set none. */
  priority?: RoadmapPriority | null;
  /** From a `type: …` label; absent when the maintainers set none. */
  kind?: RoadmapKind | null;
  /** From a `target: …` label such as `target: january 2027`; absent when the maintainers set none. */
  target?: RoadmapTarget | null;
  /** The `area: …` label as written (lower case), such as `community`; absent when the maintainers set none. */
  area?: string | null;
  repository: string;
  number: number;
  url: string;
  milestone: { title: string; dueOn: string | null } | null;
  targetVersion: string | null;
  updatedAt: string;
};
export type RoadmapReading = { entries: RoadmapEntry[]; repositories: string[] };
export type RoadmapFreshness = { fetchedAt: number; state: 'fresh' | 'stale'; refreshFailed: boolean };
export type RoadmapResponse = {
  ok: true;
  roadmap: RoadmapReading;
  freshness: RoadmapFreshness;
  refreshSeconds: number;
};

export const STATUS_ORDER: readonly RoadmapStatus[] = ['in-progress', 'testing', 'planned', 'released'];
export const STATUS_LABELS: Record<RoadmapStatus, string> = {
  planned: 'Planned',
  'in-progress': 'In progress',
  testing: 'Testing',
  released: 'Released',
};
export const CATEGORY_LABELS: Record<RoadmapCategory, string> = {
  dashboard: 'Dashboard',
  bot: 'Bot',
  integrations: 'Integrations',
  infrastructure: 'Infrastructure',
};

export const PRIORITY_ORDER: readonly RoadmapPriority[] = ['high', 'medium', 'low'];
export const PRIORITY_LABELS: Record<RoadmapPriority, string> = {
  high: 'High priority',
  medium: 'Medium priority',
  low: 'Low priority',
};
export const KIND_LABELS: Record<RoadmapKind, string> = {
  feature: 'New feature',
  improvement: 'Improvement',
  bug: 'Bug fix',
};

const priorityRank = (entry: RoadmapEntry) =>
  entry.priority ? PRIORITY_ORDER.indexOf(entry.priority) : PRIORITY_ORDER.length;

/** `2027-01` for January 2027. */
export function targetMonthKey(target: RoadmapTarget): string {
  return `${target.year}-${String(target.month).padStart(2, '0')}`;
}

/** `2027-Q1` for January to March 2027. */
export function targetQuarterKey(target: RoadmapTarget): string {
  return `${target.year}-Q${Math.ceil(target.month / 3)}`;
}

/** Earliest target first; entries without a target sort last. */
function compareTargets(a: RoadmapTarget | null | undefined, b: RoadmapTarget | null | undefined): number {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return a.year - b.year || a.month - b.month;
}

/** Quarters with their months, in order, for the target filter. Released entries are left out. */
export function targetQuarters(entries: readonly RoadmapEntry[]): Array<{ quarter: string; months: RoadmapTarget[] }> {
  const months = new Map<string, RoadmapTarget>();
  for (const entry of entries)
    if (entry.target && entry.status !== 'released') months.set(targetMonthKey(entry.target), entry.target);
  const quarters = new Map<string, RoadmapTarget[]>();
  for (const target of [...months.values()].sort(compareTargets)) {
    const key = targetQuarterKey(target);
    quarters.set(key, [...(quarters.get(key) ?? []), target]);
  }
  return [...quarters].map(([quarter, list]) => ({ quarter, months: list }));
}

function matchesTarget(entry: RoadmapEntry, filter: string): boolean {
  if (!entry.target) return false;
  return filter.includes('Q') ? targetQuarterKey(entry.target) === filter : targetMonthKey(entry.target) === filter;
}

export type RoadmapFilters = {
  query: string;
  status: RoadmapStatus | null;
  category: RoadmapCategory | null;
  priority?: RoadmapPriority | null;
  /** `2027-01` (one month) or `2027-Q1` (a quarter). */
  target?: string | null;
  area?: string | null;
  kind?: RoadmapKind | null;
};

export function filterRoadmap(entries: readonly RoadmapEntry[], filters: RoadmapFilters): RoadmapEntry[] {
  const query = filters.query.trim().toLowerCase().slice(0, 64);
  return entries
    .filter(
      (entry) =>
        (!filters.status || entry.status === filters.status) &&
        (!filters.category || entry.category === filters.category) &&
        (!filters.priority || entry.priority === filters.priority) &&
        (!filters.target || matchesTarget(entry, filters.target)) &&
        (!filters.area || entry.area === filters.area) &&
        (!filters.kind || entry.kind === filters.kind) &&
        (!query ||
          entry.title.toLowerCase().includes(query) ||
          entry.summary.toLowerCase().includes(query) ||
          entry.id === query ||
          (entry.targetVersion ?? '').toLowerCase().includes(query)),
    )
    .sort(
      (a, b) =>
        STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
        compareTargets(a.target, b.target) ||
        priorityRank(a) - priorityRank(b) ||
        compareVersions(a.targetVersion, b.targetVersion) ||
        b.updatedAt.localeCompare(a.updatedAt),
    );
}

/** Ascending by version; entries without a confirmed version sort last. */
export function compareVersions(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  const left = a.replace(/^v/i, '').split('.').map(Number);
  const right = b.replace(/^v/i, '').split('.').map(Number);
  for (let index = 0; index < 3; index++) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0);
    if (difference) return difference;
  }
  return 0;
}

/** Upcoming milestones: open-status entries grouped by confirmed target version. */
export function milestones(
  entries: readonly RoadmapEntry[],
): Array<{ version: string; dueOn: string | null; count: number }> {
  const groups = new Map<string, { version: string; dueOn: string | null; count: number }>();
  for (const entry of entries) {
    if (entry.status === 'released' || !entry.targetVersion) continue;
    const group = groups.get(entry.targetVersion) ?? {
      version: entry.targetVersion,
      dueOn: entry.milestone?.dueOn ?? null,
      count: 0,
    };
    group.count++;
    groups.set(entry.targetVersion, group);
  }
  return [...groups.values()].sort((a, b) => compareVersions(a.version, b.version));
}

/* ── Page view: quarter sections, sorting and the address-bar state ─────────────────────────────────────────── */

export type RoadmapSort = 'plan' | 'votes' | 'updated';
export type RoadmapLayout = 'list' | 'cards';
/** What the sections of the page are made of. */
export type RoadmapGrouping = 'quarter' | 'status' | 'app';
export const GROUPINGS: readonly RoadmapGrouping[] = ['quarter', 'status', 'app'];
/** A quarter key (`2027-Q1`), `released`, or `unscheduled` (open entries without a target month). */
export type RoadmapGroupKey = string;
export const RELEASED_GROUP = 'released';
export const UNSCHEDULED_GROUP = 'unscheduled';

export type RoadmapView = {
  query: string;
  status: RoadmapStatus | null;
  category: RoadmapCategory | null;
  priority: RoadmapPriority | null;
  kind: RoadmapKind | null;
  area: string | null;
  by: RoadmapGrouping;
  /** The id of the entry whose details are open. */
  item: string | null;
  /** One section of the current grouping (a quarter key, `released`, a status, an app), or null for everything. */
  group: RoadmapGroupKey | null;
  /** One month inside the chosen quarter (`2027-04`), or null for the whole quarter. */
  month: string | null;
  sort: RoadmapSort;
  layout: RoadmapLayout;
};

export const DEFAULT_VIEW: RoadmapView = {
  query: '',
  status: null,
  category: null,
  priority: null,
  kind: null,
  area: null,
  by: 'quarter',
  item: null,
  group: null,
  month: null,
  sort: 'plan',
  layout: 'cards',
};

/** Which section an entry belongs to: its target quarter (released or not), released work without one, or "not scheduled yet". */
export function groupOf(entry: RoadmapEntry, by: RoadmapGrouping = 'quarter'): RoadmapGroupKey {
  if (by === 'status') return entry.status;
  if (by === 'app') return entry.category;
  if (entry.target) return targetQuarterKey(entry.target);
  return entry.status === 'released' ? RELEASED_GROUP : UNSCHEDULED_GROUP;
}

export type StatusCounts = Record<RoadmapStatus, number>;

export function statusCounts(entries: readonly RoadmapEntry[]): StatusCounts {
  const counts: StatusCounts = { planned: 0, 'in-progress': 0, testing: 0, released: 0 };
  for (const entry of entries) counts[entry.status]++;
  return counts;
}

export type RoadmapGroup = { key: RoadmapGroupKey; entries: RoadmapEntry[]; counts: StatusCounts };

/**
 * Quarters in time order, then "not scheduled yet", then released work; by status or app in their usual order. Empty
 * groups are left out.
 */
export function groupRoadmap(entries: readonly RoadmapEntry[], by: RoadmapGrouping = 'quarter'): RoadmapGroup[] {
  const groups = new Map<RoadmapGroupKey, RoadmapEntry[]>();
  for (const entry of entries) {
    const key = groupOf(entry, by);
    const list = groups.get(key);
    if (list) list.push(entry);
    else groups.set(key, [entry]);
  }
  const order: readonly string[] = by === 'status' ? STATUS_ORDER : by === 'app' ? Object.keys(CATEGORY_LABELS) : [];
  const rank = (key: string) =>
    by !== 'quarter' ? order.indexOf(key) : key === RELEASED_GROUP ? 2 : key === UNSCHEDULED_GROUP ? 1 : 0;
  return [...groups]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([key, list]) => ({ key, entries: list, counts: statusCounts(list) }));
}

/** Months of one quarter section, in order, each with its entries (entries keep their order). */
export function groupByMonth(entries: readonly RoadmapEntry[]): Array<{ month: string; entries: RoadmapEntry[] }> {
  const months = new Map<string, RoadmapEntry[]>();
  for (const entry of entries) {
    const key = entry.target ? targetMonthKey(entry.target) : '';
    months.set(key, [...(months.get(key) ?? []), entry]);
  }
  return [...months]
    .sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b)))
    .map(([month, list]) => ({ month, entries: list }));
}

/** Plan order (the default from filterRoadmap), most votes first, or most recently updated first. */
export function sortRoadmap(
  entries: readonly RoadmapEntry[],
  sort: RoadmapSort,
  votes: Readonly<Record<string, number>> = {},
): RoadmapEntry[] {
  if (sort === 'plan') return [...entries];
  return [...entries].sort((a, b) =>
    sort === 'votes'
      ? (votes[b.id] ?? 0) - (votes[a.id] ?? 0) || priorityRank(a) - priorityRank(b)
      : b.updatedAt.localeCompare(a.updatedAt),
  );
}

/** Area labels present on the entries, alphabetically. */
export function areas(entries: readonly RoadmapEntry[]): string[] {
  return [...new Set(entries.flatMap((entry) => (entry.area ? [entry.area] : [])))].sort();
}

/** Filters for one view: the section and month narrow by target, released work is its own section. */
export function filterView(entries: readonly RoadmapEntry[], view: RoadmapView): RoadmapEntry[] {
  const filtered = filterRoadmap(entries, {
    query: view.query,
    status: view.status,
    category: view.category,
    priority: view.priority,
    kind: view.kind,
    area: view.area,
    target: view.month,
  });
  return view.group ? filtered.filter((entry) => groupOf(entry, view.by) === view.group) : filtered;
}

const one = <T extends string>(value: string | null | undefined, allowed: readonly T[]): T | null =>
  value && (allowed as readonly string[]).includes(value) ? (value as T) : null;
const GROUP_KEY = /^\d{4}-Q[1-4]$/;
const MONTH_KEY = /^\d{4}-(0[1-9]|1[0-2])$/;
const AREA_KEY = /^[a-z0-9][a-z0-9 -]{0,39}$/;

type Params = { get(name: string): string | null };

/** Reads the view from the address bar (`?quarter=2027-Q2&app=bot&view=cards`). Unknown values are ignored. */
export function viewFromParams(params: Params): RoadmapView {
  const group = params.get('quarter');
  const month = params.get('month');
  const area = params.get('area')?.toLowerCase() ?? null;
  const by = one(params.get('by'), GROUPINGS) ?? 'quarter';
  const item = params.get('item');
  // `quarter` keeps links shared before 3.0.2 working.
  const section =
    by === 'status'
      ? one(params.get('section'), STATUS_ORDER)
      : by === 'app'
        ? one(params.get('section'), Object.keys(CATEGORY_LABELS) as RoadmapCategory[])
        : null;
  return {
    query: (params.get('q') ?? '').slice(0, 64),
    status: one(params.get('status'), STATUS_ORDER),
    category: one(params.get('app'), Object.keys(CATEGORY_LABELS) as RoadmapCategory[]),
    priority: one(params.get('priority'), PRIORITY_ORDER),
    kind: one(params.get('type'), Object.keys(KIND_LABELS) as RoadmapKind[]),
    area: area && AREA_KEY.test(area) ? area : null,
    by,
    item: item && /^[0-9a-f]{8}$/.test(item) ? item : null,
    group:
      by !== 'quarter'
        ? section
        : group && (GROUP_KEY.test(group) || group === RELEASED_GROUP || group === UNSCHEDULED_GROUP)
          ? group
          : null,
    month: month && MONTH_KEY.test(month) ? month : null,
    sort: one(params.get('sort'), ['plan', 'votes', 'updated'] as const) ?? 'plan',
    layout: one(params.get('view'), ['list', 'cards'] as const) ?? 'cards',
  };
}

/** The address-bar query for a view: only what differs from the default, so a plain /roadmap stays plain. */
export function viewToQuery(view: RoadmapView): string {
  const params = new URLSearchParams();
  const set = (name: string, value: string | null) => {
    if (value) params.set(name, value);
  };
  set('q', view.query.trim());
  if (view.by !== 'quarter') set('by', view.by);
  set(view.by === 'quarter' ? 'quarter' : 'section', view.group);
  set('month', view.month);
  set('status', view.status);
  set('app', view.category);
  set('area', view.area);
  set('priority', view.priority);
  set('type', view.kind);
  if (view.sort !== 'plan') set('sort', view.sort);
  if (view.layout !== 'cards') set('view', view.layout);
  set('item', view.item);
  const query = params.toString();
  return query ? `?${query}` : '';
}
