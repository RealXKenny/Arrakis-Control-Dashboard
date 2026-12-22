'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { StatusBadge } from '../../../components/ui/status-badge';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { adminFetch, adminInputClass } from '../../admin/components/admin-client';
import {
  INCIDENT_HISTORY_DAYS,
  INCIDENT_IMPACTS,
  INCIDENT_LIMITS,
  INCIDENT_STATES,
  type Incident,
  type IncidentImpact,
  type IncidentState,
} from '../incidents';

type View = { revision: string | null; open: Incident[]; history: Incident[] };
const REFRESH_MS = 60_000;

const IMPACT_TONE: Record<IncidentImpact, 'warning' | 'danger' | 'info'> = {
  minor: 'info',
  major: 'warning',
  critical: 'danger',
};

function StateName({ state }: { state: IncidentState }) {
  if (state === 'investigating') return <Phrase>{'Investigating'}</Phrase>;
  if (state === 'identified') return <Phrase>{'Identified'}</Phrase>;
  if (state === 'monitoring') return <Phrase>{'Monitoring'}</Phrase>;
  return <Phrase>{'Resolved'}</Phrase>;
}

function ImpactName({ impact }: { impact: IncidentImpact }) {
  if (impact === 'minor') return <Phrase>{'Minor impact'}</Phrase>;
  if (impact === 'major') return <Phrase>{'Major impact'}</Phrase>;
  return <Phrase>{'Critical impact'}</Phrase>;
}

/** Shared data hook: reads while the page is visible, once a minute, and keeps the last good reading on failure. */
function useIncidents() {
  const [view, setView] = useState<View | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    const result = await adminFetch<View>('/api/v2/status/incidents');
    if (result.ok) {
      setView(result.data);
      setFailed(false);
    } else setFailed(true);
  }, []);
  useEffect(() => {
    void load();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);
  return { view, setView, failed, reload: load };
}

function UpdateList({ incident }: { incident: Incident }) {
  return (
    <ol className="mt-3 grid gap-2 border-l border-sand-200/10 pl-3 text-sm">
      {incident.updates.map((update) => (
        <li key={update.id}>
          <p className="text-xs text-sand-500">
            <span className="font-semibold text-sand-300">
              <StateName state={update.state} />
            </span>{' '}
            · <LocalTime value={update.at} />
          </p>
          <p className="whitespace-pre-wrap break-words text-sand-200">{update.message}</p>
        </li>
      ))}
    </ol>
  );
}

/** Staff form that posts an update (or resolves) on one open incident. */
function UpdateForm({
  incident,
  revision,
  canRemove,
  onSaved,
}: {
  incident: Incident;
  revision: string | null;
  canRemove: boolean;
  onSaved: (view: View) => void;
}) {
  const tr = usePhrase();
  const [state, setState] = useState<IncidentState>(incident.state);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function send(body: Record<string, unknown>) {
    setBusy(true);
    setError('');
    const result = await adminFetch<View>('/api/v2/status/incidents', { revision, id: incident.id, ...body });
    setBusy(false);
    if (result.ok === false) setError(result.error);
    else {
      setMessage('');
      onSaved(result.data);
    }
  }
  return (
    <form
      className="mt-3 grid gap-2"
      aria-label={tr('Post an incident update')}
      onSubmit={(event) => {
        event.preventDefault();
        void send({ action: 'update', state, message });
      }}
    >
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-sm">
          <span>
            <Phrase>{'New state'}</Phrase>
          </span>
          <select
            className={adminInputClass}
            value={state}
            onChange={(event) => setState(event.target.value as IncidentState)}
          >
            {INCIDENT_STATES.map((value) => (
              <option key={value} value={value}>
                {tr(value[0]!.toUpperCase() + value.slice(1))}
              </option>
            ))}
          </select>
        </label>
        <label className="grid min-w-64 flex-1 gap-1 text-sm">
          <span>
            <Phrase>{'Update'}</Phrase>
          </span>
          <textarea
            className={adminInputClass}
            value={message}
            required
            minLength={3}
            maxLength={INCIDENT_LIMITS.message}
            rows={2}
            onChange={(event) => setMessage(event.target.value)}
          />
        </label>
        <Button type="submit" disabled={busy || message.trim().length < 3}>
          <Phrase>{'Post update'}</Phrase>
        </Button>
        {canRemove && (
          <Button type="button" variant="ghost" disabled={busy} onClick={() => void send({ action: 'remove' })}>
            <Phrase>{'Remove'}</Phrase>
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
    </form>
  );
}

/** Staff form that opens a new incident. */
function OpenForm({ revision, onSaved }: { revision: string | null; onSaved: (view: View) => void }) {
  const tr = usePhrase();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [impact, setImpact] = useState<IncidentImpact>('minor');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!open)
    return (
      <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
        <Phrase>{'Post an incident'}</Phrase>
      </Button>
    );
  return (
    <form
      className="grid gap-2"
      aria-label={tr('Post an incident')}
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        const result = await adminFetch<View>('/api/v2/status/incidents', {
          action: 'open',
          revision,
          title,
          impact,
          state: 'investigating',
          message,
        });
        setBusy(false);
        if (result.ok === false) setError(result.error);
        else {
          setTitle('');
          setMessage('');
          setOpen(false);
          onSaved(result.data);
        }
      }}
    >
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid min-w-64 flex-1 gap-1 text-sm">
          <span>
            <Phrase>{'Title'}</Phrase>
          </span>
          <input
            className={adminInputClass}
            value={title}
            required
            minLength={3}
            maxLength={INCIDENT_LIMITS.title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>
            <Phrase>{'Impact'}</Phrase>
          </span>
          <select
            className={adminInputClass}
            value={impact}
            onChange={(event) => setImpact(event.target.value as IncidentImpact)}
          >
            {INCIDENT_IMPACTS.map((value) => (
              <option key={value} value={value}>
                {tr(`${value[0]!.toUpperCase()}${value.slice(1)} impact`)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        <span>
          <Phrase>{'What is happening'}</Phrase>
        </span>
        <textarea
          className={adminInputClass}
          value={message}
          required
          minLength={3}
          maxLength={INCIDENT_LIMITS.message}
          rows={3}
          onChange={(event) => setMessage(event.target.value)}
        />
      </label>
      <div className="flex gap-2">
        <Button type="submit" disabled={busy || title.trim().length < 3 || message.trim().length < 3}>
          <Phrase>{'Post incident'}</Phrase>
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          <Phrase>{'Cancel'}</Phrase>
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
    </form>
  );
}

/**
 * Open incidents (#156), shown above the service cards. Members see the incidents; staff (moderator+, re-checked by
 * the API on every post) also get the forms. `canManage`/`canRemove` only decide which forms show.
 */
export function OpenIncidents({ canManage, canRemove }: { canManage: boolean; canRemove: boolean }) {
  const tr = usePhrase();
  const { view, setView, failed } = useIncidents();
  if (!view && !canManage) return null;
  const open = view?.open ?? [];
  if (!open.length && !canManage && !failed) return null;
  return (
    <Card as="section" className="panel mb-6 p-6" aria-label={tr('Current incidents')} data-incidents="open">
      <h2 className="text-lg">
        <Phrase>{'Current incidents'}</Phrase>
      </h2>
      {failed && (
        <p role="alert" className="mt-2 text-sm text-status-warn">
          <Phrase>{'Incidents could not be loaded. Showing the last reading.'}</Phrase>
        </p>
      )}
      {!view && !failed && (
        <p className="mt-2 text-sm text-sand-400">
          <Phrase>{'Checking incidents…'}</Phrase>
        </p>
      )}
      {view && !open.length && (
        <p className="mt-2 text-sm text-sand-400">
          <Phrase>{'No open incidents.'}</Phrase>
        </p>
      )}
      <ul className="mt-3 grid gap-4">
        {open.map((incident) => (
          <li
            key={incident.id}
            className="rounded-xl border border-sand-200/10 p-4"
            data-incident={incident.id}
            data-state={incident.state}
          >
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-sand-100">{incident.title}</h3>
              <StatusBadge tone={IMPACT_TONE[incident.impact]}>
                <ImpactName impact={incident.impact} />
              </StatusBadge>
              <span className="text-xs text-sand-500">
                <Phrase>{'Started'}</Phrase> <LocalTime value={incident.createdAt} />
              </span>
            </div>
            <UpdateList incident={incident} />
            {canManage && view && (
              <UpdateForm incident={incident} revision={view.revision} canRemove={canRemove} onSaved={setView} />
            )}
          </li>
        ))}
      </ul>
      {canManage && view && (
        <div className="mt-4">
          <OpenForm revision={view.revision} onSaved={setView} />
        </div>
      )}
    </Card>
  );
}

/** Resolved incidents from the last 90 days, newest first, below the service cards. */
export function IncidentHistory() {
  const tr = usePhrase();
  const { view } = useIncidents();
  if (!view) return null;
  return (
    <Card as="section" className="panel mb-6 p-6" aria-label={tr('Past incidents')} data-incidents="history">
      <h2 className="text-lg">
        <Phrase>{'Past incidents'}</Phrase>
      </h2>
      <p className="mt-1 text-sm text-sand-400">
        {tr('Resolved incidents from the last {days} days.').replace('{days}', String(INCIDENT_HISTORY_DAYS))}
      </p>
      {!view.history.length ? (
        <p className="mt-2 text-sm text-sand-400">
          <Phrase>{'No incidents in this period.'}</Phrase>
        </p>
      ) : (
        <ul className="mt-3 grid gap-3">
          {view.history.map((incident) => (
            <li key={incident.id} data-incident={incident.id}>
              <details>
                <summary className="cursor-pointer text-sm">
                  <span className="font-semibold text-sand-100">{incident.title}</span>{' '}
                  <span className="text-sand-500">
                    · <ImpactName impact={incident.impact} /> · <Phrase>{'Resolved'}</Phrase>{' '}
                    {incident.resolvedAt && <LocalTime value={incident.resolvedAt} />}
                  </span>
                </summary>
                <UpdateList incident={incident} />
              </details>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
