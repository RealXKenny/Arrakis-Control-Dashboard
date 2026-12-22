'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { formatDateTimeIn } from '../../../lib/i18n/format';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { EVENT_STATUS_LABELS, type CommunityEvent } from '../../events/contracts';
import { SERIES_EVERY_LABELS, type SeriesEvery, type SeriesScope } from '../../events/series';
import { AdminEventAttendance } from './admin-event-attendance';
import { AdminEventResults } from './admin-event-results';
import { adminFetch, adminInputClass, type AdminResult } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

type StaffEvent = CommunityEvent & {
  registered: number | null;
  waiting: number | null;
  attended: number | null;
  paid: number | null;
};
type Draft = {
  title: string;
  summary: string;
  description: string;
  rules: string;
  participation: string;
  prizeSolaris: string;
  prizeItems: string;
  attendeeSolaris: string;
  startsAt: string;
  endsAt: string;
  status: CommunityEvent['status'];
  visibility: CommunityEvent['visibility'];
  featured: boolean;
  /** Repeating events (#205): '' = does not repeat. */
  every: '' | SeriesEvery;
  /** Last day of the series as `YYYY-MM-DD` (a UTC day), '' = no last day. */
  until: string;
  /** For a date of a series: which dates the save or delete applies to. */
  scope: SeriesScope;
};
type StepUp = 'verify-code' | 'enrol' | 'sign-in-again';

const EMPTY: Draft = {
  title: '',
  summary: '',
  description: '',
  rules: '',
  participation: '',
  prizeSolaris: '0',
  prizeItems: '',
  attendeeSolaris: '0',
  startsAt: '',
  endsAt: '',
  status: 'upcoming',
  visibility: 'draft',
  featured: false,
  every: '',
  until: '',
  scope: 'one',
};
const STATUSES = Object.keys(EVENT_STATUS_LABELS) as CommunityEvent['status'][];

/** ISO time -> the value a `datetime-local` input shows in the viewer's own timezone. */
function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
const fromLocalInput = (value: string) => (value ? new Date(value).toISOString() : null);
const whole = (value: string) => (/^\d+$/.test(value.trim()) ? Number(value.trim()) : NaN);

function draftOf(event: CommunityEvent): Draft {
  return {
    title: event.title,
    summary: event.summary,
    description: event.description,
    rules: event.rules,
    participation: event.participation,
    prizeSolaris: String(event.prizeSolaris),
    prizeItems: event.prizeItems,
    attendeeSolaris: String(event.attendeeSolaris),
    startsAt: toLocalInput(event.startsAt),
    endsAt: toLocalInput(event.endsAt),
    status: event.status,
    visibility: event.visibility,
    featured: event.featured,
    every: event.series?.every ?? '',
    until: event.series?.until?.slice(0, 10) ?? '',
    scope: 'one',
  };
}

/** The `repeat` field of a save: left out, a rule, or `null` (stop repeating after this date). */
function repeatOf(draft: Draft, event: CommunityEvent | null) {
  const rule = draft.every ? { every: draft.every, until: draft.until ? `${draft.until}T00:00:00.000Z` : null } : null;
  if (!event?.series) return rule ? { repeat: rule } : {};
  return draft.scope === 'following' ? { repeat: rule } : {};
}

/** A new event's id: readable from its title, unique by a random tail, chosen once so a retried save never duplicates. */
function newEventId(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const tail = Math.random().toString(36).slice(2, 8).padEnd(6, '0');
  return `${slug || 'event'}-${tail}`;
}

const counted = (fmt: Formatters, value: number | null) => (value === null ? '?' : fmt.integer(value));

/** Admin -> Events: create, edit, publish and delete community events, and record attendance and pay rewards. */
export function AdminEvents({ initialEvent }: { initialEvent?: string | null }) {
  const fmt = useFormat();
  const tr = usePhrase();
  const [events, setEvents] = useState<StaffEvent[] | null>(null);
  const [bankEnabled, setBankEnabled] = useState(false);
  const [selected, setSelected] = useState<string | null>(initialEvent ?? null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [newId, setNewId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<StepUp | null>(null);
  const retry = useRef<(() => void) | null>(null);

  const load = useCallback(async () => {
    const result = await adminFetch<{ events: StaffEvent[]; bankEnabled: boolean }>('/api/v2/admin/events');
    if (result.ok === false) return setError(result.error);
    setError('');
    setEvents(result.data.events);
    setBankEnabled(result.data.bankEnabled);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const current = events?.find((event) => event.id === selected) ?? null;
  useEffect(() => {
    if (current && !draft) setDraft(draftOf(current));
  }, [current, draft]);

  function open(event: StaffEvent | null) {
    setSelected(event?.id ?? null);
    setNewId(null);
    setDraft(event ? draftOf(event) : { ...EMPTY });
    setStepUp(null);
    setMessage('');
    setError('');
  }

  function failed(result: Extract<AdminResult<unknown>, { ok: false }>, again: () => void) {
    if (result.stepUp) {
      retry.current = again;
      setStepUp(result.stepUp);
    } else setError(result.error);
    if (result.code === 'EVENT_CONFLICT') void load();
  }

  async function save() {
    if (!draft) return;
    const prizeSolaris = whole(draft.prizeSolaris);
    const attendeeSolaris = whole(draft.attendeeSolaris);
    if (Number.isNaN(prizeSolaris) || Number.isNaN(attendeeSolaris))
      return setError(tr('Solaris amounts must be whole numbers.'));
    const id = current?.id ?? newId ?? newEventId(draft.title);
    if (!current) setNewId(id);
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<{ event: CommunityEvent; events: StaffEvent[] }>('/api/v2/admin/events', {
      action: 'save',
      id,
      revision: current?.revision ?? 0,
      event: {
        title: draft.title,
        summary: draft.summary,
        description: draft.description,
        rules: draft.rules,
        participation: draft.participation,
        prizeSolaris,
        prizeItems: draft.prizeItems,
        attendeeSolaris,
        startsAt: fromLocalInput(draft.startsAt),
        endsAt: fromLocalInput(draft.endsAt),
        status: draft.status,
        visibility: draft.visibility,
        featured: draft.featured,
      },
      ...repeatOf(draft, current),
      ...(current?.series ? { scope: draft.scope } : {}),
    });
    setBusy(false);
    if (result.ok === false) return failed(result, () => void save());
    setStepUp(null);
    setEvents(result.data.events);
    setSelected(result.data.event.id);
    setNewId(null);
    setDraft(draftOf(result.data.event));
    setMessage(tr('Event saved.'));
  }

  async function remove() {
    const following = Boolean(current?.series) && draft?.scope === 'following';
    const question = following
      ? tr('Delete this date and all later dates? Dates with paid rewards are kept. This cannot be undone.')
      : tr('Delete this event? This cannot be undone.');
    if (!current || !window.confirm(question)) return;
    setBusy(true);
    setError('');
    const result = await adminFetch<{ events: StaffEvent[] }>('/api/v2/admin/events', {
      action: 'delete',
      id: current.id,
      revision: current.revision,
      ...(current.series ? { scope: following ? 'following' : 'one' } : {}),
    });
    setBusy(false);
    if (result.ok === false) return failed(result, () => void remove());
    setStepUp(null);
    setEvents(result.data.events);
    setSelected(null);
    setDraft(null);
    setMessage(tr('Event deleted.'));
  }

  const field = (key: keyof Draft) => ({
    value: String(draft?.[key] ?? ''),
    onChange: (event: { target: { value: string } }) =>
      setDraft((value) => (value ? { ...value, [key]: event.target.value } : value)),
  });

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="primary" onClick={() => open(null)}>
          <Phrase>{'New event'}</Phrase>
        </Button>
        <Button type="button" onClick={() => void load()}>
          <Phrase>{'Refresh'}</Phrase>
        </Button>
        {message && (
          <p role="status" className="text-sm text-ibad-300">
            {message}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
      {events && events.length === 0 && (
        <Card as="div" className="panel p-5 text-sm text-sand-300">
          <Phrase>{'No events yet.'}</Phrase>
        </Card>
      )}
      {events && events.length > 0 && (
        <ul className="grid gap-2" aria-label={tr('Community events')}>
          {events.map((event) => (
            <li key={event.id}>
              <Card
                as="div"
                className={`panel flex flex-wrap items-center justify-between gap-3 p-4 ${event.id === selected ? 'ring-1 ring-spice-300' : ''}`}
              >
                <div className="grid gap-1">
                  <p className="font-semibold text-sand-50">{event.title}</p>
                  <p className="text-xs text-sand-300">
                    <Phrase>{EVENT_STATUS_LABELS[event.status]}</Phrase> ·{' '}
                    {event.visibility === 'draft' ? <Phrase>{'Draft'}</Phrase> : <Phrase>{'Published'}</Phrase>} ·{' '}
                    {event.startsAt ? fmt.dateTime(event.startsAt) : <Phrase>{'No start time'}</Phrase>}
                    {event.series && (
                      <>
                        {' · '}
                        {event.series.detached ? (
                          <Phrase>{'Repeating date, changed on its own'}</Phrase>
                        ) : (
                          <Phrase>{SERIES_EVERY_LABELS[event.series.every]}</Phrase>
                        )}
                        {event.series.until &&
                          !event.series.detached &&
                          ` (${tr('Last day')} ${formatDateTimeIn(fmt.locale, event.series.until, { dateStyle: 'medium', timeZone: 'UTC' })})`}
                      </>
                    )}
                  </p>
                  <p className="text-xs text-sand-300">
                    <Phrase>{'Signed up'}</Phrase> {counted(fmt, event.registered)} · <Phrase>{'Attended'}</Phrase>{' '}
                    {counted(fmt, event.attended)} · <Phrase>{'Paid'}</Phrase> {counted(fmt, event.paid)}
                    {event.attendeeSolaris > 0 &&
                      ` · ${fmt.integer(event.attendeeSolaris)} ${tr('Solaris per attendee')}`}
                  </p>
                </div>
                <Button type="button" onClick={() => open(event)}>
                  <Phrase>{'Open'}</Phrase>
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
      {draft && (
        <Card as="div" className="panel grid gap-3 p-4">
          <h2 className="text-lg font-semibold text-sand-50">
            {current ? current.title : <Phrase>{'New event'}</Phrase>}
          </h2>
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void save();
            }}
          >
            <label className="grid gap-1 text-sm text-sand-200">
              <Phrase>{'Title'}</Phrase>
              <input className={adminInputClass} required minLength={3} maxLength={120} {...field('title')} />
            </label>
            <label className="grid gap-1 text-sm text-sand-200">
              <Phrase>{'Short description'}</Phrase>
              <input className={adminInputClass} required minLength={10} maxLength={300} {...field('summary')} />
            </label>
            <label className="grid gap-1 text-sm text-sand-200">
              <Phrase>{'Full description'}</Phrase>
              <textarea
                className={`${adminInputClass} min-h-28 py-2`}
                required
                minLength={10}
                maxLength={4000}
                {...field('description')}
              />
            </label>
            <label className="grid gap-1 text-sm text-sand-200">
              <Phrase>{'How to enter'}</Phrase>
              <textarea className={`${adminInputClass} min-h-20 py-2`} maxLength={2000} {...field('participation')} />
            </label>
            <label className="grid gap-1 text-sm text-sand-200">
              <Phrase>{'Rules'}</Phrase>
              <textarea className={`${adminInputClass} min-h-20 py-2`} maxLength={4000} {...field('rules')} />
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="grid gap-1 text-sm text-sand-200">
                <Phrase>{'Prize pool (Solaris)'}</Phrase>
                <input className={adminInputClass} inputMode="numeric" required {...field('prizeSolaris')} />
              </label>
              <label className="grid gap-1 text-sm text-sand-200">
                <Phrase>{'Solaris per attendee'}</Phrase>
                <input className={adminInputClass} inputMode="numeric" required {...field('attendeeSolaris')} />
              </label>
              <label className="grid gap-1 text-sm text-sand-200">
                <Phrase>{'Other prizes'}</Phrase>
                <input className={adminInputClass} maxLength={500} {...field('prizeItems')} />
              </label>
            </div>
            <p className="text-xs text-sand-300">
              <Phrase>
                {
                  'Solaris per attendee is paid into the player bank of each signed-up member that staff mark as attended, after the event starts. The prize pool is only shown; organizers hand it out.'
                }
              </Phrase>
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm text-sand-200">
                <Phrase>{'Starts'}</Phrase>
                <input type="datetime-local" className={adminInputClass} {...field('startsAt')} />
              </label>
              <label className="grid gap-1 text-sm text-sand-200">
                <Phrase>{'Ends'}</Phrase>
                <input type="datetime-local" className={adminInputClass} {...field('endsAt')} />
              </label>
              <label className="grid gap-1 text-sm text-sand-200">
                <Phrase>{'Status'}</Phrase>
                <select className={adminInputClass} {...field('status')}>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {tr(EVENT_STATUS_LABELS[status])}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm text-sand-200">
                <Phrase>{'Visibility'}</Phrase>
                <select className={adminInputClass} {...field('visibility')}>
                  <option value="draft">{tr('Draft')}</option>
                  <option value="published">{tr('Published')}</option>
                </select>
              </label>
            </div>
            {current?.series && (
              <fieldset className="grid gap-1 text-sm text-sand-200">
                <legend className="mb-1">
                  <Phrase>{'Apply changes to'}</Phrase>
                </legend>
                {(['one', 'following'] as const).map((scope) => (
                  <label key={scope} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="event-scope"
                      value={scope}
                      checked={draft.scope === scope}
                      onChange={() => setDraft({ ...draft, scope })}
                    />
                    {scope === 'one' ? (
                      <Phrase>{'This date only'}</Phrase>
                    ) : (
                      <Phrase>{'This and all later dates'}</Phrase>
                    )}
                  </label>
                ))}
              </fieldset>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm text-sand-200">
                <Phrase>{'Repeats'}</Phrase>
                <select
                  className={adminInputClass}
                  disabled={Boolean(current?.series) && draft.scope === 'one'}
                  {...field('every')}
                >
                  <option value="">{tr('Does not repeat')}</option>
                  <option value="week">{tr(SERIES_EVERY_LABELS.week)}</option>
                  <option value="month">{tr(SERIES_EVERY_LABELS.month)}</option>
                </select>
              </label>
              <label className="grid gap-1 text-sm text-sand-200">
                <Phrase>{'Last day (optional, ET)'}</Phrase>
                <input
                  type="date"
                  className={adminInputClass}
                  disabled={!draft.every || (Boolean(current?.series) && draft.scope === 'one')}
                  {...field('until')}
                />
              </label>
            </div>
            <p className="text-xs text-sand-300">
              <Phrase>
                {
                  'A repeating event is one event per date, each with its own sign-ups, attendance and results. Weekly dates are created about two weeks ahead and monthly dates about a month ahead. To change the rule of a repeating event, apply changes to this and all later dates.'
                }
              </Phrase>
            </p>
            <label className="flex items-center gap-2 text-sm text-sand-200">
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(event) => setDraft({ ...draft, featured: event.target.checked })}
              />
              <Phrase>{'Feature this event'}</Phrase>
            </label>
            {stepUp && (
              <StepUpPrompt
                reason={stepUp}
                onVerified={() => {
                  setStepUp(null);
                  retry.current?.();
                }}
              />
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="primary" disabled={busy}>
                {busy ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Save'}</Phrase>}
              </Button>
              {current && (
                <Button type="button" variant="ghost" disabled={busy} onClick={() => void remove()}>
                  <Phrase>{'Delete'}</Phrase>
                </Button>
              )}
            </div>
          </form>
          {current && (
            <AdminEventAttendance
              key={`${current.id}:${current.revision}`}
              eventId={current.id}
              bankEnabled={bankEnabled}
              onChanged={() => void load()}
            />
          )}
          {current && <AdminEventResults key={`results:${current.id}:${current.revision}`} eventId={current.id} />}
        </Card>
      )}
    </div>
  );
}
