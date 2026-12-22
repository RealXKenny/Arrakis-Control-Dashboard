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
  type RoadmapKind,
  type RoadmapPriority,
  type RoadmapResponse,
  type RoadmapSort,
  type RoadmapStatus,
  type RoadmapTarget,
  type RoadmapView,
  type StatusCounts,
} from '../model';
import { useFormat } from '../../../lib/i18n/use-format';
import { INTL_TAGS, type Locale } from '../../../lib/i18n/locales';

const STATUS_TONE: Record<RoadmapStatus, 'success' | 'warning' | 'info' | 'neutral'> = {
  planned: 'neutral',
  'in-progress': 'warning',
  testing: 'info',
  released: 'success',
};

/** Area labels the page knows how to name in every language; any other area shows as written on GitHub. */
const AREA_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  bot: 'Bot',
  integrations: 'Integrations',
  infrastructure: 'Infrastructure',
  community: 'Community',
  moderation: 'Moderation',
  ai: 'AI',
  music: 'Music',
  console: 'Console',
  'chat bridge': 'Chat bridge',
  'player linking': 'Player linking',
  localization: 'Localization',
  discord: 'Discord',
  database: 'Database',
};

/** Rows shown per section before "Show more": a short preview per quarter on the overview, more inside one. */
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

/** "Jan 2027" in the reader's language. */
function formatTarget(target: RoadmapTarget, locale: string, month: 'short' | 'long' = 'short'): string {
  return new Date(Date.UTC(target.year, target.month - 1, 1)).toLocaleDateString(locale, {
    year: 'numeric',
    month,
    timeZone: 'UTC',
  });
}

const monthTarget = (key: string): RoadmapTarget => ({ year: Number(key.slice(0, 4)), month: Number(key.slice(5)) });

/** "Q1 2027" from "2027-Q1". */
const quarterLabel = (key: string) => key.split('-').reverse().join(' ');

function formatDate(value: string, locale: Locale): string {
  return new Date(value).toLocaleDateString(INTL_TAGS[locale], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** `{0}` style values in a translated phrase. */
const fill = (text: string, ...values: Array<string | number>) =>
  values.reduce<string>((result, value, index) => result.replace(`{${index}}`, String(value)), text);

const percentDone = (counts: StatusCounts, total: number) => (total ? Math.round((counts.released / total) * 100) : 0);

type Votes = { counts: Record<string, number>; mine: string[]; signedIn: boolean };
type VoteProps = { count: number; voted: boolean; signedIn: boolean; busy: boolean; onToggle: () => void };

function VoteControl({ entry, vote }: { entry: RoadmapEntry; vote: VoteProps | null }) {
  const tr = usePhrase();
  if (!vote) return null;
  const label = `${vote.count} ${vote.count === 1 ? 'vote' : 'votes'}`;
  if (!vote.signedIn || entry.status === 'released')
    return (
      <span
        title={entry.status === 'released' ? tr('Released') : tr('Sign in to vote')}
        className="roadmap-vote"
        data-static="true"
      >
        <span aria-hidden="true">▲</span> {vote.count}
        <span className="sr-only"> {label}</span>
      </span>
    );
  return (
    <Button
      type="button"
      aria-pressed={vote.voted}
      disabled={vote.busy}
      onClick={vote.onToggle}
      // The count follows a comma, not in parentheses: WCAG 2.5.3 (Label in Name) wants the visible count in the
      // name, and axe-core's label-content-name-mismatch ignores text in parentheses when it compares them.
      aria-label={`${vote.voted ? 'Remove your vote for' : 'Vote for'} ${entry.title}, ${label}`}
      title={vote.voted ? tr('Remove your vote') : tr('Vote for this entry')}
      className="roadmap-vote"
    >
      <span aria-hidden="true">▲</span> {vote.count}
    </Button>
  );
}

type FollowProps = { following: boolean; busy: boolean; onToggle: () => void };

function FollowControl({ entry, follow }: { entry: RoadmapEntry; follow: FollowProps | null }) {
  const tr = usePhrase();
  if (!follow || entry.status === 'released') return null;
  return (
    <Button
      type="button"
      aria-pressed={follow.following}
      disabled={follow.busy}
      onClick={follow.onToggle}
      title={tr('Get an inbox notification when this entry changes status')}
      aria-label={`${follow.following ? 'Stop following' : 'Follow'} ${entry.title}`}
      className="roadmap-follow"
    >
      {follow.following ? <Phrase>{'Following'}</Phrase> : <Phrase>{'Follow'}</Phrase>}
    </Button>
  );
}

/** Small facts about an entry: app, area, type, priority, target month and confirmed version. */
function EntryChips({ entry, showMonth }: { entry: RoadmapEntry; showMonth: boolean }) {
  const tr = usePhrase();
  const locale = useLocale();
  const area = entry.area && entry.area !== entry.category ? entry.area : null;
  return (
    <ul className="roadmap-chips" aria-label={tr('Details')}>
      <li className="roadmap-chip" data-kind="app">
        {tr(CATEGORY_LABELS[entry.category])}
      </li>
      {area && <li className="roadmap-chip">{AREA_LABELS[area] ? tr(AREA_LABELS[area]) : area}</li>}
      {entry.kind && <li className="roadmap-chip">{tr(KIND_LABELS[entry.kind])}</li>}
      {entry.priority && entry.status !== 'released' && (
        <li className="roadmap-chip" data-priority={entry.priority}>
          {tr(PRIORITY_LABELS[entry.priority])}
        </li>
      )}
      {showMonth && entry.target && (
        <li className="roadmap-chip" data-kind="month" title={tr('Planned target month')}>
          {formatTarget(entry.target, locale)}
        </li>
      )}
      {entry.targetVersion && (
        <li className="roadmap-chip" data-kind="version" title={tr('Confirmed target version')}>
          v{entry.targetVersion}
        </li>
      )}
    </ul>
  );
}

type EntryProps = {
  entry: RoadmapEntry;
  vote: VoteProps | null;
  follow: FollowProps | null;
  showMonth: boolean;
};

function IssueLink({ entry }: { entry: RoadmapEntry }) {
  const label = `${entry.repository.split('/')[1]?.replace('Arrakis-Control-', '')} #${entry.number}`;
  // Entries from the roadmap file have no issue to open.
  if (!entry.url) return <span className="roadmap-issue-link">{label}</span>;
  return (
    <a href={entry.url} rel="noopener noreferrer" className="roadmap-issue-link">
      {label}
    </a>
  );
}

/** Compact row for the list view: status, title and summary on the left, follow and vote on the right. */
function EntryRow({ entry, vote, follow, showMonth }: EntryProps) {
  const fmt = useFormat();
  const tr = usePhrase();
  return (
    <li className="roadmap-row" data-status={entry.status}>
      <div className="roadmap-row-status">
        <StatusBadge tone={STATUS_TONE[entry.status]}>{tr(STATUS_LABELS[entry.status])}</StatusBadge>
      </div>
      <div className="min-w-0">
        <h4 className="roadmap-title">{entry.title}</h4>
        {entry.summary && <p className="roadmap-summary line-clamp-2">{entry.summary}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <EntryChips entry={entry} showMonth={showMonth} />
          <IssueLink entry={entry} />
          {entry.milestone?.dueOn && entry.status !== 'released' && (
            <span className="text-xs text-sand-400" title={tr('Milestone due date set by the maintainers')}>
              <Phrase>{'Due'}</Phrase> {formatDate(entry.milestone.dueOn, fmt.locale)}
            </span>
          )}
        </div>
      </div>
      <div className="roadmap-row-actions">
        <FollowControl entry={entry} follow={follow} />
        <VoteControl entry={entry} vote={vote} />
      </div>
    </li>
  );
}

/** Card for the cards view. */
function EntryCard({ entry, vote, follow, showMonth }: EntryProps) {
  const tr = usePhrase();
  return (
    <li>
      <Card as="article" className="ui-card roadmap-card" data-status={entry.status}>
        <div className="flex items-start justify-between gap-3">
          <StatusBadge tone={STATUS_TONE[entry.status]}>{tr(STATUS_LABELS[entry.status])}</StatusBadge>
          <IssueLink entry={entry} />
        </div>
        <h4 className="roadmap-title">{entry.title}</h4>
        {entry.summary && <p className="roadmap-summary line-clamp-4">{entry.summary}</p>}
        <EntryChips entry={entry} showMonth={showMonth} />
        <div className="mt-auto flex items-center justify-end gap-2 pt-1">
          <FollowControl entry={entry} follow={follow} />
          <VoteControl entry={entry} vote={vote} />
        </div>
      </Card>
    </li>
  );
}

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

function useGroupLabel() {
  const tr = usePhrase();
  return (key: RoadmapGroupKey) =>
    key === RELEASED_GROUP ? tr('Released') : key === UNSCHEDULED_GROUP ? tr('Not scheduled yet') : quarterLabel(key);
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
  const groupLabel = useGroupLabel();
  const [view, setView] = useState<RoadmapView>(initialView);
  const update = (patch: Partial<RoadmapView>) => setView((previous) => ({ ...previous, ...patch }));
  // Sections the reader opened or closed, and how many rows each one shows.
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [shown, setShown] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());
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
  useEffect(() => setShown({}), [view]);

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
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const entries = useMemo(() => reading.data?.roadmap.entries ?? [], [reading.data]);
  const voteCounts = votes?.counts;
  // Every section that exists, with counts under the current filters (but any section and status).
  const overview = useMemo(() => {
    const all = groupRoadmap(entries);
    const matching = filterView(entries, { ...view, group: null, month: null, status: null });
    const counts = new Map(groupRoadmap(matching).map((group) => [group.key, group]));
    return all.map((group) => ({
      key: group.key,
      total: counts.get(group.key)?.entries.length ?? 0,
      counts: counts.get(group.key)?.counts ?? statusCounts([]),
    }));
  }, [entries, view]);
  const statusTotals = useMemo(() => statusCounts(filterView(entries, { ...view, status: null })), [entries, view]);
  const visible = useMemo(
    () => sortRoadmap(filterView(entries, view), view.sort, voteCounts),
    [entries, view, voteCounts],
  );
  const sections = useMemo(() => groupRoadmap(visible), [visible]);
  const areaOptions = useMemo(() => areaList(entries), [entries]);
  const monthOptions = useMemo(
    () =>
      view.group && /Q/.test(view.group)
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
    [entries, view.group],
  );
  const upcoming = useMemo(() => milestones(entries), [entries]);

  if (!reading.data) {
    return reading.loading ? (
      <StatePanel kind="loading" title="Loading the roadmap…" />
    ) : (
      <StatePanel kind="error" title="The roadmap is unavailable right now" onRetry={reading.retry}>
        <Phrase>
          {'GitHub could not be reached and no earlier copy is stored yet. Nothing is shown rather than guessed.'}
        </Phrase>
      </StatePanel>
    );
  }
  const freshness = reading.data.freshness;
  const minutes = Math.max(0, Math.round((now - freshness.fetchedAt) / 60_000));
  const totalAll = overview.reduce((sum, group) => sum + group.total, 0);
  const activeAll = overview.reduce((sum, group) => sum + group.counts['in-progress'] + group.counts.testing, 0);
  const releasedAll = overview.reduce((sum, group) => sum + group.counts.released, 0);
  const filtered =
    view.query.trim() !== '' ||
    Boolean(view.status || view.category || view.priority || view.kind || view.area || view.month);
  const single = Boolean(view.group);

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
          <Item key={entry.id} entry={entry} vote={voteFor(entry)} follow={followFor(entry)} showMonth={showMonth} />
        ))}
      </ul>
    );
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/roadmap${viewToQuery(view)}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard access was refused; nothing to do. */
    }
  };

  return (
    <div className="roadmap-board grid gap-6">
      <p className="flex flex-wrap items-center gap-3 text-sm text-sand-300" aria-live="polite">
        <StatusBadge tone={freshness.refreshFailed ? 'warning' : 'success'}>
          {freshness.refreshFailed ? <Phrase>{'Cached copy'}</Phrase> : <Phrase>{'Synced from GitHub'}</Phrase>}
        </StatusBadge>
        <span title={fmt.dateTime(freshness.fetchedAt)}>
          <Phrase>{'Last updated'}</Phrase>{' '}
          {minutes < 1 ? <Phrase>{'less than a minute'}</Phrase> : `${minutes} minute${minutes === 1 ? '' : 's'}`}{' '}
          <Phrase>{'ago'}</Phrase>
          {freshness.refreshFailed ? (
            <Phrase>{'. GitHub is unreachable, so the last good copy is shown.'}</Phrase>
          ) : (
            '.'
          )}
        </span>
      </p>

      <section aria-labelledby="roadmap-quarters-heading">
        <h2 id="roadmap-quarters-heading" className="sr-only">
          <Phrase>{'Plan by quarter'}</Phrase>
        </h2>
        <div className="roadmap-quarters">
          <Button
            type="button"
            className="roadmap-quarter"
            aria-pressed={view.group === null}
            onClick={() => update({ group: null, month: null })}
          >
            <span className="roadmap-quarter-name">
              <Phrase>{'Everything'}</Phrase>
            </span>
            <span className="roadmap-quarter-count">{totalAll}</span>
            <span className="roadmap-quarter-meta">
              {fill(tr('{0} in progress · {1} released'), activeAll, releasedAll)}
            </span>
          </Button>
          {overview.map((group) => (
            <Button
              key={group.key}
              type="button"
              className="roadmap-quarter"
              aria-pressed={view.group === group.key}
              onClick={() => update({ group: view.group === group.key ? null : group.key, month: null })}
            >
              <span className="roadmap-quarter-name">{groupLabel(group.key)}</span>
              <span className="roadmap-quarter-count">{group.total}</span>
              <ProgressBar counts={group.counts} total={group.total} />
              <span className="roadmap-quarter-meta">
                {group.key === RELEASED_GROUP
                  ? tr('Shipped before quarter planning')
                  : fill(
                      tr('{0}% done · {1} in progress'),
                      percentDone(group.counts, group.total),
                      group.counts['in-progress'] + group.counts.testing,
                    )}
              </span>
            </Button>
          ))}
        </div>
      </section>

      {upcoming.length > 0 && (
        <section aria-labelledby="milestones-heading">
          <h2 id="milestones-heading" className="mb-3 text-lg">
            <Phrase>{'Upcoming milestones'}</Phrase>
          </h2>
          <ul className="flex flex-wrap gap-3">
            {upcoming.map((milestone) => (
              <li key={milestone.version} className="roadmap-chip text-sm">
                <span className="font-semibold text-spice-300">v{milestone.version}</span>
                <span className="text-sand-300">
                  {' '}
                  · {milestone.count} {milestone.count === 1 ? <Phrase>{'item'}</Phrase> : <Phrase>{'items'}</Phrase>}
                  {milestone.dueOn ? ` · due ${formatDate(milestone.dueOn, fmt.locale)}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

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
          <div className="roadmap-segmented" role="group" aria-label={tr('Layout')}>
            {(['list', 'cards'] as const).map((layout) => (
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
        </div>

        <div className="roadmap-status-chips" role="group" aria-label={tr('Status')}>
          <Button type="button" aria-pressed={view.status === null} onClick={() => update({ status: null })}>
            <Phrase>{'All statuses'}</Phrase>
            <span>{STATUS_ORDER.reduce((sum, status) => sum + statusTotals[status], 0)}</span>
          </Button>
          {STATUS_ORDER.map((status) => (
            <Button
              key={status}
              type="button"
              data-status={status}
              aria-pressed={view.status === status}
              onClick={() => update({ status: view.status === status ? null : status })}
            >
              <span className="roadmap-status-dot" aria-hidden="true" />
              {tr(STATUS_LABELS[status])}
              <span>{statusTotals[status]}</span>
            </Button>
          ))}
        </div>

        <div className="roadmap-filter-grid">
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
          <Field label={tr('Target month')}>
            <select
              className={inputClass}
              value={view.month ?? ''}
              disabled={!monthOptions.length}
              title={monthOptions.length ? undefined : tr('Pick a quarter first')}
              onChange={(event) => update({ month: event.target.value || null })}
            >
              <option value="">{monthOptions.length ? tr('All months') : tr('Pick a quarter first')}</option>
              {monthOptions.map((month) => (
                <option key={month} value={month}>
                  {formatTarget(monthTarget(month), locale, 'long')}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="roadmap-toolbar-foot">
          <p className="text-sm text-sand-300" aria-live="polite">
            {fill(tr('Showing {0} of {1} entries'), visible.length, entries.length)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {(filtered || view.group) && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setView({ ...DEFAULT_VIEW, layout: view.layout, sort: view.sort })}
              >
                <Phrase>{'Clear filters'}</Phrase>
              </Button>
            )}
            <Button type="button" variant="ghost" onClick={() => void copyLink()}>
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
            <Phrase>{'Clear a filter to see more.'}</Phrase>
          ) : (
            <Phrase>{'Approved items appear here as soon as the maintainers add them on GitHub.'}</Phrase>
          )}
        </StatePanel>
      ) : (
        sections.map((section) => {
          const id = `roadmap-section-${section.key}`;
          // Released work starts folded on the overview; everything else starts open.
          const closed = collapsed[section.key] ?? (!single && section.key === RELEASED_GROUP);
          const limit = shown[section.key] ?? (single ? PAGE_ROWS : PREVIEW_ROWS);
          const rows = section.entries.slice(0, limit);
          const left = section.entries.length - rows.length;
          const byMonth = single && view.sort === 'plan' && !view.month && /Q/.test(section.key);
          return (
            <section key={section.key} className="roadmap-section" aria-labelledby={`${id}-heading`}>
              <h3 id={`${id}-heading`} className="roadmap-section-heading">
                <Button
                  type="button"
                  aria-expanded={!closed}
                  aria-controls={id}
                  onClick={() => setCollapsed((previous) => ({ ...previous, [section.key]: !closed }))}
                >
                  <span className="roadmap-chevron" aria-hidden="true" data-open={!closed} />
                  <span className="roadmap-section-name">{groupLabel(section.key)}</span>
                  <span className="roadmap-section-count">
                    {section.entries.length}{' '}
                    {section.entries.length === 1 ? <Phrase>{'item'}</Phrase> : <Phrase>{'items'}</Phrase>}
                  </span>
                  {section.key !== RELEASED_GROUP && (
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
    </div>
  );
}
