'use client';
import { Phrase, useLocale, usePhrase } from '../../../lib/i18n/context';

import { useEffect, useMemo, useState } from 'react';
import { currentAddress } from '../../../components/navigation/address-boot';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Field, inputClass } from '../../../components/ui/form-controls';
import { StatePanel } from '../../../components/ui/state-panel';
import { StatusBadge } from '../../../components/ui/status-badge';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import {
  CATEGORY_LABELS,
  DEFAULT_VIEW,
  KIND_LABELS,
  PRIORITY_LABELS,
  PRIORITY_ORDER,
  RELEASED_GROUP,
  STATUS_LABELS,
  STATUS_ORDER,
  UNSCHEDULED_GROUP,
  areas as areaList,
  filterView,
  groupByMonth,
  groupRoadmap,
  milestones,
  sortRoadmap,
  statusCounts,
  targetMonthKey,
  viewToQuery,
  type RoadmapCategory,
  type RoadmapEntry,
  type RoadmapGroupKey,
  type RoadmapGrouping,
  type RoadmapKind,
  type RoadmapPriority,
  type RoadmapResponse,
  type RoadmapSort,
  type RoadmapStatus,
  type RoadmapView,
  type StatusCounts,
} from '../model';
import { useFormat } from '../../../lib/i18n/use-format';
import { RoadmapDetail } from './roadmap-detail';
import {
  AREA_LABELS,
  EntryCard,
  EntryRow,
  fill,
  formatTarget,
  monthTarget,
  quarterLabel,
  type FollowProps,
  type VoteProps,
} from './roadmap-entry';

const percentDone = (counts: StatusCounts, total: number) => (total ? Math.round((counts.released / total) * 100) : 0);

/** Entries shown per section before "Show more": a short preview on the overview, more inside one section. */
const PREVIEW_ROWS = 8;
const PAGE_ROWS = 40;

function parse(body: unknown): RoadmapResponse | null {
  if (!body || typeof body !== 'object') return null;
  const value = body as Partial<RoadmapResponse>;
  return value.ok === true &&
    value.roadmap &&
    Array.isArray(value.roadmap.entries) &&
    value.freshness &&
    typeof value.freshness.fetchedAt === 'number'
    ? (value as RoadmapResponse)
    : null;
}

type Votes = { counts: Record<string, number>; mine: string[]; signedIn: boolean };

/** Thin stacked bar: released, testing, in progress and planned shares of a group. */
function ProgressBar({ counts, total }: { counts: StatusCounts; total: number }) {
  if (!total) return <div className="roadmap-progress" aria-hidden="true" />;
  return (
    <div className="roadmap-progress" aria-hidden="true">
      {(['released', 'testing', 'in-progress'] as const).map((status) =>
        counts[status] ? (
          <span key={status} data-status={status} style={{ width: `${(counts[status] / total) * 100}%` }} />
        ) : null,
      )}
    </div>
  );
}

function useGroupLabel(by: RoadmapGrouping) {
  const tr = usePhrase();
  return (key: RoadmapGroupKey) => {
    if (by === 'status') return tr(STATUS_LABELS[key as RoadmapStatus]);
    if (by === 'app') return tr(CATEGORY_LABELS[key as RoadmapCategory]);
    return key === RELEASED_GROUP
      ? tr('Released')
      : key === UNSCHEDULED_GROUP
        ? tr('Not scheduled yet')
        : quarterLabel(key);
  };
}

export function RoadmapBoard({
  initial,
  initialView = DEFAULT_VIEW,
}: {
  initial: RoadmapResponse | null;
  initialView?: RoadmapView;
}) {
  const fmt = useFormat();
  const tr = usePhrase();
  const locale = useLocale();
  const [view, setView] = useState<RoadmapView>(initialView);
  const groupLabel = useGroupLabel(view.by);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const update = (patch: Partial<RoadmapView>) => setView((previous) => ({ ...previous, ...patch }));
  // Sections the reader opened or closed, and how many rows each one shows.
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [shown, setShown] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);
  const [votes, setVotes] = useState<Votes | null>(null);
  const [voting, setVoting] = useState<string | null>(null);
  const [voteError, setVoteError] = useState('');
  const [following, setFollowing] = useState<string[] | null>(null);
  const [followBusy, setFollowBusy] = useState(false);

  // The filters live in the page address, so a reload or a shared link opens the same view.
  useEffect(() => {
    const address = new URL(currentAddress(), window.location.origin);
    if (address.pathname !== '/roadmap') return;
    const next = `/roadmap${viewToQuery(view)}`;
    if (address.pathname + address.search !== next) window.history.replaceState(window.history.state, '', next);
  }, [view]);
  // Narrowing the view starts each section from its first rows again.
  const { item: openId, ...listView } = view;
  const listKey = JSON.stringify(listView);
  useEffect(() => setShown({}), [listKey]);

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/v2/roadmap/follows', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { ok?: boolean; following?: string[] } | null) => {
        if (!cancelled && body?.ok && Array.isArray(body.following)) setFollowing(body.following);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);
  const toggleFollow = async (entry: RoadmapEntry) => {
    if (!following || followBusy) return;
    const follow = !following.includes(entry.id);
    setFollowBusy(true);
    setVoteError('');
    try {
      const response = await fetch('/api/v2/roadmap/follows', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entry: entry.id, follow }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setVoteError(body?.error ?? 'Your follow could not be saved. Try again.');
        return;
      }
      setFollowing((previous) =>
        previous ? (follow ? [...previous, entry.id] : previous.filter((id) => id !== entry.id)) : previous,
      );
    } catch {
      setVoteError('Your follow could not be saved. Try again.');
    } finally {
      setFollowBusy(false);
    }
  };
  useEffect(() => {
    let cancelled = false;
    void fetch('/api/v2/roadmap/votes', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: (Votes & { ok?: boolean }) | null) => {
        if (!cancelled && body?.ok && body.counts && Array.isArray(body.mine))
          setVotes({ counts: body.counts, mine: body.mine, signedIn: Boolean(body.signedIn) });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);
  const toggleVote = async (entry: RoadmapEntry) => {
    if (!votes || voting) return;
    const vote = !votes.mine.includes(entry.id);
    setVoting(entry.id);
    setVoteError('');
    try {
      const response = await fetch('/api/v2/roadmap/votes', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entry: entry.id, vote }),
      });
      const body = (await response.json().catch(() => null)) as { count?: number; error?: string } | null;
      if (!response.ok || typeof body?.count !== 'number') {
        setVoteError(body?.error ?? 'Your vote could not be saved. Try again.');
        return;
      }
      const count = body.count;
      setVotes((previous) =>
        previous
          ? {
              ...previous,
              counts: { ...previous.counts, [entry.id]: count },
              mine: vote ? [...previous.mine, entry.id] : previous.mine.filter((id) => id !== entry.id),
            }
          : previous,
      );
    } catch {
      setVoteError('Your vote could not be saved. Try again.');
    } finally {
      setVoting(null);
    }
  };
  const reading = useSharedReading('/api/v2/roadmap', {
    initial,
    intervalMs: Math.max(5 * 60_000, (initial?.refreshSeconds ?? 1200) * 1000),
    parse,
    initialMatchesUrl: true,
  });

  const entries = useMemo(() => reading.data?.roadmap.entries ?? [], [reading.data]);
  const voteCounts = votes?.counts;
  // Every section that exists, with counts under the current filters (but any section and status).
  const overview = useMemo(() => {
    const all = groupRoadmap(entries, view.by);
    const matching = filterView(entries, { ...view, group: null, month: null });
    const counts = new Map(groupRoadmap(matching, view.by).map((group) => [group.key, group.entries.length]));
    return all.map((group) => ({ key: group.key, total: counts.get(group.key) ?? 0 }));
  }, [entries, view]);
  const totals = useMemo(() => statusCounts(entries), [entries]);
  const nextVersion = useMemo(() => milestones(entries)[0] ?? null, [entries]);
  const visible = useMemo(
    () => sortRoadmap(filterView(entries, view), view.sort, voteCounts),
    [entries, view, voteCounts],
  );
  const sections = useMemo(() => groupRoadmap(visible, view.by), [visible, view.by]);
  const areaOptions = useMemo(() => areaList(entries), [entries]);
  const monthOptions = useMemo(
    () =>
      view.by === 'quarter' && view.group && /Q/.test(view.group)
        ? [
            ...new Set(
              entries.flatMap((entry) =>
                entry.target && view.group === `${entry.target.year}-Q${Math.ceil(entry.target.month / 3)}`
                  ? [targetMonthKey(entry.target)]
                  : [],
              ),
            ),
          ].sort()
        : [],
    [entries, view.by, view.group],
  );

  if (!reading.data) {
    return reading.loading ? (
      <StatePanel kind="loading" title="Loading the roadmap…" />
    ) : (
      <StatePanel kind="error" title="The roadmap is unavailable right now" onRetry={reading.retry}>
        <Phrase>{'The roadmap could not be loaded. Nothing is shown rather than guessed.'}</Phrase>
      </StatePanel>
    );
  }
  const freshness = reading.data.freshness;
  const filtered =
    view.query.trim() !== '' ||
    Boolean(view.status || view.category || view.priority || view.kind || view.area || view.month);
  const single = Boolean(view.group);
  const reset = () => setView({ ...DEFAULT_VIEW, layout: view.layout, sort: view.sort, by: view.by });
  // Every filter in use, each with its own way out.
  type Chip = { key: string; label: string; patch: Partial<RoadmapView> };
  const candidates: Array<Chip | '' | null | false> = [
    view.query.trim() && { key: 'query', label: `“${view.query.trim()}”`, patch: { query: '' } },
    view.group && { key: 'group', label: groupLabel(view.group), patch: { group: null, month: null } },
    view.month && {
      key: 'month',
      label: formatTarget(monthTarget(view.month), locale, 'long'),
      patch: { month: null },
    },
    view.status && { key: 'status', label: tr(STATUS_LABELS[view.status]), patch: { status: null } },
    view.category && { key: 'app', label: tr(CATEGORY_LABELS[view.category]), patch: { category: null } },
    view.area && {
      key: 'area',
      label: AREA_LABELS[view.area] ? tr(AREA_LABELS[view.area]) : view.area,
      patch: { area: null },
    },
    view.priority && { key: 'priority', label: tr(PRIORITY_LABELS[view.priority]), patch: { priority: null } },
    view.kind && { key: 'type', label: tr(KIND_LABELS[view.kind]), patch: { kind: null } },
  ];
  const chips = candidates.filter((chip): chip is Chip => Boolean(chip));
  const hiddenCount = [view.category, view.area, view.priority, view.kind, view.month].filter(Boolean).length;
  const opened = openId ? (entries.find((entry) => entry.id === openId) ?? null) : null;

  const voteFor = (entry: RoadmapEntry): VoteProps | null =>
    votes && {
      count: votes.counts[entry.id] ?? 0,
      voted: votes.mine.includes(entry.id),
      signedIn: votes.signedIn,
      busy: voting !== null,
      onToggle: () => void toggleVote(entry),
    };
  const followFor = (entry: RoadmapEntry): FollowProps | null =>
    following && {
      following: following.includes(entry.id),
      busy: followBusy,
      onToggle: () => void toggleFollow(entry),
    };

  const renderEntries = (list: readonly RoadmapEntry[], showMonth: boolean) => {
    const Item = view.layout === 'cards' ? EntryCard : EntryRow;
    return (
      <ul className={view.layout === 'cards' ? 'roadmap-card-grid' : 'roadmap-list'}>
        {list.map((entry) => (
          <Item
            key={entry.id}
            entry={entry}
            vote={voteFor(entry)}
            follow={followFor(entry)}
            showMonth={showMonth}
            onOpen={() => update({ item: entry.id })}
          />
        ))}
      </ul>
    );
  };

  const copyLink = async (target: RoadmapView) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/roadmap${viewToQuery(target)}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard access was refused; nothing to do. */
    }
  };

  return (
    <div className="roadmap-board grid gap-6">
      {freshness.refreshFailed && (
        <p className="flex flex-wrap items-center gap-3 text-sm text-sand-300" role="status">
          <StatusBadge tone="warning">
            <Phrase>{'Cached copy'}</Phrase>
          </StatusBadge>
          <span title={fmt.dateTime(freshness.fetchedAt)}>
            <Phrase>{'The roadmap could not be refreshed, so the last good copy is shown.'}</Phrase>
          </span>
        </p>
      )}

      <section aria-labelledby="roadmap-overview-heading" className="roadmap-overview">
        <h2 id="roadmap-overview-heading" className="sr-only">
          <Phrase>{'Progress'}</Phrase>
        </h2>
        <div className="roadmap-stats" role="group" aria-label={tr('Status')}>
          <Button
            type="button"
            className="roadmap-stat"
            aria-pressed={view.status === null}
            onClick={() => update({ status: null })}
          >
            <span className="roadmap-stat-count">{entries.length}</span>
            <span>
              <Phrase>{'All items'}</Phrase>
            </span>
          </Button>
          {STATUS_ORDER.map((status) => (
            <Button
              key={status}
              type="button"
              className="roadmap-stat"
              data-status={status}
              aria-pressed={view.status === status}
              onClick={() =>
                update({
                  status: view.status === status ? null : status,
                  group: view.by === 'status' ? null : view.group,
                })
              }
            >
              <span className="roadmap-stat-count">{totals[status]}</span>
              <span>
                <span className="roadmap-status-dot" aria-hidden="true" /> {tr(STATUS_LABELS[status])}
              </span>
            </Button>
          ))}
        </div>
        <div className="roadmap-overall">
          <ProgressBar counts={totals} total={entries.length} />
          <p>
            {fill(tr('{0}% released'), percentDone(totals, entries.length))}
            {nextVersion && ` · ${fill(tr('Next version v{0}: {1} items'), nextVersion.version, nextVersion.count)}`}
          </p>
        </div>
      </section>

      <Card as="section" className="ui-card roadmap-toolbar" aria-label={tr('Filters')}>
        <div className="roadmap-toolbar-row">
          <label className="roadmap-search">
            <span className="sr-only">
              <Phrase>{'Search'}</Phrase>
            </span>
            <input
              type="search"
              className={inputClass}
              value={view.query}
              maxLength={64}
              placeholder={tr('Search features, fixes or versions')}
              onChange={(event) => update({ query: event.target.value })}
            />
          </label>
          <label className="roadmap-sort">
            <span className="text-sm text-sand-300">
              <Phrase>{'Group by'}</Phrase>
            </span>
            <select
              className={inputClass}
              value={view.by}
              onChange={(event) => update({ by: event.target.value as RoadmapGrouping, group: null, month: null })}
            >
              <option value="quarter">{tr('Quarter')}</option>
              <option value="status">{tr('Status')}</option>
              <option value="app">{tr('App')}</option>
            </select>
          </label>
          <label className="roadmap-sort">
            <span className="text-sm text-sand-300">
              <Phrase>{'Sort'}</Phrase>
            </span>
            <select
              className={inputClass}
              value={view.sort}
              onChange={(event) => update({ sort: event.target.value as RoadmapSort })}
            >
              <option value="plan">{tr('Plan order')}</option>
              <option value="votes">{tr('Most votes')}</option>
              <option value="updated">{tr('Recently updated')}</option>
            </select>
          </label>
          <div className="roadmap-segmented" role="group" aria-label={tr('Layout')}>
            {(['cards', 'list'] as const).map((layout) => (
              <Button
                key={layout}
                type="button"
                aria-pressed={view.layout === layout}
                onClick={() => update({ layout })}
              >
                {layout === 'list' ? <Phrase>{'List'}</Phrase> : <Phrase>{'Cards'}</Phrase>}
              </Button>
            ))}
          </div>
          <Button
            type="button"
            variant="secondary"
            aria-expanded={filtersOpen}
            aria-controls="roadmap-filters"
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <Phrase>{'Filters'}</Phrase>
            {hiddenCount > 0 && ` (${hiddenCount})`}
          </Button>
        </div>

        <div id="roadmap-filters" className="roadmap-filter-grid" hidden={!filtersOpen}>
          <Field label={tr('App')}>
            <select
              className={inputClass}
              value={view.category ?? ''}
              onChange={(event) => update({ category: (event.target.value || null) as RoadmapCategory | null })}
            >
              <option value="">{tr('Dashboard and bot')}</option>
              {(Object.keys(CATEGORY_LABELS) as RoadmapCategory[]).map((value) => (
                <option key={value} value={value}>
                  {tr(CATEGORY_LABELS[value])}
                </option>
              ))}
            </select>
          </Field>
          <Field label={tr('Area')}>
            <select
              className={inputClass}
              value={view.area ?? ''}
              onChange={(event) => update({ area: event.target.value || null })}
            >
              <option value="">{tr('All areas')}</option>
              {areaOptions.map((value) => (
                <option key={value} value={value}>
                  {AREA_LABELS[value] ? tr(AREA_LABELS[value]) : value}
                </option>
              ))}
            </select>
          </Field>
          <Field label={tr('Priority')}>
            <select
              className={inputClass}
              value={view.priority ?? ''}
              onChange={(event) => update({ priority: (event.target.value || null) as RoadmapPriority | null })}
            >
              <option value="">{tr('All priorities')}</option>
              {PRIORITY_ORDER.map((value) => (
                <option key={value} value={value}>
                  {tr(PRIORITY_LABELS[value])}
                </option>
              ))}
            </select>
          </Field>
          <Field label={tr('Type')}>
            <select
              className={inputClass}
              value={view.kind ?? ''}
              onChange={(event) => update({ kind: (event.target.value || null) as RoadmapKind | null })}
            >
              <option value="">{tr('All types')}</option>
              {(Object.keys(KIND_LABELS) as RoadmapKind[]).map((value) => (
                <option key={value} value={value}>
                  {tr(KIND_LABELS[value])}
                </option>
              ))}
            </select>
          </Field>
          {monthOptions.length > 0 && (
            <Field label={tr('Target month')}>
              <select
                className={inputClass}
                value={view.month ?? ''}
                onChange={(event) => update({ month: event.target.value || null })}
              >
                <option value="">{tr('All months')}</option>
                {monthOptions.map((month) => (
                  <option key={month} value={month}>
                    {formatTarget(monthTarget(month), locale, 'long')}
                  </option>
                ))}
              </select>
            </Field>
          )}
        </div>

        <div className="roadmap-jump" role="group" aria-label={tr('Sections')}>
          <Button type="button" aria-pressed={view.group === null} onClick={() => update({ group: null, month: null })}>
            <Phrase>{'Everything'}</Phrase>
          </Button>
          {overview.map((group) => (
            <Button
              key={group.key}
              type="button"
              aria-pressed={view.group === group.key}
              onClick={() => update({ group: view.group === group.key ? null : group.key, month: null })}
            >
              {groupLabel(group.key)} <span>{group.total}</span>
            </Button>
          ))}
        </div>

        <div className="roadmap-toolbar-foot">
          <p className="text-sm text-sand-300" aria-live="polite">
            {fill(tr('Showing {0} of {1} entries'), visible.length, entries.length)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <Button
                key={chip.key}
                type="button"
                className="roadmap-active-filter"
                aria-label={`${tr('Remove')}: ${chip.label}`}
                onClick={() => update(chip.patch)}
              >
                {chip.label} <span aria-hidden="true">×</span>
              </Button>
            ))}
            {(filtered || view.group) && (
              <Button type="button" variant="ghost" onClick={reset}>
                <Phrase>{'Clear filters'}</Phrase>
              </Button>
            )}
            <Button type="button" variant="ghost" onClick={() => void copyLink(view)}>
              {copied ? <Phrase>{'Link copied'}</Phrase> : <Phrase>{'Copy link to this view'}</Phrase>}
            </Button>
          </div>
        </div>
      </Card>

      {voteError && (
        <p role="alert" className="text-sm text-status-danger">
          {voteError}
        </p>
      )}

      {visible.length === 0 ? (
        <StatePanel title={entries.length ? 'No roadmap entries match these filters' : 'No roadmap entries yet'}>
          {entries.length ? (
            <>
              <Phrase>{'Clear a filter to see more.'}</Phrase>{' '}
              <Button type="button" variant="secondary" onClick={reset}>
                <Phrase>{'Clear filters'}</Phrase>
              </Button>
            </>
          ) : (
            <Phrase>{'Items appear here as soon as the maintainers add them.'}</Phrase>
          )}
        </StatePanel>
      ) : (
        sections.map((section) => {
          const id = `roadmap-section-${section.key}`;
          // Released work starts folded on the overview; everything else starts open.
          const closed =
            collapsed[`${view.by}:${section.key}`] ?? (!single && !filtered && section.key === RELEASED_GROUP);
          const limit = shown[section.key] ?? (single ? PAGE_ROWS : PREVIEW_ROWS);
          const rows = section.entries.slice(0, limit);
          const left = section.entries.length - rows.length;
          const byMonth =
            single && view.by === 'quarter' && view.sort === 'plan' && !view.month && /Q/.test(section.key);
          return (
            <section key={section.key} className="roadmap-section" aria-labelledby={`${id}-heading`}>
              <h3 id={`${id}-heading`} className="roadmap-section-heading">
                <Button
                  type="button"
                  aria-expanded={!closed}
                  aria-controls={id}
                  onClick={() => setCollapsed((previous) => ({ ...previous, [`${view.by}:${section.key}`]: !closed }))}
                >
                  <span className="roadmap-chevron" aria-hidden="true" data-open={!closed} />
                  <span className="roadmap-section-name">{groupLabel(section.key)}</span>
                  <span className="roadmap-section-count">
                    {section.entries.length}{' '}
                    {section.entries.length === 1 ? <Phrase>{'item'}</Phrase> : <Phrase>{'items'}</Phrase>}
                  </span>
                  {view.by !== 'status' && section.key !== RELEASED_GROUP && (
                    <span className="roadmap-section-progress">
                      <ProgressBar counts={section.counts} total={section.entries.length} />
                      <span>{fill(tr('{0}% done'), percentDone(section.counts, section.entries.length))}</span>
                    </span>
                  )}
                </Button>
              </h3>
              <div id={id} hidden={closed}>
                {byMonth
                  ? groupByMonth(rows).map((month) => (
                      <div key={month.month} className="roadmap-month">
                        <h4 className="roadmap-month-heading">
                          {month.month
                            ? formatTarget(monthTarget(month.month), locale, 'long')
                            : tr('Not scheduled yet')}
                          <span>{month.entries.length}</span>
                        </h4>
                        {renderEntries(month.entries, false)}
                      </div>
                    ))
                  : renderEntries(rows, true)}
                {left > 0 && (
                  <div className="roadmap-more">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setShown((previous) => ({ ...previous, [section.key]: limit + PAGE_ROWS }))}
                    >
                      {fill(tr('Show {0} more'), Math.min(PAGE_ROWS, left))}
                    </Button>
                    <span className="text-sm text-sand-400">{fill(tr('{0} not shown yet'), left)}</span>
                    {!single && (
                      <Button type="button" variant="ghost" onClick={() => update({ group: section.key, month: null })}>
                        {fill(tr('Open {0}'), groupLabel(section.key))}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        })
      )}

      <RoadmapDetail
        entry={opened}
        entries={entries}
        vote={opened && voteFor(opened)}
        follow={opened && followFor(opened)}
        copied={copied}
        onCopy={() => void copyLink({ ...DEFAULT_VIEW, item: openId })}
        onOpen={(id) => update({ item: id })}
        onClose={() => update({ item: null })}
      />
    </div>
  );
}
