'use client';
import { Phrase, useLocale, usePhrase } from '../../../lib/i18n/context';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Field, inputClass } from '../../../components/ui/form-controls';
import { StatePanel } from '../../../components/ui/state-panel';
import { StatusBadge } from '../../../components/ui/status-badge';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import {
  CATEGORY_LABELS,
  KIND_LABELS,
  PRIORITY_LABELS,
  PRIORITY_ORDER,
  STATUS_LABELS,
  STATUS_ORDER,
  filterRoadmap,
  milestones,
  targetMonthKey,
  targetQuarters,
  type RoadmapCategory,
  type RoadmapEntry,
  type RoadmapPriority,
  type RoadmapResponse,
  type RoadmapStatus,
  type RoadmapTarget,
} from '../model';

const STATUS_TONE: Record<RoadmapStatus, 'success' | 'warning' | 'danger' | 'neutral'> = {
  planned: 'neutral',
  'in-progress': 'warning',
  testing: 'warning',
  released: 'success',
};

const PRIORITY_CLASS: Record<RoadmapPriority, string> = {
  high: 'border-status-danger/50 text-status-danger',
  medium: 'border-spice-400/50 text-spice-300',
  low: 'border-sand-200/15 text-sand-400',
};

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

/** "Q1 2027" from "2027-Q1". */
const quarterLabel = (key: string) => key.split('-').reverse().join(' ');

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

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
        className="font-mono text-sand-400"
      >
        ▲ {label}
      </span>
    );
  return (
    <Button
      type="button"
      aria-pressed={vote.voted}
      disabled={vote.busy}
      onClick={vote.onToggle}
      aria-label={`${vote.voted ? 'Remove your vote for' : 'Vote for'} ${entry.title} (${label})`}
      className={`min-h-9 rounded-xl border px-3 font-mono text-xs disabled:opacity-50 ${
        vote.voted
          ? 'border-spice-400 bg-spice-500/15 text-spice-300'
          : 'border-sand-200/20 text-sand-300 hover:border-spice-400 hover:text-spice-300'
      }`}
    >
      ▲ {label}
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
      className={`min-h-9 rounded-xl border px-3 text-xs disabled:opacity-50 ${
        follow.following
          ? 'border-ibad-400 bg-ibad-500/15 text-ibad-300'
          : 'border-sand-200/20 text-sand-300 hover:border-spice-400 hover:text-spice-300'
      }`}
    >
      {follow.following ? <Phrase>{'Following'}</Phrase> : <Phrase>{'Follow'}</Phrase>}
    </Button>
  );
}

function EntryCard({
  entry,
  vote = null,
  follow = null,
}: {
  entry: RoadmapEntry;
  vote?: VoteProps | null;
  follow?: FollowProps | null;
}) {
  const tr = usePhrase();
  const locale = useLocale();
  return (
    <Card as="article" className="ui-card flex h-full flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <StatusBadge tone={STATUS_TONE[entry.status]}>{tr(STATUS_LABELS[entry.status])}</StatusBadge>
        <span className="rounded-xl border border-sand-200/15 px-2 py-0.5 font-mono uppercase tracking-widest text-sand-400">
          {tr(CATEGORY_LABELS[entry.category])}
        </span>
        {entry.kind && (
          <span className="rounded-xl border border-sand-200/15 px-2 py-0.5 font-mono uppercase tracking-widest text-sand-400">
            {tr(KIND_LABELS[entry.kind])}
          </span>
        )}
        {entry.priority && entry.status !== 'released' && (
          <span
            className={`rounded-xl border px-2 py-0.5 font-mono uppercase tracking-widest ${PRIORITY_CLASS[entry.priority]}`}
          >
            {tr(PRIORITY_LABELS[entry.priority])}
          </span>
        )}
        {entry.target && entry.status !== 'released' && (
          <span
            className="rounded-xl border border-sand-200/15 px-2 py-0.5 font-mono uppercase tracking-widest text-sand-300"
            title={tr('Planned target month')}
          >
            {formatTarget(entry.target, locale)}
          </span>
        )}
        {entry.targetVersion && (
          <span className="font-mono text-spice-300" title={tr('Confirmed target version')}>
            v{entry.targetVersion}
          </span>
        )}
      </div>
      <h3 className="text-base font-semibold text-sand-50">{entry.title}</h3>
      {entry.summary && <p className="text-sm leading-relaxed text-sand-300">{entry.summary}</p>}
      <p className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-sand-500">
        <a
          href={entry.url}
          rel="noopener noreferrer"
          className="text-sand-300 underline decoration-sand-500 underline-offset-4 hover:text-spice-300"
        >
          {entry.repository.split('/')[1]} #{entry.number}
        </a>
        {entry.milestone?.dueOn && entry.status !== 'released' && (
          <span title={tr('Milestone due date set by the maintainers')}>
            <Phrase>{'Due'}</Phrase> {formatDate(entry.milestone.dueOn)}
          </span>
        )}
        <span className="flex items-center gap-2">
          <FollowControl entry={entry} follow={follow} />
          <VoteControl entry={entry} vote={vote} />
        </span>
      </p>
    </Card>
  );
}

export function RoadmapBoard({ initial }: { initial: RoadmapResponse | null }) {
  const tr = usePhrase();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<RoadmapStatus | null>(null);
  const [category, setCategory] = useState<RoadmapCategory | null>(null);
  const [priority, setPriority] = useState<RoadmapPriority | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const locale = useLocale();
  const [now, setNow] = useState(() => Date.now());
  const [votes, setVotes] = useState<Votes | null>(null);
  const [voting, setVoting] = useState<string | null>(null);
  const [voteError, setVoteError] = useState('');
  const [following, setFollowing] = useState<string[] | null>(null);
  const [followBusy, setFollowBusy] = useState(false);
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
  const visible = useMemo(
    () => filterRoadmap(entries, { query, status, category, priority, target }),
    [entries, query, status, category, priority, target],
  );
  const quarters = useMemo(() => targetQuarters(entries), [entries]);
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
  const counts = Object.fromEntries(
    STATUS_ORDER.map((value) => [value, entries.filter((entry) => entry.status === value).length]),
  ) as Record<RoadmapStatus, number>;

  return (
    <div className="grid gap-6">
      <p className="flex flex-wrap items-center gap-3 text-xs text-sand-400" aria-live="polite">
        <StatusBadge tone={freshness.refreshFailed ? 'warning' : 'success'}>
          {freshness.refreshFailed ? <Phrase>{'Cached copy'}</Phrase> : <Phrase>{'Synced from GitHub'}</Phrase>}
        </StatusBadge>
        <span title={new Date(freshness.fetchedAt).toLocaleString()}>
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

      <section aria-label={tr('Progress summary')} className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {STATUS_ORDER.map((value) => (
          <Card as="div" key={value} className="ui-card p-4">
            <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
              {tr(STATUS_LABELS[value])}
            </p>
            <p className="mt-1 text-2xl font-semibold text-sand-50">{counts[value]}</p>
          </Card>
        ))}
      </section>

      {upcoming.length > 0 && (
        <section aria-labelledby="milestones-heading">
          <h2 id="milestones-heading" className="mb-3 text-lg">
            <Phrase>{'Upcoming milestones'}</Phrase>
          </h2>
          <ul className="flex flex-wrap gap-3">
            {upcoming.map((milestone) => (
              <li key={milestone.version} className="rounded-xl border border-sand-200/15 px-3 py-2 text-sm">
                <span className="font-mono text-spice-300">v{milestone.version}</span>
                <span className="text-sand-400">
                  {' '}
                  · {milestone.count} {milestone.count === 1 ? <Phrase>{'item'}</Phrase> : <Phrase>{'items'}</Phrase>}
                  {milestone.dueOn ? ` · due ${formatDate(milestone.dueOn)}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Card
        as="section"
        className={`ui-card grid gap-4 p-4 sm:grid-cols-2 ${quarters.length ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}
        aria-label={tr('Filters')}
      >
        <Field label={tr('Search')}>
          <input
            type="search"
            className={inputClass}
            value={query}
            maxLength={64}
            placeholder={tr('Feature or version')}
            onChange={(event) => setQuery(event.target.value)}
          />
        </Field>
        <Field label={tr('Status')}>
          <select
            className={inputClass}
            value={status ?? ''}
            onChange={(event) => setStatus((event.target.value || null) as RoadmapStatus | null)}
          >
            <option value="">{tr('All statuses')}</option>
            {STATUS_ORDER.map((value) => (
              <option key={value} value={value}>
                {tr(STATUS_LABELS[value])}
              </option>
            ))}
          </select>
        </Field>
        <Field label={tr('Category')}>
          <select
            className={inputClass}
            value={category ?? ''}
            onChange={(event) => setCategory((event.target.value || null) as RoadmapCategory | null)}
          >
            <option value="">{tr('All categories')}</option>
            {(Object.keys(CATEGORY_LABELS) as RoadmapCategory[]).map((value) => (
              <option key={value} value={value}>
                {tr(CATEGORY_LABELS[value])}
              </option>
            ))}
          </select>
        </Field>
        <Field label={tr('Priority')}>
          <select
            className={inputClass}
            value={priority ?? ''}
            onChange={(event) => setPriority((event.target.value || null) as RoadmapPriority | null)}
          >
            <option value="">{tr('All priorities')}</option>
            {PRIORITY_ORDER.map((value) => (
              <option key={value} value={value}>
                {tr(PRIORITY_LABELS[value])}
              </option>
            ))}
          </select>
        </Field>
        {quarters.length > 0 && (
          <Field label={tr('Target month')}>
            <select
              className={inputClass}
              value={target ?? ''}
              onChange={(event) => setTarget(event.target.value || null)}
            >
              <option value="">{tr('All months')}</option>
              {quarters.map(({ quarter, months }) => (
                <optgroup key={quarter} label={quarterLabel(quarter)}>
                  <option value={quarter}>{quarterLabel(quarter)}</option>
                  {months.map((month) => (
                    <option key={targetMonthKey(month)} value={targetMonthKey(month)}>
                      {formatTarget(month, locale, 'long')}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>
        )}
      </Card>

      {visible.length === 0 ? (
        <StatePanel title={entries.length ? 'No roadmap entries match these filters' : 'No roadmap entries yet'}>
          {entries.length ? (
            <Phrase>{'Clear a filter to see more.'}</Phrase>
          ) : (
            <Phrase>{'Approved items appear here as soon as the maintainers add them on GitHub.'}</Phrase>
          )}
        </StatePanel>
      ) : (
        <>
          {voteError && (
            <p role="alert" className="mb-3 text-sm text-status-danger">
              {voteError}
            </p>
          )}
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((entry) => (
              <li key={entry.id}>
                <EntryCard
                  entry={entry}
                  vote={
                    votes && {
                      count: votes.counts[entry.id] ?? 0,
                      voted: votes.mine.includes(entry.id),
                      signedIn: votes.signedIn,
                      busy: voting !== null,
                      onToggle: () => void toggleVote(entry),
                    }
                  }
                  follow={
                    following && {
                      following: following.includes(entry.id),
                      busy: followBusy,
                      onToggle: () => void toggleFollow(entry),
                    }
                  }
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
