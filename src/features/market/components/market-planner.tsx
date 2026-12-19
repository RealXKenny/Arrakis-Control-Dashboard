'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FormDialog } from '../../../components/ui/form-dialog';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { formatDecimalFor } from '../../../lib/format';
import { MARKET_OWNERS, MARKET_SORTS, marketHref } from '../normalize';
import {
  BASKET_LIMIT,
  COOLDOWN_MINUTES,
  FILTER_LIMIT,
  PROJECT_LIMIT,
  PROJECT_MATERIAL_LIMIT,
  WATCH_LIMIT,
  ladderKeyFor,
  plannerRecordSchema,
  type LadderView,
  type Planner,
  type PlannerReadings,
  type PlannerRecord,
  SHOPPING_REFRESH_MS,
  shoppingTotals,
} from '../planner';
import { PriceHistory } from './market-charts';
import { MarketInsights, ProjectComparison } from './market-insights';
import { errorText, formatTime, plannerFetch } from './planner-request';
import { currentAddress } from '../../../components/navigation/address-boot';
import { useFormat } from '../../../lib/i18n/use-format';

export interface PlannerPrefill {
  templateId: string;
  name: string;
  grade: number | null;
}

const field =
  'h-11 w-full min-w-0 border border-sand-200/20 bg-obsidian-900 px-3 text-sm font-normal normal-case tracking-normal text-sand-50 placeholder:text-sand-600';
const labelClass = 'grid min-w-0 gap-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-sand-400';
const WHOLE = /^(0|[1-9][0-9]{0,29})$/;
const POSITIVE = /^[1-9][0-9]{0,29}$/;
const SORT_LABELS = { listed: 'Most listed', price: 'Lowest price', name: 'Name' } as const;
const OWNER_LABELS = { all: 'All listings', mine: 'My listings' } as const;
const COOLDOWN_LABELS: Record<(typeof COOLDOWN_MINUTES)[number], string> = {
  15: '15 minutes',
  60: '1 hour',
  240: '4 hours',
  1440: '1 day',
};

const gradeLabel = (grade: number | null | undefined) =>
  grade === null || grade === undefined ? 'Any grade' : `Grade ${grade}`;
const parseGrade = (value: string) => (value === '' ? null : Number(value));
const optionalPrice = (value: string) => (value.trim() === '' ? null : value.trim());

function LadderLine({ ladder }: { ladder: LadderView | undefined }) {
  const fmt = useFormat();
  if (!ladder)
    return (
      <span className="text-sand-500">
        <Phrase>{'Not checked yet'}</Phrase>
      </span>
    );
  if (ladder.status !== 'ok') return <span className="text-status-warn">{ladder.message}</span>;
  const { summary } = ladder;
  if (!summary.orders)
    return (
      <span className="text-sand-400">
        <Phrase>{'No current sell orders'}</Phrase>
      </span>
    );
  return (
    <span>
      <Phrase>{'Lowest ask'}</Phrase>{' '}
      <strong className="text-spice-400">{formatDecimalFor(fmt.locale, summary.lowest)}</strong> ·{' '}
      {formatDecimalFor(fmt.locale, summary.stock)} <Phrase>{'units in'}</Phrase> {summary.orders}{' '}
      {summary.orders === 1 ? <Phrase>{'order'}</Phrase> : <Phrase>{'orders'}</Phrase>}
      {(ladder.truncated || ladder.rejected > 0) && (
        <span className="text-status-warn">
          {' '}
          <Phrase>{'· incomplete ('}</Phrase>
          {ladder.truncated ? <Phrase>{'ladder truncated'}</Phrase> : `${ladder.rejected} unreadable orders`})
        </span>
      )}
    </span>
  );
}

/** N050: compares the supported listing classifications. Unclassified orders are counted, never guessed. */
function PartyComparison({ ladder }: { ladder: LadderView | undefined }) {
  const fmt = useFormat();
  if (!ladder || ladder.status !== 'ok' || !ladder.summary.orders) return null;
  const { player, broker, unclassified } = ladder.summary;
  const cheaper =
    player.lowest !== null && broker.lowest !== null
      ? BigInt(player.lowest) < BigInt(broker.lowest)
        ? 'Players are cheaper'
        : BigInt(player.lowest) > BigInt(broker.lowest)
          ? 'The broker is cheaper'
          : 'Same lowest ask'
      : null;
  return (
    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-xs">
      <dt className="text-sand-500">
        <Phrase>{'Players'}</Phrase>
      </dt>
      <dd>
        {player.orders ? (
          `${formatDecimalFor(fmt.locale, player.lowest)} · ${formatDecimalFor(fmt.locale, player.stock)} units`
        ) : (
          <Phrase>{'No orders'}</Phrase>
        )}
      </dd>
      <dt className="text-sand-500">
        <Phrase>{'Broker'}</Phrase>
      </dt>
      <dd>
        {broker.orders ? (
          `${formatDecimalFor(fmt.locale, broker.lowest)} · ${formatDecimalFor(fmt.locale, broker.stock)} units`
        ) : (
          <Phrase>{'No orders'}</Phrase>
        )}
      </dd>
      {unclassified > 0 && (
        <>
          <dt className="text-sand-500">
            <Phrase>{'Unclassified'}</Phrase>
          </dt>
          <dd>
            {unclassified} <Phrase>{'orders the Console did not label'}</Phrase>
          </dd>
        </>
      )}
      {cheaper && (
        <>
          <dt className="text-sand-500">
            <Phrase>{'Compare'}</Phrase>
          </dt>
          <dd>{cheaper}</dd>
        </>
      )}
    </dl>
  );
}

const ALERT_TEXT = {
  below: 'At or below your low threshold',
  above: 'At or above your high threshold',
  within: 'Within your thresholds',
  unknown: 'Unknown: the current ask could not be read completely',
} as const;

export function MarketPlanner({ prefill }: { prefill: PlannerPrefill | null }) {
  const fmt = useFormat();
  const tr = usePhrase();
  const [record, setRecord] = useState<PlannerRecord | null>(null);
  const [searches, setSearches] = useState<string[] | null>(null);
  const [readings, setReadings] = useState<PlannerReadings | null>(null);
  const [message, setMessage] = useState('Loading your market planner…');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);
  const [history, setHistory] = useState<string | null>(null);
  const [compare, setCompare] = useState<string | null>(null);
  const [dmAlerts, setDmAlerts] = useState<boolean | null>(null);
  // Which add form is open as a pop-up. A link from a Market row (prefill) opens the watch form straight away.
  const [dialog, setDialog] = useState<'watch' | 'basket' | 'project' | 'filter' | null>(prefill ? 'watch' : null);
  const openDialog = (name: 'watch' | 'basket' | 'project' | 'filter') => (open: boolean) => {
    setFormError('');
    setDialog(open ? name : null);
  };
  // Once the Market-row pop-up closes, drop the item from the address so a reload does not open it again.
  useEffect(() => {
    const address = new URL(currentAddress(), window.location.origin);
    if (dialog === null && prefill && address.search) {
      window.history.replaceState(window.history.state, '', address.pathname);
    }
  }, [dialog, prefill]);
  const settings = useRef<AbortController | null>(null);
  const reading = useRef<AbortController | null>(null);

  async function load() {
    settings.current?.abort();
    reading.current?.abort();
    const controller = new AbortController();
    settings.current = controller;
    setSaving(true);
    setReadings(null);
    try {
      const value = await plannerFetch<unknown>('/api/v2/market/planner', { signal: controller.signal });
      const parsed = plannerRecordSchema.safeParse({
        revision: (value as PlannerRecord).revision,
        planner: (value as PlannerRecord).planner,
      });
      if (!parsed.success) throw new Error('Your market planner could not be read.');
      if (controller.signal.aborted) return;
      setRecord(parsed.data);
      const list = (value as { searches?: unknown }).searches;
      setSearches(Array.isArray(list) ? list.filter((entry): entry is string => typeof entry === 'string') : null);
      const dm = (value as { dmAlerts?: unknown }).dmAlerts;
      setDmAlerts(typeof dm === 'boolean' ? dm : null);
      setMessage('');
    } catch (error) {
      if (!controller.signal.aborted) {
        setRecord(null);
        setMessage(errorText(error, 'Your market planner is unavailable.'));
      }
    } finally {
      if (settings.current === controller) setSaving(false);
    }
  }

  async function changeDmAlerts(enabled: boolean) {
    setDmAlerts(enabled);
    try {
      const next = await plannerFetch<{ dmAlerts: boolean }>('/api/v2/market/planner/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dmAlerts: enabled }),
      });
      setDmAlerts(next.dmAlerts);
    } catch (error) {
      setDmAlerts(!enabled);
      setMessage(errorText(error, 'Alert settings are unavailable right now.'));
    }
  }

  useEffect(() => {
    void load();
    const hide = () => {
      if (document.hidden) {
        reading.current?.abort();
        setChecking(false);
        setReadings(null);
      }
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      settings.current?.abort();
      reading.current?.abort();
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);

  /**
   * Save the planner. `keepReadings` keeps the prices on screen: ticking a shopping list line (#170) changes no
   * price, and the total is recomputed in the browser from the readings already shown.
   */
  async function save(planner: Planner, done: string, keepReadings = false): Promise<boolean> {
    if (!record || saving) {
      setMessage('Wait for the planner to load, or reload it.');
      return false;
    }
    settings.current?.abort();
    reading.current?.abort();
    const controller = new AbortController();
    settings.current = controller;
    setSaving(true);
    setChecking(false);
    if (!keepReadings) setReadings(null);
    setMessage('Saving…');
    try {
      const next = await plannerFetch<PlannerRecord>('/api/v2/market/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision: record.revision, planner }),
        signal: controller.signal,
      });
      const parsed = plannerRecordSchema.safeParse(next);
      if (!parsed.success) throw new Error('The save was not confirmed.');
      if (!controller.signal.aborted) {
        setRecord(parsed.data);
        setMessage(done);
      }
      return true;
    } catch (error) {
      // Never retried automatically: a stale tab must reload before writing again.
      if (!controller.signal.aborted)
        setMessage(`${errorText(error, 'The save was not confirmed.')} Reload the planner.`);
      return false;
    } finally {
      if (settings.current === controller) setSaving(false);
    }
  }

  /**
   * Read current listings. `quiet` is the shopping list's automatic price refresh (#170): the readings already shown
   * stay until the new ones arrive, and a failed refresh keeps them with a note instead of clearing the screen.
   */
  async function check(quiet = false) {
    reading.current?.abort();
    const controller = new AbortController();
    reading.current = controller;
    setChecking(true);
    if (!quiet) {
      setReadings(null);
      setMessage('Checking current exchange listings…');
    }
    try {
      const value = await plannerFetch<PlannerReadings>('/api/v2/market/planner/readings', {
        signal: controller.signal,
        timeoutMs: 45_000,
      });
      if (!controller.signal.aborted) {
        setReadings(value);
        const fresh = value.watches.filter((watch) => watch.alert.notify).length;
        setMessage(
          fresh
            ? `${fresh} new price ${fresh === 1 ? 'alert' : 'alerts'}.`
            : `Listings checked ${formatTime(value.readAt, fmt.locale)}.`,
        );
      }
    } catch (error) {
      if (!controller.signal.aborted)
        setMessage(
          quiet
            ? `${errorText(error, 'Listings could not be checked.')} The prices shown are from the last check.`
            : errorText(error, 'Listings could not be checked.'),
        );
    } finally {
      if (reading.current === controller) setChecking(false);
    }
  }

  // Shopping list prices follow the market (#170): while readings are on screen and the page is visible, read them
  // again every five minutes. Hiding the page clears the readings (above), which stops this until the next check.
  const readAt = readings?.readAt;
  const hasOpenLines = Boolean(record?.planner.basket.some((line) => !line.bought));
  useEffect(() => {
    if (!readAt || !hasOpenLines) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) void check(true);
    }, SHOPPING_REFRESH_MS);
    return () => window.clearTimeout(timer);
    // check is recreated every render; the timer only needs to restart when a new reading arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readAt, hasOpenLines]);

  async function clearHistory() {
    try {
      await plannerFetch('/api/v2/market/planner/searches', { method: 'DELETE' });
      setSearches([]);
      setMessage('Search history cleared.');
    } catch (error) {
      setMessage(errorText(error, 'Search history could not be cleared.'));
    }
  }

  const planner = record?.planner;
  const watchReading = (id: string) => readings?.watches.find((entry) => entry.id === id);
  const basketReading = (templateId: string, grade: number | null | undefined) =>
    readings?.basket.find((entry) => entry.key === ladderKeyFor(templateId, grade));

  function addWatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!planner) return;
    const form = new FormData(event.currentTarget);
    const below = optionalPrice(String(form.get('below') ?? ''));
    const above = optionalPrice(String(form.get('above') ?? ''));
    if ((below && !WHOLE.test(below)) || (above && !WHOLE.test(above))) {
      setFormError('Thresholds must be whole Solaris amounts.');
      return;
    }
    if (planner.watches.length >= WATCH_LIMIT) {
      setFormError(`Remove a watch before adding more than ${WATCH_LIMIT}.`);
      return;
    }
    const target = event.currentTarget;
    void save(
      {
        ...planner,
        watches: [
          ...planner.watches,
          {
            id: crypto.randomUUID(),
            templateId: String(form.get('templateId') ?? '').trim(),
            name: String(form.get('name') ?? '').trim(),
            grade: parseGrade(String(form.get('grade') ?? '')),
            below,
            above,
            cooldownMinutes: Number(form.get('cooldown')) as (typeof COOLDOWN_MINUTES)[number],
          },
        ],
      },
      'Watch saved. Check listings to see current asks.',
    ).then((ok) => {
      if (!ok) {
        setFormError('The save was not confirmed. Reload the planner.');
        return;
      }
      target.reset();
      setDialog(null);
    });
  }

  function addBasket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!planner) return;
    const form = new FormData(event.currentTarget);
    const quantity = String(form.get('quantity') ?? '').trim();
    if (!POSITIVE.test(quantity)) {
      setFormError('Enter a whole quantity of at least 1.');
      return;
    }
    if (planner.basket.length >= BASKET_LIMIT) {
      setFormError(`Remove a line before adding more than ${BASKET_LIMIT}.`);
      return;
    }
    const target = event.currentTarget;
    void save(
      {
        ...planner,
        basket: [
          ...planner.basket,
          {
            templateId: String(form.get('templateId') ?? '').trim(),
            name: String(form.get('name') ?? '').trim(),
            grade: parseGrade(String(form.get('grade') ?? '')),
            quantity,
          },
        ],
      },
      'Added to your shopping basket.',
    ).then((ok) => {
      if (!ok) {
        setFormError('The save was not confirmed. Reload the planner.');
        return;
      }
      target.reset();
      setDialog(null);
    });
  }

  function saveBudget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!planner) return;
    const value = optionalPrice(String(new FormData(event.currentTarget).get('budget') ?? ''));
    if (value && !WHOLE.test(value)) {
      setMessage('The budget must be a whole Solaris amount.');
      return;
    }
    void save({ ...planner, budget: value }, value ? 'Budget saved.' : 'Budget cleared.');
  }

  function addFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!planner) return;
    if (planner.filters.length >= FILTER_LIMIT) {
      setFormError(`Remove a saved filter before adding more than ${FILTER_LIMIT}.`);
      return;
    }
    const form = new FormData(event.currentTarget);
    const target = event.currentTarget;
    void save(
      {
        ...planner,
        filters: [
          ...planner.filters,
          {
            id: crypto.randomUUID(),
            label: String(form.get('label') ?? '').trim(),
            q: String(form.get('q') ?? '').trim(),
            sort: String(form.get('sort')) as Planner['filters'][number]['sort'],
            owner: String(form.get('owner')) as Planner['filters'][number]['owner'],
          },
        ],
      },
      'Filter saved.',
    ).then((ok) => {
      if (!ok) {
        setFormError('The save was not confirmed. Reload the planner.');
        return;
      }
      target.reset();
      setDialog(null);
    });
  }

  function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!planner) return;
    if (planner.projects.length >= PROJECT_LIMIT) {
      setFormError(`Remove a project before adding more than ${PROJECT_LIMIT}.`);
      return;
    }
    const form = new FormData(event.currentTarget);
    const lines = String(form.get('materials') ?? '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const materials = [];
    for (const line of lines) {
      // One material per line: "<quantity> <template ID> <display name>".
      const match = /^([1-9][0-9]{0,29})\s+([\w./:-]{1,128})(?:\s+(.{1,120}))?$/.exec(line);
      if (!match) {
        setFormError(`Could not read “${line.slice(0, 60)}”. Use: quantity, template ID, then a name.`);
        return;
      }
      materials.push({ quantity: match[1]!, templateId: match[2]!, name: (match[3] ?? match[2]!).trim() });
    }
    if (!materials.length || materials.length > PROJECT_MATERIAL_LIMIT) {
      setFormError(`List 1–${PROJECT_MATERIAL_LIMIT} materials, one per line.`);
      return;
    }
    const target = event.currentTarget;
    void save(
      {
        ...planner,
        projects: [
          ...planner.projects,
          { id: crypto.randomUUID(), name: String(form.get('project') ?? '').trim(), materials },
        ],
      },
      'Project saved. Compare it with your storage when you are ready.',
    ).then((ok) => {
      if (!ok) {
        setFormError('The save was not confirmed. Reload the planner.');
        return;
      }
      target.reset();
      setDialog(null);
    });
  }

  const disabled = !planner || saving;
  const fresh = readings?.watches.filter((watch) => watch.alert.notify) ?? [];
  // The shopping list total (#170): only lines not ticked off, at the latest prices on screen.
  const totals =
    planner && readings
      ? shoppingTotals(planner.basket, readings.basket, readings.budget.balance, planner.budget)
      : null;

  return (
    <div className="grid min-w-0 gap-6">
      <Card as="section" className="panel min-w-0 p-6" aria-labelledby="planner-status">
        <h2 id="planner-status" className="text-base">
          <Phrase>{'Your market planner'}</Phrase>
        </h2>
        <p className="mt-2 max-w-prose text-sm text-sand-400">
          <Phrase>
            {'Private to you. Reads current listings and your Solaris balance; it never buys, sells or moves anything.'}
          </Phrase>
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button type="button" className="btn btn-ghost" disabled={saving || checking} onClick={() => void load()}>
            <Phrase>{'Reload planner'}</Phrase>
          </Button>
          <Button
            type="button"
            className="btn btn-primary"
            disabled={disabled || checking || (!planner?.watches.length && !planner?.basket.length)}
            onClick={() => void check()}
          >
            <Phrase>{'Check listings'}</Phrase>
          </Button>
          {checking && (
            <Button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                reading.current?.abort();
                setChecking(false);
                setMessage('Check cancelled. No readings kept.');
              }}
            >
              <Phrase>{'Cancel check'}</Phrase>
            </Button>
          )}
        </div>
        <p role="status" className="mt-4 break-words text-sm text-sand-300">
          {message}
        </p>
        {fresh.length > 0 && planner && (
          <ul aria-label={tr('New price alerts')} className="mt-3 grid gap-2">
            {fresh.map((entry) => {
              const watch = planner.watches.find((item) => item.id === entry.id);
              return (
                <li key={entry.id} className="border-l-4 border-l-status-warn bg-obsidian-950/60 p-3 text-sm">
                  <strong>{watch?.name ?? <Phrase>{'Watched item'}</Phrase>}</strong>:{' '}
                  {ALERT_TEXT[entry.alert.condition]}.
                </li>
              );
            })}
          </ul>
        )}
        {readings && !readings.alertsSaved && (
          <p className="mt-2 text-sm text-status-warn">
            <Phrase>{'Alert cooldowns could not be saved; you may see repeats.'}</Phrase>
          </p>
        )}
      </Card>

      {planner && (
        <>
          <Card as="section" className="panel min-w-0 p-6" aria-labelledby="watchlist-title">
            <h2 id="watchlist-title" className="text-base">
              <Phrase>{'Watchlist and price alerts'}</Phrase>
            </h2>
            <p className="mt-2 text-sm text-sand-400">
              <Phrase>{'Watch up to'}</Phrase> {WATCH_LIMIT}{' '}
              <Phrase>{'items. Alerts show when you check listings.'}</Phrase>
            </p>
            {dmAlerts !== null && (
              <label className="mt-3 inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={dmAlerts}
                  onChange={(event) => void changeDmAlerts(event.target.checked)}
                />
                <Phrase>
                  {'Send me a Discord DM when a watched price crosses my alert (checked every 10 minutes)'}
                </Phrase>
              </label>
            )}
            {planner.watches.length === 0 && (
              <p className="mt-4 text-sm">
                <Phrase>{'No watched items yet.'}</Phrase>
              </p>
            )}
            <ul className="mt-4 grid min-w-0 gap-3" aria-label={tr('Watched items')}>
              {planner.watches.map((watch) => {
                const entry = watchReading(watch.id);
                return (
                  <li key={watch.id} className="min-w-0 break-words rounded-xl border border-sand-200/20 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <strong className="text-sm">{watch.name}</strong>{' '}
                        <span className="font-mono text-xs text-sand-400">
                          {gradeLabel(watch.grade)} · {watch.templateId}
                        </span>
                        <p className="mt-1 font-mono text-xs text-sand-400">
                          <Phrase>{'Low'}</Phrase>{' '}
                          {watch.below ? formatDecimalFor(fmt.locale, watch.below) : <Phrase>{'off'}</Phrase>}{' '}
                          <Phrase>{'· High'}</Phrase>{' '}
                          {watch.above ? formatDecimalFor(fmt.locale, watch.above) : <Phrase>{'off'}</Phrase>}{' '}
                          <Phrase>{'· Cooldown'}</Phrase> {COOLDOWN_LABELS[watch.cooldownMinutes]}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          className="btn btn-ghost"
                          aria-expanded={history === watch.id}
                          onClick={() => setHistory(history === watch.id ? null : watch.id)}
                        >
                          {history === watch.id ? (
                            <Phrase>{'Hide prices'}</Phrase>
                          ) : (
                            <Phrase>{'Observed prices'}</Phrase>
                          )}
                        </Button>
                        <Button
                          type="button"
                          className="btn btn-ghost"
                          disabled={disabled}
                          aria-label={`Stop watching ${watch.name}`}
                          onClick={() =>
                            void save(
                              { ...planner, watches: planner.watches.filter((item) => item.id !== watch.id) },
                              'Watch removed.',
                            )
                          }
                        >
                          <Phrase>{'Remove'}</Phrase>
                        </Button>
                      </div>
                    </div>
                    <p className="mt-2 text-sm">
                      <LadderLine ladder={entry?.ladder} />
                    </p>
                    {entry && (
                      <p className="mt-1 text-xs text-sand-300">
                        {ALERT_TEXT[entry.alert.condition]}
                        {entry.alert.notifiedAt && ` · last alert ${formatTime(entry.alert.notifiedAt, fmt.locale)}`}
                      </p>
                    )}
                    <PartyComparison ladder={entry?.ladder} />
                    {history === watch.id && (
                      <div className="mt-4">
                        <PriceHistory templateId={watch.templateId} grade={watch.grade ?? null} name={watch.name} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <FormDialog
              label="Watch an item"
              title="Watch an item"
              open={dialog === 'watch'}
              onOpenChange={openDialog('watch')}
              disabled={disabled}
            >
              {formError && (
                <p role="alert" className="text-sm text-status-warn">
                  {formError}
                </p>
              )}
              <form
                onSubmit={addWatch}
                className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
                aria-label={tr('Add a watch')}
              >
                <label className={labelClass}>
                  <Phrase>{'Template ID'}</Phrase>
                  <input
                    name="templateId"
                    required
                    maxLength={128}
                    pattern="[\w./:\-]{1,128}"
                    defaultValue={prefill?.templateId}
                    className={field}
                  />
                </label>
                <label className={labelClass}>
                  <Phrase>{'Name'}</Phrase>
                  <input name="name" required maxLength={120} defaultValue={prefill?.name} className={field} />
                </label>
                <label className={labelClass}>
                  <Phrase>{'Grade'}</Phrase>
                  <select name="grade" defaultValue={prefill?.grade ?? ''} className={field}>
                    <option value="">{tr('Any grade')}</option>
                    {Array.from({ length: 7 }, (_, grade) => (
                      <option key={grade} value={grade}>
                        Grade {grade}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  <Phrase>{'Cooldown'}</Phrase>
                  <select name="cooldown" defaultValue="60" className={field}>
                    {COOLDOWN_MINUTES.map((value) => (
                      <option key={value} value={value}>
                        {COOLDOWN_LABELS[value]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  <Phrase>{'Alert at or below'}</Phrase>
                  <input
                    name="below"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={30}
                    placeholder={tr('Optional')}
                    className={field}
                  />
                </label>
                <label className={labelClass}>
                  <Phrase>{'Alert at or above'}</Phrase>
                  <input
                    name="above"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={30}
                    placeholder={tr('Optional')}
                    className={field}
                  />
                </label>
                <Button type="submit" className="btn btn-primary self-end" disabled={disabled}>
                  <Phrase>{'Watch item'}</Phrase>
                </Button>
              </form>
            </FormDialog>
          </Card>

          <Card as="section" className="panel min-w-0 p-6" aria-labelledby="basket-title">
            <h2 id="basket-title" className="text-base">
              <Phrase>{'Shopping basket and budget'}</Phrase>
            </h2>
            <p className="mt-2 text-sm text-sand-400">
              <Phrase>{'Priced from the cheapest current sell orders. An estimate, not a quote.'}</Phrase>
            </p>
            {planner.basket.length === 0 && (
              <p className="mt-4 text-sm">
                <Phrase>{'Your basket is empty.'}</Phrase>
              </p>
            )}
            <ul className="mt-4 grid min-w-0 gap-3" aria-label={tr('Shopping basket')}>
              {planner.basket.map((line) => {
                const entry = line.bought ? undefined : basketReading(line.templateId, line.grade);
                return (
                  <li
                    key={ladderKeyFor(line.templateId, line.grade)}
                    className={`min-w-0 break-words rounded-xl border border-sand-200/20 p-4${line.bought ? ' opacity-70' : ''}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <label className="flex min-w-0 items-start gap-2">
                        <input
                          type="checkbox"
                          className="mt-1"
                          checked={Boolean(line.bought)}
                          disabled={disabled}
                          aria-label={`${line.bought ? 'Bought' : 'Mark as bought'}: ${line.name}`}
                          onChange={(event) =>
                            void save(
                              {
                                ...planner,
                                basket: planner.basket.map((item) =>
                                  item === line ? { ...item, bought: event.target.checked } : item,
                                ),
                              },
                              event.target.checked ? 'Ticked off as bought.' : 'Back on your shopping list.',
                              true,
                            )
                          }
                        />
                        <span className="min-w-0">
                          <strong className={`text-sm${line.bought ? ' line-through' : ''}`}>
                            {formatDecimalFor(fmt.locale, line.quantity)} × {line.name}
                          </strong>{' '}
                          <span className="font-mono text-xs text-sand-400">{gradeLabel(line.grade)}</span>
                          {line.bought && (
                            <span className="ml-2 text-xs text-ibad-300">
                              <Phrase>{'Bought'}</Phrase>
                            </span>
                          )}
                        </span>
                      </label>
                      <Button
                        type="button"
                        className="btn btn-ghost"
                        disabled={disabled}
                        aria-label={`Remove ${line.name} from the basket`}
                        onClick={() =>
                          void save(
                            { ...planner, basket: planner.basket.filter((item) => item !== line) },
                            'Removed from your basket.',
                          )
                        }
                      >
                        <Phrase>{'Remove'}</Phrase>
                      </Button>
                    </div>
                    {!line.bought && (
                      <p className="mt-2 text-sm">
                        <LadderLine ladder={entry?.ladder} />
                      </p>
                    )}
                    {entry &&
                      (entry.estimate ? (
                        <p className="mt-1 font-mono text-xs">
                          <Phrase>{'Estimated cost'}</Phrase> {formatDecimalFor(fmt.locale, entry.estimate.cost)}{' '}
                          <Phrase>{'for'}</Phrase> {formatDecimalFor(fmt.locale, entry.estimate.filled)}{' '}
                          <Phrase>{'units'}</Phrase>
                          {entry.estimate.shortfall !== '0' && (
                            <span className="text-status-warn">
                              {' '}
                              <Phrase>{'· short'}</Phrase> {formatDecimalFor(fmt.locale, entry.estimate.shortfall)}{' '}
                              <Phrase>{'units'}</Phrase>
                            </span>
                          )}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-status-warn">
                          <Phrase>{'No complete estimate for this line.'}</Phrase>
                        </p>
                      ))}
                  </li>
                );
              })}
            </ul>
            <FormDialog
              label="Add item"
              title="Add to your basket"
              open={dialog === 'basket'}
              onOpenChange={openDialog('basket')}
              disabled={disabled}
            >
              {formError && (
                <p role="alert" className="text-sm text-status-warn">
                  {formError}
                </p>
              )}
              <form
                onSubmit={addBasket}
                className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
                aria-label={tr('Add to basket')}
              >
                <label className={labelClass}>
                  <Phrase>{'Template ID'}</Phrase>
                  <input
                    name="templateId"
                    required
                    maxLength={128}
                    pattern="[\w./:\-]{1,128}"
                    defaultValue={prefill?.templateId}
                    className={field}
                  />
                </label>
                <label className={labelClass}>
                  <Phrase>{'Name'}</Phrase>
                  <input name="name" required maxLength={120} defaultValue={prefill?.name} className={field} />
                </label>
                <label className={labelClass}>
                  <Phrase>{'Grade'}</Phrase>
                  <select name="grade" defaultValue={prefill?.grade ?? ''} className={field}>
                    <option value="">{tr('Any grade')}</option>
                    {Array.from({ length: 7 }, (_, grade) => (
                      <option key={grade} value={grade}>
                        Grade {grade}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  <Phrase>{'Quantity'}</Phrase>
                  <input
                    name="quantity"
                    required
                    inputMode="numeric"
                    pattern="[1-9][0-9]*"
                    maxLength={30}
                    className={field}
                  />
                </label>
                <Button type="submit" className="btn btn-primary self-end" disabled={disabled}>
                  <Phrase>{'Add to basket'}</Phrase>
                </Button>
              </form>
            </FormDialog>
            <form
              onSubmit={saveBudget}
              className="mt-6 flex flex-wrap items-end gap-3"
              aria-label={tr('Personal budget')}
            >
              <label className={labelClass}>
                <Phrase>{'Personal budget (optional)'}</Phrase>
                <input
                  name="budget"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={30}
                  defaultValue={planner.budget ?? ''}
                  key={planner.budget ?? 'none'}
                  className={field}
                />
              </label>
              <Button type="submit" className="btn btn-ghost" disabled={disabled}>
                <Phrase>{'Save budget'}</Phrase>
              </Button>
            </form>
            {planner.basket.some((line) => line.bought) && (
              <Button
                type="button"
                className="btn btn-ghost mt-3"
                disabled={disabled}
                onClick={() =>
                  void save(
                    { ...planner, basket: planner.basket.filter((line) => !line.bought) },
                    'Bought items cleared from your list.',
                    true,
                  )
                }
              >
                <Phrase>{'Clear bought items'}</Phrase>
              </Button>
            )}
            {totals && planner.basket.length > 0 && readings && (
              <dl
                className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm"
                aria-label={tr('Budget comparison')}
              >
                <dt className="text-sand-400">
                  <Phrase>{'Still to buy'}</Phrase>
                </dt>
                <dd>
                  {totals.toBuy} / {totals.toBuy + totals.bought}
                </dd>
                <dt className="text-sand-400">
                  <Phrase>{'Estimated basket'}</Phrase>
                </dt>
                <dd className="font-mono">
                  {formatDecimalFor(fmt.locale, totals.estimate)}
                  {!totals.estimateComplete && ' (lower bound: some lines are incomplete)'}
                </dd>
                <dt className="text-sand-400">
                  <Phrase>{'Prices from'}</Phrase>
                </dt>
                <dd>
                  {formatTime(readings.readAt, fmt.locale)} <Phrase>{'· refreshed every 5 minutes'}</Phrase>
                </dd>
                <dt className="text-sand-400">
                  <Phrase>{'Solaris balance'}</Phrase>
                </dt>
                <dd className="font-mono">
                  {totals.balance !== null && totals.balance !== undefined ? (
                    `${formatDecimalFor(fmt.locale, totals.balance)} (read-only)`
                  ) : readings.balance.status === 'unlinked' ? (
                    <Phrase>{'Link your character to compare with your balance'}</Phrase>
                  ) : (
                    <Phrase>{'Unavailable'}</Phrase>
                  )}
                </dd>
                <dt className="text-sand-400">
                  <Phrase>{'Against balance'}</Phrase>
                </dt>
                <dd>
                  {totals.balanceStatus === 'over' ? (
                    `Over by ${formatDecimalFor(fmt.locale, totals.balanceShortfall)}`
                  ) : totals.balanceStatus === 'within' ? (
                    <Phrase>{'Affordable at current listings'}</Phrase>
                  ) : (
                    <Phrase>{'Unknown'}</Phrase>
                  )}
                </dd>
                <dt className="text-sand-400">
                  <Phrase>{'Against budget'}</Phrase>
                </dt>
                <dd>
                  {totals.budgetStatus === 'unset' ? (
                    <Phrase>{'No budget set'}</Phrase>
                  ) : totals.budgetStatus === 'over' ? (
                    <Phrase>{'Over your budget'}</Phrase>
                  ) : totals.budgetStatus === 'within' ? (
                    <Phrase>{'Within your budget'}</Phrase>
                  ) : (
                    <Phrase>{'Unknown'}</Phrase>
                  )}
                </dd>
              </dl>
            )}
          </Card>

          <Card as="section" className="panel min-w-0 p-6" aria-labelledby="projects-title">
            <h2 id="projects-title" className="text-base">
              <Phrase>{'Project shopping lists'}</Phrase>
            </h2>
            <p className="mt-2 text-sm text-sand-400">
              <Phrase>{'Compare planned materials with your storage and see what is left to buy.'}</Phrase>
            </p>
            {planner.projects.length === 0 && (
              <p className="mt-4 text-sm">
                <Phrase>{'No projects yet.'}</Phrase>
              </p>
            )}
            <ul className="mt-4 grid min-w-0 gap-3" aria-label={tr('Projects')}>
              {planner.projects.map((project) => (
                <li key={project.id} className="min-w-0 break-words rounded-xl border border-sand-200/20 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <strong className="text-sm">{project.name}</strong>
                      <p className="mt-1 font-mono text-xs text-sand-400">
                        {project.materials
                          .map((material) => `${formatDecimalFor(fmt.locale, material.quantity)} ${material.name}`)
                          .join(' · ')}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        className="btn btn-primary"
                        disabled={saving}
                        aria-expanded={compare === project.id}
                        onClick={() => setCompare(compare === project.id ? null : project.id)}
                      >
                        {compare === project.id ? (
                          <Phrase>{'Hide comparison'}</Phrase>
                        ) : (
                          <Phrase>{'Compare with storage'}</Phrase>
                        )}
                      </Button>
                      <Button
                        type="button"
                        className="btn btn-ghost"
                        disabled={disabled}
                        aria-label={`Delete project ${project.name}`}
                        onClick={() => {
                          if (compare === project.id) setCompare(null);
                          void save(
                            { ...planner, projects: planner.projects.filter((item) => item.id !== project.id) },
                            'Project deleted.',
                          );
                        }}
                      >
                        <Phrase>{'Delete'}</Phrase>
                      </Button>
                    </div>
                  </div>
                  {compare === project.id && <ProjectComparison projectId={project.id} />}
                </li>
              ))}
            </ul>
            <FormDialog
              label="New project"
              title="New project"
              open={dialog === 'project'}
              onOpenChange={openDialog('project')}
              disabled={disabled}
            >
              {formError && (
                <p role="alert" className="text-sm text-status-warn">
                  {formError}
                </p>
              )}
              <form onSubmit={addProject} className="mt-6 grid gap-3" aria-label={tr('Add a project')}>
                <label className={labelClass}>
                  <Phrase>{'Project name'}</Phrase>
                  <input name="project" required maxLength={80} className={field} />
                </label>
                <label className={labelClass}>
                  <Phrase>{'Materials, one per line: quantity, template ID, name'}</Phrase>
                  <textarea
                    name="materials"
                    required
                    rows={4}
                    maxLength={4000}
                    placeholder={tr('200 PlastaniumIngot Plastanium ingot\n50 SpiceMelange Spice melange')}
                    className={`${field} h-auto py-2 font-mono`}
                  />
                </label>
                <Button type="submit" className="btn btn-primary justify-self-start" disabled={disabled}>
                  <Phrase>{'Save project'}</Phrase>
                </Button>
              </form>
            </FormDialog>
          </Card>

          <Card as="section" className="panel min-w-0 p-6" aria-labelledby="filters-title">
            <h2 id="filters-title" className="text-base">
              <Phrase>{'Saved filters and recent searches'}</Phrase>
            </h2>
            {planner.filters.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={tr('Saved filters')}>
                {planner.filters.map((filter) => (
                  <li key={filter.id} className="flex items-center gap-1 rounded-xl border border-sand-200/20 pl-3">
                    <Link
                      prefetch={false}
                      href={marketHref({ q: filter.q, sort: filter.sort, owner: filter.owner, page: 1 })}
                      className="text-sm text-spice-300 underline"
                    >
                      {filter.label}
                    </Link>
                    <Button
                      type="button"
                      className="btn btn-ghost"
                      disabled={disabled}
                      aria-label={`Remove saved filter ${filter.label}`}
                      onClick={() =>
                        void save(
                          { ...planner, filters: planner.filters.filter((item) => item.id !== filter.id) },
                          'Filter removed.',
                        )
                      }
                    >
                      <Phrase>{'Remove'}</Phrase>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm">
                <Phrase>{'No saved filters yet.'}</Phrase>
              </p>
            )}
            <FormDialog
              label="New filter"
              title="Save a filter"
              open={dialog === 'filter'}
              onOpenChange={openDialog('filter')}
              disabled={disabled}
            >
              {formError && (
                <p role="alert" className="text-sm text-status-warn">
                  {formError}
                </p>
              )}
              <form
                onSubmit={addFilter}
                className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
                aria-label={tr('Save a filter')}
              >
                <label className={labelClass}>
                  <Phrase>{'Label'}</Phrase>
                  <input name="label" required maxLength={60} className={field} />
                </label>
                <label className={labelClass}>
                  <Phrase>{'Search'}</Phrase>
                  <input name="q" maxLength={128} className={field} />
                </label>
                <label className={labelClass}>
                  <Phrase>{'Sort'}</Phrase>
                  <select name="sort" defaultValue="listed" className={field}>
                    {MARKET_SORTS.map((sort) => (
                      <option key={sort} value={sort}>
                        {SORT_LABELS[sort]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  <Phrase>{'Show'}</Phrase>
                  <select name="owner" defaultValue="all" className={field}>
                    {MARKET_OWNERS.map((owner) => (
                      <option key={owner} value={owner}>
                        {OWNER_LABELS[owner]}
                      </option>
                    ))}
                  </select>
                </label>
                <Button type="submit" className="btn btn-primary self-end" disabled={disabled}>
                  <Phrase>{'Save filter'}</Phrase>
                </Button>
              </form>
            </FormDialog>
            <h3 className="mt-6 text-sm font-semibold">
              <Phrase>{'Recent searches'}</Phrase>
            </h3>
            {searches === null ? (
              <p className="mt-2 text-sm text-sand-400">
                <Phrase>{'Search history is unavailable right now.'}</Phrase>
              </p>
            ) : searches.length === 0 ? (
              <p className="mt-2 text-sm text-sand-400">
                <Phrase>{'Searches you run on the market appear here.'}</Phrase>
              </p>
            ) : (
              <>
                <ul className="mt-2 flex flex-wrap gap-2" aria-label={tr('Recent searches')}>
                  {searches.map((search) => (
                    <li key={search}>
                      <Link
                        prefetch={false}
                        href={marketHref({ q: search, sort: 'listed', owner: 'all', page: 1 })}
                        className="inline-flex min-h-11 items-center rounded-xl border border-sand-200/20 px-3 text-sm text-spice-300 underline"
                      >
                        {search}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Button type="button" className="btn btn-ghost mt-3" onClick={() => void clearHistory()}>
                  <Phrase>{'Clear search history'}</Phrase>
                </Button>
              </>
            )}
          </Card>
        </>
      )}

      <MarketInsights />
    </div>
  );
}
