'use client';
import { Phrase, useLocale, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { StatusBadge } from '../../../components/ui/status-badge';
import { INTL_TAGS, type Locale } from '../../../lib/i18n/locales';
import {
  CATEGORY_LABELS,
  KIND_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  type RoadmapEntry,
  type RoadmapStatus,
  type RoadmapTarget,
} from '../model';

export const STATUS_TONE: Record<RoadmapStatus, 'success' | 'warning' | 'info' | 'neutral'> = {
  planned: 'neutral',
  'in-progress': 'warning',
  testing: 'info',
  released: 'success',
};

/** Area labels the page knows how to name in every language; any other area shows as written. */
export const AREA_LABELS: Record<string, string> = {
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
  accessibility: 'Accessibility',
  economy: 'Economy',
  security: 'Security',
  documentation: 'Documentation',
};

/** "Jan 2027" in the reader's language. */
export function formatTarget(target: RoadmapTarget, locale: string, month: 'short' | 'long' = 'short'): string {
  return new Date(Date.UTC(target.year, target.month - 1, 1)).toLocaleDateString(locale, {
    year: 'numeric',
    month,
    timeZone: 'UTC',
  });
}

export const monthTarget = (key: string): RoadmapTarget => ({
  year: Number(key.slice(0, 4)),
  month: Number(key.slice(5)),
});

/** "Q1 2027" from "2027-Q1". */
export const quarterLabel = (key: string) => key.split('-').reverse().join(' ');

export function formatDate(value: string, locale: Locale): string {
  return new Date(value).toLocaleDateString(INTL_TAGS[locale], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** `{0}` style values in a translated phrase. */
export const fill = (text: string, ...values: Array<string | number>) =>
  values.reduce<string>((result, value, index) => result.replace(`{${index}}`, String(value)), text);

export type VoteProps = { count: number; voted: boolean; signedIn: boolean; busy: boolean; onToggle: () => void };

export function VoteControl({ entry, vote }: { entry: RoadmapEntry; vote: VoteProps | null }) {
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

export type FollowProps = { following: boolean; busy: boolean; onToggle: () => void };

export function FollowControl({ entry, follow }: { entry: RoadmapEntry; follow: FollowProps | null }) {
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
export function EntryChips({ entry, showMonth }: { entry: RoadmapEntry; showMonth: boolean }) {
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
  onOpen: () => void;
};

/** The title is the one button that opens the details; its click area stretches over the whole row or card. */
function EntryTitle({ entry, onOpen }: { entry: RoadmapEntry; onOpen: () => void }) {
  return (
    <h4 className="roadmap-title">
      <Button type="button" className="roadmap-open" aria-haspopup="dialog" onClick={onOpen}>
        {entry.title}
      </Button>
    </h4>
  );
}

/** Compact row for the list view: status, title and summary on the left, follow and vote on the right. */
export function EntryRow({ entry, vote, follow, showMonth, onOpen }: EntryProps) {
  const tr = usePhrase();
  return (
    <li className="roadmap-row" data-status={entry.status}>
      <div className="roadmap-row-status">
        <StatusBadge tone={STATUS_TONE[entry.status]}>{tr(STATUS_LABELS[entry.status])}</StatusBadge>
      </div>
      <div className="min-w-0">
        <EntryTitle entry={entry} onOpen={onOpen} />
        {entry.summary && <p className="roadmap-summary line-clamp-2">{entry.summary}</p>}
        <div className="mt-2">
          <EntryChips entry={entry} showMonth={showMonth} />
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
export function EntryCard({ entry, vote, follow, showMonth, onOpen }: EntryProps) {
  const tr = usePhrase();
  return (
    <li>
      <Card as="article" className="ui-card roadmap-card" data-status={entry.status}>
        <StatusBadge tone={STATUS_TONE[entry.status]}>{tr(STATUS_LABELS[entry.status])}</StatusBadge>
        <EntryTitle entry={entry} onOpen={onOpen} />
        {entry.summary && <p className="roadmap-summary line-clamp-3">{entry.summary}</p>}
        <EntryChips entry={entry} showMonth={showMonth} />
        <div className="roadmap-card-actions">
          <FollowControl entry={entry} follow={follow} />
          <VoteControl entry={entry} vote={vote} />
        </div>
      </Card>
    </li>
  );
}
