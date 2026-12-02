'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useState } from 'react';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import type { IncidentTimelineData } from '../incidents';

export function IncidentTimelineView({ data }: { data: IncidentTimelineData }) {
  const tr = usePhrase();
  const [kind, setKind] = useState('all');
  const [state, setState] = useState('all');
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
            onChange={(event) => setKind(event.target.value)}
            className="min-h-11 border border-sand-200/20 bg-obsidian-900 px-3 text-sand-100"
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
            onChange={(event) => setState(event.target.value)}
            className="min-h-11 border border-sand-200/20 bg-obsidian-900 px-3 text-sand-100"
          >
            <option value="all">{tr('All states')}</option>
            <option value="degraded">{tr('Degraded')}</option>
            <option value="outage">{tr('Outage')}</option>
            <option value="unavailable">{tr('Unavailable')}</option>
          </select>
        </label>
      </div>
      {entries.length ? (
        <ul className="space-y-4">
          {entries.map((entry) => (
            <li key={`${entry.kind}:${entry.id}`} className="border-l-2 border-spice-500/50 pl-3 text-sm">
              {entry.kind === 'restart' ? (
                <>
                  <strong>
                    <Phrase>{'Verified restart —'}</Phrase>{' '}
                    {entry.result === 'Succeeded' ? <Phrase>{'completed'}</Phrase> : <Phrase>{'failed'}</Phrase>}
                  </strong>
                  <p>
                    {entry.target}
                    <Phrase>{'; finished'}</Phrase> <LocalTime value={entry.finishedAt} />
                    <Phrase>{'; duration'}</Phrase> {Math.round(entry.durationSeconds)} seconds.
                  </p>
                </>
              ) : (
                <>
                  <strong>
                    <Phrase>{'Observed'}</Phrase> {entry.state}
                  </strong>
                  <p>
                    <Phrase>{'Started'}</Phrase> <LocalTime value={entry.startedAt} />
                    <Phrase>{'; duration'}</Phrase> {Math.round(entry.durationSeconds)} <Phrase>{'seconds'}</Phrase>
                    {entry.ongoing ? ' and still covered by recent observations.' : '.'}
                  </p>
                  {entry.recoveredAt ? (
                    <p>
                      <Phrase>{'Healthy reading recovered the observation at'}</Phrase>{' '}
                      <LocalTime value={entry.recoveredAt} />.
                    </p>
                  ) : (
                    !entry.ongoing && (
                      <p>
                        <Phrase>{'Recovery is not established by the available readings.'}</Phrase>
                      </p>
                    )
                  )}
                  <p className="text-sand-400">
                    <Phrase>{'Affected map detail:'}</Phrase>{' '}
                    {entry.affectedServices.length ? (
                      entry.affectedServices.join(', ')
                    ) : (
                      <Phrase>{'not reported'}</Phrase>
                    )}
                    .
                  </p>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm">
          <Phrase>{'No health episodes or restart records match this view.'}</Phrase>
        </p>
      )}
    </Card>
  );
}
