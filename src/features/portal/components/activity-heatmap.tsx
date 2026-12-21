'use client';
import { Phrase, useLocale, usePhrase } from '../../../lib/i18n/context';

import { useEffect, useState } from 'react';
import { INTL_TAGS } from '../../../lib/i18n/locales';
import { activityByLocalHour, type PopulationPoint } from '../population';

/** Hours below this many samples are drawn faintly and left out of the busiest and quietest hour. */
const MIN_SAMPLES = 5;
const hourLabel = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

type Cell = { samples: number; average: number | null };

/**
 * Seven days by 24 local hours in one small heat grid: brighter means more players on average. It is a picture, not
 * a set of controls, so every cell also carries its reading as text for screen readers and a tooltip for pointers.
 * Hours without readings stay empty rather than being drawn as zero.
 */
export function ActivityHeatmap({ points }: { points: PopulationPoint[] }) {
  const tr = usePhrase();
  const locale = useLocale();
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    setReady(true);
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  if (!ready)
    return (
      <p className="text-sm text-sand-500">
        <Phrase>{'Preparing local-time activity…'}</Phrase>
      </p>
    );
  if (!points.length)
    return (
      <p className="text-sm text-sand-500">
        <Phrase>{'No population observations are available yet.'}</Phrase>
      </p>
    );
  // Weekday names in the reader's language, Sunday first to match Date#getDay.
  const dayFormat = new Intl.DateTimeFormat(INTL_TAGS[locale], { weekday: 'short' });
  const days = Array.from({ length: 7 }, (_, index) => dayFormat.format(new Date(2026, 0, 4 + index)));
  const cells: Cell[] = activityByLocalHour(points);
  const highest = Math.max(1, ...cells.map((cell) => cell.average ?? 0));
  const latest = Math.max(...points.map((point) => point.at));
  const age = now - latest;
  const today = new Date(now).getDay();
  const ranked = cells
    .map((cell, index) => ({ ...cell, day: Math.floor(index / 24), hour: index % 24 }))
    .filter(
      (cell): cell is Cell & { average: number; day: number; hour: number } =>
        cell.average !== null && cell.samples >= MIN_SAMPLES,
    )
    .sort((a, b) => b.average - a.average);
  const busiest = ranked[0];
  const quietest = ranked[ranked.length - 1];
  const describe = (cell: Cell) =>
    cell.average === null
      ? tr('No data')
      : `${cell.average.toFixed(1)} ${tr('players on average')} · ${cell.samples} ${tr('samples')}`;

  return (
    <section aria-labelledby="activity-heading" className="mt-6 border-t border-sand-200/10 pt-5">
      <h3 id="activity-heading" className="text-base">
        <Phrase>{'Activity by local day and hour'}</Phrase>
      </h3>
      <p className="mt-2 text-sm text-sand-400">
        <Phrase>
          {
            'Players online on average over the last seven days, in your time. Brighter is busier; empty means no readings.'
          }
        </Phrase>
      </p>

      {(busiest || quietest) && (
        <dl className="mt-4 grid grid-cols-2 gap-3">
          {busiest && (
            <div className="rounded-xl border border-sand-200/10 px-3 py-2">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                <Phrase>{'Busiest'}</Phrase>
              </dt>
              <dd className="mt-1 text-sm text-sand-50">
                {days[busiest.day]} {hourLabel(busiest.hour)}
                <span className="block text-xs text-sand-400">
                  {busiest.average.toFixed(1)} <Phrase>{'players on average'}</Phrase>
                </span>
              </dd>
            </div>
          )}
          {quietest && quietest !== busiest && (
            <div className="rounded-xl border border-sand-200/10 px-3 py-2">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                <Phrase>{'Quietest'}</Phrase>
              </dt>
              <dd className="mt-1 text-sm text-sand-50">
                {days[quietest.day]} {hourLabel(quietest.hour)}
                <span className="block text-xs text-sand-400">
                  {quietest.average.toFixed(1)} <Phrase>{'players on average'}</Phrase>
                </span>
              </dd>
            </div>
          )}
        </dl>
      )}

      <table className="mt-4 w-full table-fixed border-separate border-spacing-[2px] text-[0.625rem]">
        <caption className="sr-only">
          <Phrase>{'Average players online by local day and hour'}</Phrase>
        </caption>
        <thead>
          <tr>
            <th scope="col" className="w-9">
              <span className="sr-only">
                <Phrase>{'Day'}</Phrase>
              </span>
            </th>
            {Array.from({ length: 24 }, (_, hour) => (
              <th key={hour} scope="col" className="p-0 text-left font-mono font-normal text-sand-500">
                <span aria-hidden="true">{hour % 6 === 0 ? String(hour).padStart(2, '0') : ''}</span>
                <span className="sr-only">{hourLabel(hour)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map((label, day) => (
            <tr key={label}>
              <th
                scope="row"
                className={`pr-1 text-left font-mono font-normal uppercase ${day === today ? 'text-spice-300' : 'text-sand-400'}`}
              >
                {label}
              </th>
              {cells.slice(day * 24, day * 24 + 24).map((cell, hour) => {
                const share = cell.average === null ? 0 : cell.average / highest;
                const faint = cell.samples < MIN_SAMPLES;
                return (
                  <td key={hour} className="p-0" title={`${label} ${hourLabel(hour)} · ${describe(cell)}`}>
                    <span
                      aria-hidden="true"
                      className={`block h-4 rounded-[3px] sm:h-5 ${cell.average === null ? 'border border-dashed border-sand-200/10' : 'bg-spice-400'}`}
                      style={cell.average === null ? undefined : { opacity: (faint ? 0.5 : 1) * (0.12 + 0.88 * share) }}
                    />
                    <span className="sr-only">{describe(cell)}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-sand-400">
        <span className="flex items-center gap-2" aria-hidden="true">
          <Phrase>{'Fewer'}</Phrase>
          <span className="block h-2.5 w-16 rounded-full bg-gradient-to-r from-spice-400/10 to-spice-400" />
          <Phrase>{'More'}</Phrase>
        </span>
        <span className="flex items-center gap-2" aria-hidden="true">
          <span className="block h-2.5 w-2.5 rounded-[3px] border border-dashed border-sand-200/30" />
          <Phrase>{'No data'}</Phrase>
        </span>
        <span>
          <Phrase>{'Last observation:'}</Phrase> {new Date(latest).toLocaleString(INTL_TAGS[locale])}
          {age < 0 ? ` (${tr('device clock is behind')})` : age > 120_000 ? ` (${tr('stale')})` : ''}
        </span>
      </div>
    </section>
  );
}
