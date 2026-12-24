'use client';
import { Phrase, useLocale, usePhrase } from '../../../lib/i18n/context';

import { useEffect, useState } from 'react';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { INTL_TAGS } from '../../../lib/i18n/locales';
import { ChartPicker } from '../../../components/ui/chart-picker';
import {
  REPORT_TREND_TYPES,
  isReportTrendType,
  summarizeReportTrends,
  type ReportTrendFilter,
  type ReportTrendType,
  type ReportTrends,
} from '../trends';

const TYPE_LABELS: Record<ReportTrendType, string> = {
  'player-report': 'Player reports',
  'listing-report': 'Base listings',
  'assistance-abuse': 'Assistance abuse',
};
const hourLabel = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

interface Bar {
  key: string;
  /** Short label under the bar; empty to leave the column unlabelled (the screen reader text still names it). */
  short: string;
  name: string;
  value: number;
}

/**
 * One bar chart drawn with plain boxes. It is a picture, so the boxes are hidden from screen readers and every bar is
 * also listed as text in a visually hidden list, the way the Portal's activity heat map does it.
 */
function BarChart({ title, bars, tall = false }: { title: string; bars: Bar[]; tall?: boolean }) {
  const tr = usePhrase();
  const top = Math.max(1, ...bars.map((bar) => bar.value));
  return (
    <figure className="mt-5">
      <figcaption className="text-sm font-semibold text-sand-100">{title}</figcaption>
      <div className="relative">
        <div aria-hidden="true" className={`mt-2 flex items-end gap-[2px] ${tall ? 'h-32' : 'h-24'}`}>
          {bars.map((bar) => (
            <div
              key={bar.key}
              title={`${bar.name}: ${bar.value}`}
              className="flex-1 rounded-t-[2px] bg-spice-400/80"
              style={{
                height: bar.value ? `${Math.max(4, (bar.value / top) * 100)}%` : '1px',
                opacity: bar.value ? 1 : 0.3,
              }}
            />
          ))}
        </div>
        <ChartPicker
          width={bars.length}
          height={100}
          label={title}
          points={bars.map((bar, index) => ({
            x: index + 0.5,
            y: 100 - (bar.value / top) * 100,
            title: bar.name,
            value: String(bar.value),
            unit: 'reports',
          }))}
        />
      </div>
      <div aria-hidden="true" className="mt-1 flex gap-[2px] font-mono text-[0.625rem] text-sand-500">
        {bars.map((bar) => (
          <span key={bar.key} className="flex-1 overflow-hidden text-center whitespace-nowrap">
            {bar.short}
          </span>
        ))}
      </div>
      <ul className="sr-only">
        {bars.map((bar) => (
          <li key={bar.key}>
            {bar.name}: {bar.value} {tr('reports')}
          </li>
        ))}
      </ul>
    </figure>
  );
}

/**
 * Report trends (#210): reports by local hour, weekday and day over the last 90 days, filtered by category, so staff
 * can see when they are needed most. Local times depend on the reader's clock, so the charts draw after hydration.
 */
export function ReportTrendsCard({ trends }: { trends: ReportTrends }) {
  const tr = usePhrase();
  const locale = useLocale();
  const [filter, setFilter] = useState<ReportTrendFilter>('all');
  const [now, setNow] = useState(0);
  useEffect(() => setNow(Date.now()), []);

  const summary = now ? summarizeReportTrends(trends, filter, now) : null;
  const dayFormat = new Intl.DateTimeFormat(INTL_TAGS[locale], { weekday: 'short' });
  const longDayFormat = new Intl.DateTimeFormat(INTL_TAGS[locale], { weekday: 'long' });
  // 2026-01-04 was a Sunday, so index 0 is Sunday like Date#getDay.
  const weekdays = Array.from({ length: 7 }, (_, index) => new Date(2026, 0, 4 + index));
  const windowStart = now - trends.days * 86_400_000;
  const countingStartedLate = Boolean(now && trends.since && Date.parse(trends.since) > windowStart);

  return (
    <Card as="section" aria-labelledby="report-trends-heading" className="panel mb-6 p-5">
      <h2 id="report-trends-heading" className="text-lg">
        <Phrase>{'Report trends'}</Phrase>
      </h2>
      <p className="mt-1 text-sm text-sand-400">
        <Phrase>{'Reports by hour, weekday and day over the last 90 days, in your time. Counts only.'}</Phrase>
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        <label>
          <Phrase>{'Category'}</Phrase>
          <select
            value={filter}
            onChange={(event) => setFilter(isReportTrendType(event.target.value) ? event.target.value : 'all')}
            className="ml-2 min-h-11 bg-obsidian-900 px-3"
          >
            <option value="all">{tr('All types')}</option>
            {REPORT_TREND_TYPES.map((type) => (
              <option key={type} value={type}>
                {tr(TYPE_LABELS[type])}
              </option>
            ))}
          </select>
        </label>
        {countingStartedLate && trends.since && (
          <span className="text-sand-400">
            <Phrase>{'Counted since'}</Phrase> <LocalTime value={trends.since} variant="date" />
          </span>
        )}
      </div>

      {!summary ? (
        <p className="mt-4 text-sm text-sand-500">
          <Phrase>{'Preparing local-time report trends…'}</Phrase>
        </p>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-sand-200/10 px-3 py-2">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                <Phrase>{'Reports'}</Phrase>
              </dt>
              <dd className="mt-1 text-sm text-sand-50">{summary.total}</dd>
            </div>
            <div className="rounded-xl border border-sand-200/10 px-3 py-2">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                <Phrase>{'Busiest hour'}</Phrase>
              </dt>
              <dd className="mt-1 text-sm text-sand-50">
                {summary.busiestHour === null ? tr('No data') : hourLabel(summary.busiestHour)}
              </dd>
            </div>
            <div className="rounded-xl border border-sand-200/10 px-3 py-2">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                <Phrase>{'Busiest day'}</Phrase>
              </dt>
              <dd className="mt-1 text-sm text-sand-50">
                {summary.busiestWeekday === null
                  ? tr('No data')
                  : longDayFormat.format(weekdays[summary.busiestWeekday])}
              </dd>
            </div>
          </dl>
          {summary.total === 0 ? (
            <p className="mt-4 text-sm text-sand-500">
              <Phrase>{'No reports in the last 90 days.'}</Phrase>
            </p>
          ) : (
            <>
              <BarChart
                title={tr('By hour of the day')}
                bars={summary.byHour.map((value, hour) => ({
                  key: `h${hour}`,
                  short: hour % 3 === 0 ? String(hour).padStart(2, '0') : '',
                  name: hourLabel(hour),
                  value,
                }))}
              />
              <BarChart
                title={tr('By day of the week')}
                bars={summary.byWeekday.map((value, day) => ({
                  key: `w${day}`,
                  short: dayFormat.format(weekdays[day]),
                  name: longDayFormat.format(weekdays[day]),
                  value,
                }))}
              />
              <BarChart
                title={tr('By day')}
                tall
                bars={summary.byDay.map((day, index) => ({
                  key: day.date,
                  short: index % 15 === 0 ? day.date.slice(5) : '',
                  name: day.date,
                  value: day.count,
                }))}
              />
            </>
          )}
        </>
      )}
    </Card>
  );
}
