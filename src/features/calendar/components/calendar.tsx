'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { overlapsEasternDay, type CalendarData, type CalendarItem } from '../model';
import { INTL_TAGS } from '../../../lib/i18n/locales';
import { useFormat } from '../../../lib/i18n/use-format';
import { easternDay } from '../../../lib/time/eastern';

const categories = ['all', 'event', 'operation', 'maintenance'] as const;
const key = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

function Item({ item }: { item: CalendarItem }) {
  return (
    <li className="border-l-2 border-spice-500/60 pl-3 text-sm">
      <a href={item.href} className="font-semibold text-spice-300 underline">
        {item.title}
      </a>{' '}
      <span className="text-sand-400">
        ({item.category}, {item.state})
      </span>
      <p>
        <LocalTime value={item.startsAt} />
        {item.endsAt && (
          <>
            {' '}
            – <LocalTime value={item.endsAt} />
          </>
        )}
      </p>
      {item.description && <p className="mt-1 whitespace-pre-wrap break-words text-sand-400">{item.description}</p>}
      {item.resultsHref && (
        <p className="mt-1">
          <a href={item.resultsHref} className="font-semibold text-spice-300 underline">
            <Phrase>{'See the results'}</Phrase>
          </a>
        </p>
      )}
    </li>
  );
}

export function CommunityCalendar({ data }: { data: CalendarData }) {
  const fmt = useFormat();
  const tr = usePhrase();
  const [cursor, setCursor] = useState<number | null>(null);
  const [view, setView] = useState<'month' | 'week' | 'agenda'>('agenda');
  const [category, setCategory] = useState<(typeof categories)[number]>('all');
  // Noon on today's date in New York, so the grid opens on the right week wherever it is read.
  useEffect(() => setCursor(new Date(`${easternDay(Date.now())}T12:00:00`).getTime()), []);
  const items = data.items.filter((item) => category === 'all' || item.category === category);
  if (cursor === null)
    return (
      <p className="text-sm text-sand-400">
        <Phrase>{'Preparing the calendar…'}</Phrase>
      </p>
    );
  const current = new Date(cursor);
  const start =
    view === 'month'
      ? new Date(current.getFullYear(), current.getMonth(), 1)
      : new Date(current.getFullYear(), current.getMonth(), current.getDate());
  start.setDate(start.getDate() - start.getDay());
  const days = Array.from({ length: view === 'month' ? 42 : 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
  function move(direction: number) {
    const next = new Date(cursor);
    if (view === 'month') {
      next.setDate(1);
      next.setMonth(next.getMonth() + direction);
    } else next.setDate(next.getDate() + direction * 7);
    setCursor(next.getTime());
  }
  return (
    <>
      <div className="mb-5 space-y-2 text-sm text-sand-400" role="status">
        {!data.eventsAvailable && (
          <p>
            <Phrase>{'Community events could not be loaded.'}</Phrase>
          </p>
        )}
        {data.operationsState === 'unavailable' && (
          <p>
            <Phrase>{'Personal guild commitments could not be verified and are hidden.'}</Phrase>
          </p>
        )}
        {!data.maintenanceAvailable && (
          <p>
            <Phrase>{'Maintenance information is unavailable.'}</Phrase>
          </p>
        )}
        {data.unscheduledEvents > 0 && (
          <p>
            {data.unscheduledEvents}{' '}
            <Phrase>{'community event(s) have no reported start time and are not placed on the calendar.'}</Phrase>
          </p>
        )}
        {data.registrationUnavailable > 0 && (
          <p>
            <Phrase>{'Personal registration status is unavailable for'}</Phrase> {data.registrationUnavailable}{' '}
            <Phrase>{'event(s).'}</Phrase>
          </p>
        )}
        <p>
          <Phrase>
            {
              'Dates and times are New York time (ET). The maintenance source covers active queued restarts only; reload for changes.'
            }
          </Phrase>{' '}
          {data.maintenanceObservedAt && (
            <>
              Queue checked <LocalTime value={data.maintenanceObservedAt} />.
            </>
          )}
        </p>
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label={tr('Calendar controls')}>
        {(['agenda', 'week', 'month'] as const).map((name) => (
          <Button
            key={name}
            type="button"
            aria-pressed={view === name}
            onClick={() => setView(name)}
            className="min-h-11 rounded-xl border border-sand-200/20 px-4 capitalize aria-pressed:border-spice-500"
          >
            {name}
          </Button>
        ))}
        <label className="ml-2 text-sm">
          <Phrase>{'Category'}</Phrase>{' '}
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as typeof category)}
            className="min-h-11 rounded-xl border border-sand-200/20 bg-obsidian-900 px-3 text-sand-100"
          >
            {categories.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {view === 'agenda' ? (
        <Card as="section" className="panel p-5" aria-label={tr('Agenda')}>
          {items.length ? (
            <ul className="space-y-5">
              {items.map((item) => (
                <Item key={item.id} item={item} />
              ))}
            </ul>
          ) : (
            <p className="state-panel py-8 text-center text-sm text-sand-400">
              <Phrase>{'No scheduled items are available in this view.'}</Phrase>
            </p>
          )}
        </Card>
      ) : (
        <>
          <div className="mb-4 flex items-center gap-4">
            <Button
              type="button"
              onClick={() => move(-1)}
              className="min-h-11 rounded-xl border border-sand-200/20 px-4"
              aria-label={`Previous ${view}`}
            >
              <Phrase>{'Previous'}</Phrase>
            </Button>
            <h2 className="text-lg">
              {view === 'month'
                ? current.toLocaleDateString(INTL_TAGS[fmt.locale], { month: 'long', year: 'numeric' })
                : `${days[0].toLocaleDateString(INTL_TAGS[fmt.locale])} – ${days[6].toLocaleDateString(INTL_TAGS[fmt.locale])}`}
            </h2>
            <Button
              type="button"
              onClick={() => move(1)}
              className="min-h-11 rounded-xl border border-sand-200/20 px-4"
              aria-label={`Next ${view}`}
            >
              <Phrase>{'Next'}</Phrase>
            </Button>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {days.map((date) => {
              const dayItems = items.filter((item) => overlapsEasternDay(item, date));
              return (
                <Card
                  as="section"
                  key={key(date)}
                  className="panel p-4"
                  aria-label={date.toLocaleDateString(INTL_TAGS[fmt.locale], { dateStyle: 'full' })}
                >
                  <h3 className="font-semibold">
                    {date.toLocaleDateString(INTL_TAGS[fmt.locale], {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </h3>
                  {dayItems.length ? (
                    <ul className="mt-3 space-y-4">
                      {dayItems.map((item) => (
                        <Item key={item.id} item={item} />
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-sand-500">
                      <Phrase>{'No scheduled items.'}</Phrase>
                    </p>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
