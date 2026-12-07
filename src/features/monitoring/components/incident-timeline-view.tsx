'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { StatusBadge } from '../../../components/ui/status-badge';
import { formatDuration } from '../duration';
import type { IncidentTimelineData, IncidentTimelineEntry } from '../incidents';

/** Entries shown at first and added by each "Show more", so a long history stays short on a phone. */
const PAGE = 10;

const STATE_LABEL = { degraded: 'Degraded', outage: 'Outage', unavailable: 'Unavailable' } as const;

/** One compact row: what happened, when, for how long, and how it ended. */
function TimelineRow({ entry }: { entry: IncidentTimelineEntry }) {
  const tr = usePhrase();
  if (entry.kind === 'restart') {
    const ok = entry.result === 'Succeeded';
    return (
      <li className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 border-b border-sand-200/10 py-2.5 text-sm last:border-b-0">
        <StatusBadge tone={ok ? 'neutral' : 'danger'}>
          {ok ? <Phrase>{'Restart'}</Phrase> : <Phrase>{'Restart failed'}</Phrase>}
        </StatusBadge>
        <span className="min-w-0">
          <LocalTime value={entry.finishedAt} className="text-sand-100" />
          <span className="block truncate text-xs text-sand-400">{entry.target}</span>
        </span>
        <span className="font-mono text-xs text-sand-300">{formatDuration(entry.durationSeconds)}</span>
      </li>
    );
  }
  const state = STATE_LABEL[entry.state as keyof typeof STATE_LABEL] ?? entry.state;
  return (
    <li className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 border-b border-sand-200/10 py-2.5 text-sm last:border-b-0">
      <StatusBadge tone={entry.state === 'degraded' ? 'warning' : 'danger'}>{tr(state)}</StatusBadge>
      <span className="min-w-0">
        <LocalTime value={entry.startedAt} className="text-sand-100" />
        <span className="block text-xs text-sand-400">
          {entry.ongoing ? (
            <Phrase>{'Still ongoing'}</Phrase>
          ) : entry.recoveredAt ? (
            <>
              <Phrase>{'Recovered'}</Phrase> <LocalTime value={entry.recoveredAt} variant="time" />
            </>
          ) : (
            <Phrase>{'Recovery not confirmed'}</Phrase>
          )}
          {entry.affectedServices.length > 0 && ` · ${entry.affectedServices.join(', ')}`}
        </span>
      </span>
      <span className="font-mono text-xs text-sand-300">{formatDuration(entry.durationSeconds)}</span>
    </li>
  );
}

export function IncidentTimelineView({ data }: { data: IncidentTimelineData }) {
  const tr = usePhrase();
  const [kind, setKind] = useState('all');
  const [state, setState] = useState('all');
  const [shown, setShown] = useState(PAGE);
  const entries = data.entries.filter(
    (entry) =>
      (kind === 'all' || entry.kind === kind) &&
      (state === 'all' || (entry.kind === 'observation' && entry.state === state)),
  );
  return (
    <Card as="section" className="panel mb-6 p-6" aria-labelledby="incident-timeline-heading">
      <h2 id="incident-timeline-heading" className="text-lg">
        <Phrase>{'Health and restart timeline'}</Phrase>
      </h2>
      <p className="mt-2 text-sm text-sand-400">
        <Phrase>
          {
            'Health entries are bounded probe observations, not confirmed incident causes. A gap ends observation coverage; only a later healthy reading establishes recovery.'
          }
        </Phrase>
      </p>
      <div className="mt-3 space-y-1 text-sm text-sand-400" role="status">
        {!data.healthAvailable && (
          <p>
            <Phrase>{'Durable health observations are unavailable.'}</Phrase>
          </p>
        )}
        {!data.restartsAvailable && (
          <p>
            <Phrase>{'Verified restart history is unavailable.'}</Phrase>
          </p>
        )}
        <p>
          <Phrase>{'Last checked'}</Phrase> <LocalTime value={data.checkedAt} />.
        </p>
      </div>
      <div className="my-4 flex flex-wrap gap-3 text-sm">
        <label>
          <Phrase>{'Entry type'}</Phrase>{' '}
          <select
            value={kind}
            onChange={(event) => {
              setKind(event.target.value);
              setShown(PAGE);
            }}
            className="min-h-11 rounded-xl border border-sand-200/20 bg-obsidian-900 px-3 text-sand-100"
          >
            <option value="all">{tr('All entries')}</option>
            <option value="observation">{tr('Health observations')}</option>
            <option value="restart">{tr('Verified restarts')}</option>
          </select>
        </label>
        <label>
          <Phrase>{'Observed state'}</Phrase>{' '}
          <select
            value={state}
            onChange={(event) => {
              setState(event.target.value);
              setShown(PAGE);
            }}
            className="min-h-11 rounded-xl border border-sand-200/20 bg-obsidian-900 px-3 text-sand-100"
          >
            <option value="all">{tr('All states')}</option>
            <option value="degraded">{tr('Degraded')}</option>
            <option value="outage">{tr('Outage')}</option>
            <option value="unavailable">{tr('Unavailable')}</option>
          </select>
        </label>
      </div>
      {entries.length ? (
        <>
          <ul>
            {entries.slice(0, shown).map((entry) => (
              <TimelineRow key={`${entry.kind}:${entry.id}`} entry={entry} />
            ))}
          </ul>
          {entries.length > shown && (
            <Button
              type="button"
              onClick={() => setShown((count) => count + PAGE)}
              className="mt-2 min-h-11 text-sm text-spice-300 hover:text-spice-200"
            >
              <Phrase>{'Show more'}</Phrase> ({entries.length - shown})
            </Button>
          )}
        </>
      ) : (
        <p className="text-sm">
          <Phrase>{'No health episodes or restart records match this view.'}</Phrase>
        </p>
      )}
    </Card>
  );
}
