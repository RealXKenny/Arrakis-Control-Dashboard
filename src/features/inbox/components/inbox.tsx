'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';

import Link from 'next/link';
import { Fragment, useEffect, useRef, useState } from 'react';
import { showUnreadBadge } from '../../../lib/ui/app-badge';
import { categoryNames, inboxCategories, inboxViewSchema, type InboxCategory, type InboxView } from '../model';
import styles from './inbox.module.css';
import {
  mutedReason,
  notificationEnvelopeSchema,
  type NotificationRecord,
  type NotificationInput,
} from '../preferences';
import { NotificationSettings } from './notification-settings';
import { PushSettings } from './push-settings';
import { DiscordDmSettings } from './discord-dm-settings';
import { DataFreshness } from '../../monitoring/components/data-freshness';
import { ActivityCapture } from '../../activity-views/components/activity-capture';
import { defaultActivity } from '../../activity-views/defaults';
import type { ActivityView } from '../../activity-views/model';
import {
  beginCheck,
  emptyHealth,
  failedRead,
  sourceHealth,
  successfulRead,
  type ScopedHealth,
} from '../../monitoring/freshness';
import { useFormat } from '../../../lib/i18n/use-format';
import {
  filterAlerts,
  inboxTypeNames,
  inboxTypes,
  isRead,
  SEARCH_MAX_LENGTH,
  unreadIds,
  type InboxReadFilter,
  type InboxType,
} from '../filters';

export function Inbox({ activity = null }: { activity?: ActivityView | null }) {
  const fmt = useFormat();
  const tr = usePhrase();
  const [data, setData] = useState<InboxView | null>(null);
  const [health, setHealth] = useState(emptyHealth);
  const [sourceHistory, setSourceHistory] = useState<Record<string, ScopedHealth>>({});
  const [category, setCategory] = useState<InboxCategory | 'all'>(activity?.inbox.category ?? 'all');
  const [urgent, setUrgent] = useState(activity?.inbox.urgent ?? false);
  // Search and filters (#181); a saved activity view can preset them.
  const [query, setQuery] = useState(activity?.inbox.query ?? '');
  const [type, setType] = useState<InboxType | 'all'>(activity?.inbox.type ?? 'all');
  const [read, setRead] = useState<InboxReadFilter>(activity?.inbox.read ?? 'all');
  // Related alerts together (roadmap d255): off keeps the order by urgency.
  const [grouped, setGrouped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [preferences, setPreferences] = useState<NotificationRecord | null>(null);
  const [checkedAt, setCheckedAt] = useState(0);
  const [showMuted, setShowMuted] = useState(activity?.inbox.showMuted ?? false);
  const [controlsBusy, setControlsBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [snoozeMinutes, setSnoozeMinutes] = useState<15 | 60 | 480 | 1440>(60);
  const mutation = useRef<AbortController | null>(null);
  async function control(input: NotificationInput): Promise<boolean> {
    if (mutation.current || request.current) return false;
    const controller = new AbortController();
    mutation.current = controller;
    setControlsBusy(true);
    setError('');
    setMessage('');
    const timeout = setTimeout(() => controller.abort('timeout'), 10000);
    try {
      const response = await fetch('/api/v2/inbox/preferences', {
        method: 'POST',
        cache: 'no-store',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const raw: unknown = await response.json();
      if (!response.ok)
        throw new Error(
          response.status === 409
            ? 'Notification settings changed in another tab. Reload saved settings before trying again. Your draft is kept.'
            : 'Notification change could not be confirmed. Reload saved settings before trying again.',
        );
      const parsed = notificationEnvelopeSchema.safeParse(raw);
      if (!parsed.success)
        throw new Error('Notification change could not be confirmed. Reload saved settings before trying again.');
      if (controller.signal.aborted) return false;
      setPreferences(parsed.data.record);
      setCheckedAt(Date.parse(parsed.data.checkedAt));
      setMessage(input.action === 'read' ? 'Marked as read.' : 'Notification controls saved.');
      return true;
    } catch (failure) {
      if (!controller.signal.aborted || controller.signal.reason === 'timeout')
        setError(
          controller.signal.reason === 'timeout'
            ? 'Notification change timed out. Reload saved settings before trying again.'
            : failure instanceof Error
              ? failure.message
              : 'Notification controls are unavailable.',
        );
      return false;
    } finally {
      clearTimeout(timeout);
      if (mutation.current === controller) mutation.current = null;
      if (!controller.signal.aborted || controller.signal.reason === 'timeout') setControlsBusy(false);
    }
  }
  const request = useRef<AbortController | null>(null);
  async function refresh() {
    if (request.current || mutation.current) return;
    const controller = new AbortController();
    request.current = controller;
    const attemptedAt = new Date().toISOString();
    setHealth((previous) => beginCheck(previous));
    setSourceHistory((previous) =>
      Object.fromEntries(
        Object.entries(previous).map(([key, value]) => [
          key,
          { ...value, phase: value.phase === 'unsupported' ? 'unsupported' : 'checking', lastAttemptAt: attemptedAt },
        ]),
      ),
    );
    setBusy(true);
    setError('');
    // Clear private details immediately: a failed refresh must not preserve stale guild access.
    setMessage('');
    setData(null);
    const deadline = setTimeout(() => controller.abort('timeout'), 45000);
    let accessDenied = false;
    try {
      const response = await fetch('/api/v2/inbox', { cache: 'no-store', signal: controller.signal });
      if (!response.ok) {
        accessDenied = [401, 403, 409].includes(response.status);
        throw new Error(
          response.status === 401
            ? 'Your session ended. Sign in again.'
            : 'Inbox could not be checked. Try again shortly.',
        );
      }
      const body: unknown = await response.json();
      const parsed = inboxViewSchema.safeParse((body as { data?: unknown })?.data);
      const settings = notificationEnvelopeSchema.safeParse((body as { notifications?: unknown })?.notifications);
      if (!parsed.success || !settings.success)
        throw new Error('Inbox returned an unreadable response. Try again shortly.');
      if (!controller.signal.aborted) {
        setData(parsed.data);
        setHealth((previous) =>
          successfulRead(
            previous,
            parsed.data.checkedAt,
            parsed.data.sources.some((source) => source.status === 'partial' || source.status === 'unavailable'),
          ),
        );
        setSourceHistory((previous) =>
          Object.fromEntries(
            parsed.data.sources.map((source) => [
              source.category,
              sourceHealth(previous[source.category], source, attemptedAt),
            ]),
          ),
        );
        setPreferences(settings.data.record);
        setCheckedAt(Date.parse(settings.data.checkedAt));
      }
    } catch (failure) {
      if (!controller.signal.aborted || controller.signal.reason === 'timeout') {
        setHealth((previous) => failedRead(previous, accessDenied));
        setSourceHistory((previous) =>
          accessDenied
            ? {}
            : Object.fromEntries(
                Object.entries(previous).map(([key, value]) => [
                  key,
                  { ...value, phase: value.phase === 'unsupported' ? 'unsupported' : 'outage' },
                ]),
              ),
        );
      }
      if (!controller.signal.aborted || controller.signal.reason === 'timeout')
        setError(
          controller.signal.reason === 'timeout'
            ? 'Inbox check timed out. Refresh to try again.'
            : failure instanceof Error
              ? failure.message
              : 'Inbox is unavailable.',
        );
    } finally {
      clearTimeout(deadline);
      if (request.current === controller) request.current = null;
      if (!controller.signal.aborted || controller.signal.reason === 'timeout') setBusy(false);
    }
  }
  useEffect(() => {
    void refresh();
    const hide = () => {
      if (document.hidden) {
        request.current?.abort();
        mutation.current?.abort();
        mutation.current = null;
        setControlsBusy(false);
        request.current = null;
        setData(null);
        setHealth((previous) => ({ ...previous, phase: 'paused' }));
        setSourceHistory({});
        setBusy(false);
      }
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      request.current?.abort();
      mutation.current?.abort();
      mutation.current = null;
      request.current = null;
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);
  const states = preferences?.states ?? [];
  // The app icon shows how many unmuted alerts are unread, whatever the filters on screen hide (#314).
  const badge =
    data && preferences
      ? unreadIds(
          data.alerts.filter((alert) => !mutedReason(alert, preferences, checkedAt)),
          states,
        ).length
      : null;
  useEffect(() => {
    if (badge !== null) showUnreadBadge(badge);
  }, [badge]);
  // Every filter applies together (#181); muted alerts stay out unless "Show muted alerts" is on. The translated
  // category and type names are searchable too, so a member can search in their own language.
  const alerts = filterAlerts(
    data?.alerts.filter((alert) => showMuted || (preferences && !mutedReason(alert, preferences, checkedAt))) ?? [],
    { query, type, category, read, urgent },
    states,
    (alert) =>
      `${categoryNames[alert.category]} ${tr(categoryNames[alert.category])}${alert.mention ? ` ${tr('Mentions')}` : ''}`,
  );
  const shown = grouped
    ? [...alerts].sort((a, b) => inboxCategories.indexOf(a.category) - inboxCategories.indexOf(b.category))
    : alerts;
  // "Mark all as read" acts on exactly the filtered list on screen.
  const unread = unreadIds(alerts, states);
  const filtered = query.trim() !== '' || type !== 'all' || category !== 'all' || read !== 'all' || urgent;
  return (
    <section className={styles.root} aria-label={tr('Actionable inbox')}>
      <ActivityCapture
        definition={{
          ...(activity ?? defaultActivity()),
          inbox: { category, urgent, showMuted, type, read, query: query.trim().slice(0, SEARCH_MAX_LENGTH) },
        }}
      />
      <div className={styles.toolbar}>
        <p>
          <Phrase>
            {
              'Review reported needs, then act in the source workspace. Checking this inbox never moves resources or changes a sign-up.'
            }
          </Phrase>
        </p>
        <Button className="btn btn-secondary min-h-11" disabled={busy || controlsBusy} onClick={() => void refresh()}>
          {busy ? <Phrase>{'Checking sources…'}</Phrase> : <Phrase>{'Refresh inbox'}</Phrase>}
        </Button>
      </div>
      <div className={styles.filters} role="search" aria-label={tr('Search and filter the inbox')}>
        <label className={styles.search}>
          <Phrase>{'Search alerts'}</Phrase>
          <input
            type="search"
            value={query}
            maxLength={SEARCH_MAX_LENGTH}
            placeholder={tr('Base name, item, event…')}
            onChange={(e) => setQuery(e.target.value)}
            data-inbox-search
          />
        </label>
        <label>
          <Phrase>{'Alert type'}</Phrase>
          <select value={type} onChange={(e) => setType(e.target.value as InboxType | 'all')} data-inbox-type>
            <option value="all">{tr('All types')}</option>
            {inboxTypes.map((id) => (
              <option key={id} value={id}>
                {tr(inboxTypeNames[id])}
              </option>
            ))}
          </select>
        </label>
        <label>
          <Phrase>{'Read status'}</Phrase>
          <select value={read} onChange={(e) => setRead(e.target.value as InboxReadFilter)} data-inbox-read>
            <option value="all">{tr('Read and unread')}</option>
            <option value="unread">{tr('Unread only')}</option>
            <option value="read">{tr('Read only')}</option>
          </select>
        </label>
        <label>
          <Phrase>{'Alert category'}</Phrase>
          <select value={category} onChange={(e) => setCategory(e.target.value as InboxCategory | 'all')}>
            <option value="all">{tr('All categories')}</option>
            {inboxCategories.map((id) => (
              <option key={id} value={id}>
                {tr(categoryNames[id])}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
          <Phrase>{'Urgent only'}</Phrase>
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={showMuted} onChange={(e) => setShowMuted(e.target.checked)} />
          <Phrase>{'Show muted alerts'}</Phrase>
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={grouped} onChange={(e) => setGrouped(e.target.checked)} />
          <Phrase>{'Group by category'}</Phrase>
        </label>
        <label>
          <Phrase>{'Snooze duration'}</Phrase>
          <select
            value={snoozeMinutes}
            onChange={(e) => setSnoozeMinutes(Number(e.target.value) as typeof snoozeMinutes)}
          >
            <option value={15}>{tr('15 minutes')}</option>
            <option value={60}>{tr('1 hour')}</option>
            <option value={480}>{tr('8 hours')}</option>
            <option value={1440}>{tr('24 hours')}</option>
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className={styles.notice}>
          {error}
        </p>
      )}
      {message && (
        <p className={styles.notice} aria-live="polite">
          {message}
        </p>
      )}
      <p role="status" className={styles.notice}>
        {busy ? (
          <Phrase>{'Checking your authorized sources.'}</Phrase>
        ) : data ? (
          `${alerts.length} actionable alerts shown${filtered ? ` (${tr('filtered')})` : ''}, ${unread.length} ${tr('unread')}. Sources checked ${fmt.dateTime(data.checkedAt)}. Readings may be cached for up to 15 seconds; this is not an atomic game snapshot.`
        ) : (
          <Phrase>{'No current inbox reading.'}</Phrase>
        )}
      </p>
      <DataFreshness
        label={tr('Inbox response freshness')}
        health={health}
        successLabel="Last successful inbox response"
      />
      {data && preferences && (
        <>
          <div className={styles.toolbar}>
            <Button
              className="btn btn-secondary min-h-11"
              disabled={controlsBusy || busy || unread.length === 0}
              onClick={() => void control({ action: 'read', revision: preferences.revision, ids: unread })}
              data-inbox-mark-all-read
            >
              {filtered ? <Phrase>{'Mark these as read'}</Phrase> : <Phrase>{'Mark all as read'}</Phrase>}
              {unread.length > 0 && ` (${fmt.integer(unread.length)})`}
            </Button>
          </div>
          {!alerts.length && (
            <p className={styles.notice}>
              <Phrase>
                {
                  'No actionable alerts match this view. Check source coverage below; missing and unsupported readings are not an all-clear.'
                }
              </Phrase>
            </p>
          )}
          <div className={styles.alerts}>
            {shown.map((alert, index) => (
              <Fragment key={alert.id}>
                {grouped && alert.category !== shown[index - 1]?.category && (
                  <h2 className={`${styles.eyebrow} ${styles.group}`} data-inbox-group>
                    <Phrase>{categoryNames[alert.category]}</Phrase> (
                    {fmt.integer(shown.filter((other) => other.category === alert.category).length)})
                  </h2>
                )}
                <Card
                  className={styles.card}
                  aria-label={alert.title}
                  data-inbox-alert
                  data-read={isRead(alert, states) ? 'true' : 'false'}
                >
                  <p className={styles.eyebrow}>
                    <Phrase>{categoryNames[alert.category]}</Phrase> ·{' '}
                    {alert.priority === 'urgent' ? <Phrase>{'Urgent'}</Phrase> : <Phrase>{'Needs attention'}</Phrase>}
                    {!isRead(alert, states) && (
                      <>
                        {' · '}
                        <span className={styles.unread}>
                          <Phrase>{'Unread'}</Phrase>
                        </span>
                      </>
                    )}
                  </p>
                  <h2>{alert.title}</h2>
                  <p>{alert.detail}</p>
                  {mutedReason(alert, preferences, checkedAt) && <p>{mutedReason(alert, preferences, checkedAt)}</p>}
                  <Link href={alert.href} className={styles.link}>
                    {alert.action} →
                  </Link>
                  <div className={styles.filters}>
                    <Button
                      className="btn btn-secondary min-h-11"
                      disabled={controlsBusy}
                      onClick={() => void control({ action: 'review', revision: preferences.revision, id: alert.id })}
                    >
                      <Phrase>{'Reviewed'}</Phrase>
                    </Button>
                    <Button
                      className="btn btn-secondary min-h-11"
                      disabled={controlsBusy}
                      onClick={() =>
                        void control({
                          action: 'snooze',
                          revision: preferences.revision,
                          id: alert.id,
                          minutes: snoozeMinutes,
                        })
                      }
                    >
                      <Phrase>{'Snooze'}</Phrase>
                    </Button>
                    <Button
                      className="btn btn-secondary min-h-11"
                      disabled={controlsBusy || !alert.fingerprint}
                      onClick={() =>
                        void control({
                          action: 'dismiss',
                          revision: preferences.revision,
                          id: alert.id,
                          fingerprint: alert.fingerprint!,
                        })
                      }
                    >
                      <Phrase>{'Dismiss'}</Phrase>
                    </Button>
                    {preferences.states.some((s) => s.id === alert.id) && (
                      <Button
                        className="btn btn-secondary min-h-11"
                        disabled={controlsBusy}
                        onClick={() =>
                          void control({ action: 'restore', revision: preferences.revision, id: alert.id })
                        }
                      >
                        <Phrase>{'Restore alert'}</Phrase>
                      </Button>
                    )}
                  </div>
                </Card>
              </Fragment>
            ))}
          </div>
          <NotificationSettings
            record={preferences}
            busy={controlsBusy || busy}
            onSave={(config) => control({ action: 'configure', revision: preferences.revision, config })}
            onReload={() => void refresh()}
          />
          <PushSettings />
          <DiscordDmSettings />
        </>
      )}
      <div className={styles.sources} aria-label={tr('Source coverage')}>
        {inboxCategories.map((id) => {
          const source = data?.sources.find((value) => value.category === id);
          return (
            <div key={id} className={styles.source}>
              <h2>
                {categoryNames[id]} · {(source?.status ?? sourceHistory[id]?.phase ?? 'idle').replaceAll('-', ' ')}
              </h2>
              {source && <p>{source.detail}</p>}
              <DataFreshness
                label={`${categoryNames[id]} source freshness`}
                health={sourceHistory[id] ?? emptyHealth()}
              />
              {id === 'market' && (
                <Link href="/market" className={styles.link}>
                  <Phrase>{'Browse current market'}</Phrase>
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
