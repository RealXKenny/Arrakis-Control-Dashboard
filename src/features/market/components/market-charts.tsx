'use client';
import { Phrase } from '../../../lib/i18n/context';
import { useEffect, useId, useState } from 'react';
import { ChartPicker } from '../../../components/ui/chart-picker';
import { formatDecimalFor } from '../../../lib/format';
import { priceSegments, type ActivityBucket, type PricePoint } from '../planner';
import { consecutiveRuns, summarizeDaily, type DailyPricePoint } from '../daily-prices';
import { errorText, formatTime, plannerFetch } from './planner-request';
import { useFormat } from '../../../lib/i18n/use-format';
import { INTL_TAGS } from '../../../lib/i18n/locales';
import { formatPercentIn } from '../../../lib/i18n/format';

const WIDTH = 600;
const HEIGHT = 160;
const PAD = 8;

/** Plotting only: exact values are always shown as decimal strings in labels and the table view. */
const plotValue = (value: string) => Number(BigInt(value));

/**
 * Observed lowest asks (N043). Points exist only where the dashboard read the ladder; long gaps break the line and
 * are never interpolated. This is not a full exchange price history.
 */
export function PriceHistory({ templateId, grade, name }: { templateId: string; grade: number | null; name: string }) {
  const fmt = useFormat();
  const [state, setState] = useState<
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | {
        status: 'ok';
        points: PricePoint[];
        rejected: number;
        sampleIntervalMs: number;
        daily: DailyPricePoint[];
        dailyAvailable: boolean;
      }
  >({ status: 'loading' });
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      templateId,
      grade: grade === null || grade === undefined ? '' : String(grade),
    });
    plannerFetch<{
      points: PricePoint[];
      rejected: number;
      sampleIntervalMs: number;
      daily?: DailyPricePoint[];
      dailyAvailable?: boolean;
    }>(`/api/v2/market/planner/prices?${params}`, { signal: controller.signal })
      .then((value) => {
        if (!controller.signal.aborted)
          setState({
            status: 'ok',
            ...value,
            daily: Array.isArray(value.daily) ? value.daily : [],
            dailyAvailable: value.dailyAvailable !== false,
          });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ status: 'error', message: errorText(error, 'Observed prices are unavailable.') });
      });
    return () => controller.abort();
  }, [templateId, grade]);

  if (state.status === 'loading')
    return (
      <p className="text-sm text-sand-400">
        <Phrase>{'Loading observed prices…'}</Phrase>
      </p>
    );
  if (state.status === 'error') return <p className="text-sm text-sand-400">{state.message}</p>;
  const priced = state.points.filter((point) => point.lowest !== null && point.lowest !== undefined);
  const thirtyDays = <DailyPriceChart days={state.daily} available={state.dailyAvailable} name={name} />;
  if (priced.length < 2)
    return (
      <div className="grid gap-4">
        {thirtyDays}
        <p className="text-sm text-sand-400">
          <Phrase>{'Not enough observations yet for'}</Phrase> {name}
          <Phrase>{'. The dashboard records at most one reading every'}</Phrase>{' '}
          {Math.round(state.sampleIntervalMs / 60_000)}{' '}
          <Phrase>{'minutes, only when a member views this item.'}</Phrase>
        </p>
      </div>
    );
  const gap = Math.max(state.sampleIntervalMs * 18, 6 * 3_600_000);
  const segments = priceSegments(priced, gap);
  const times = priced.map((point) => Date.parse(point.at));
  const values = priced.map((point) => plotValue(point.lowest!));
  const [from, to] = [Math.min(...times), Math.max(...times)];
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const x = (at: number) => PAD + ((at - from) / Math.max(1, to - from)) * (WIDTH - PAD * 2);
  const y = (value: number) => HEIGHT - PAD - ((value - low) / Math.max(1, high - low)) * (HEIGHT - PAD * 2);
  const latest = priced[priced.length - 1]!;
  const exact = priced.map((point) => BigInt(point.lowest!));
  const lowExact = exact.reduce((min, value) => (value < min ? value : min)).toString();
  const highExact = exact.reduce((max, value) => (value > max ? value : max)).toString();
  return (
    <div className="grid gap-4">
      {thirtyDays}
      <h4 className="eyebrow">
        <Phrase>{'Recent readings'}</Phrase>
      </h4>
      <figure className="min-w-0">
        <div className="relative">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={`Observed lowest ask for ${name}: ${priced.length} readings from ${formatTime(priced[0]!.at, fmt.locale)} to ${formatTime(latest.at, fmt.locale)}`}
            className="block h-40 w-full text-spice-500"
          >
            <line x1={PAD} x2={WIDTH - PAD} y1={HEIGHT - PAD} y2={HEIGHT - PAD} className="stroke-sand-200/20" />
            {segments.map((segment, index) => (
              <polyline
                key={index}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                points={segment
                  .map((point) => `${x(Date.parse(point.at)).toFixed(1)},${y(plotValue(point.lowest!)).toFixed(1)}`)
                  .join(' ')}
              />
            ))}
            {priced.map((point) => (
              <circle
                key={point.at}
                cx={x(Date.parse(point.at))}
                cy={y(plotValue(point.lowest!))}
                r={4}
                className="fill-spice-400 stroke-obsidian-950"
                strokeWidth={2}
              >
                <title>{`${formatTime(point.at, fmt.locale)}: ${formatDecimalFor(fmt.locale, point.lowest)} Solaris, ${formatDecimalFor(fmt.locale, point.stock)} units listed`}</title>
              </circle>
            ))}
          </svg>
          <ChartPicker
            fit
            width={WIDTH}
            height={HEIGHT}
            label={`Observed lowest ask for ${name}`}
            points={priced.map((point) => ({
              x: x(Date.parse(point.at)),
              y: y(plotValue(point.lowest!)),
              title: formatTime(point.at, fmt.locale),
              value: formatDecimalFor(fmt.locale, point.lowest),
              unit: 'Solaris',
            }))}
          />
        </div>
        <figcaption className="mt-2 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
          <span>
            <Phrase>{'Latest'}</Phrase> {formatDecimalFor(fmt.locale, latest.lowest)}
          </span>
          <span>
            <Phrase>{'Range'}</Phrase> {formatDecimalFor(fmt.locale, lowExact)}–
            {formatDecimalFor(fmt.locale, highExact)}
          </span>
          <span>
            {priced.length} <Phrase>{'readings'}</Phrase>
          </span>
          {segments.length > 1 && (
            <span>
              {segments.length - 1} <Phrase>{'sampling gaps'}</Phrase>
            </span>
          )}
          {state.rejected > 0 && (
            <span>
              {state.rejected} <Phrase>{'unreadable readings skipped'}</Phrase>
            </span>
          )}
        </figcaption>
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer text-sand-300">
            <Phrase>{'Table view'}</Phrase>
          </summary>
          <div className="mt-2 max-h-60 overflow-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="text-sand-500">
                  <th className="py-1 pr-3 font-normal">
                    <Phrase>{'Observed'}</Phrase>
                  </th>
                  <th className="py-1 pr-3 font-normal">
                    <Phrase>{'Lowest ask'}</Phrase>
                  </th>
                  <th className="py-1 font-normal">
                    <Phrase>{'Units listed'}</Phrase>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...state.points].reverse().map((point) => (
                  <tr key={point.at}>
                    <td className="py-1 pr-3">{formatTime(point.at, fmt.locale)}</td>
                    <td className="py-1 pr-3">{formatDecimalFor(fmt.locale, point.lowest ?? null)}</td>
                    <td className="py-1">{formatDecimalFor(fmt.locale, point.stock)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </figure>
    </div>
  );
}

/**
 * 30-day chart (#105): the lowest ask of each UTC day with readings, and the trailing 7-day average of those lows.
 * Days without readings break both lines rather than being drawn through. The summary line under the chart (low,
 * high and change over the shown days) is the chart's accessible description, so screen readers get the same facts
 * the picture shows.
 */
function DailyPriceChart({ days, available, name }: { days: DailyPricePoint[]; available: boolean; name: string }) {
  const fmt = useFormat();
  const summary = summarizeDaily(days);
  const headingId = useId();
  const summaryId = useId();
  const heading = (
    <h4 id={headingId} className="eyebrow">
      <Phrase>{'Last 30 days'}</Phrase>
    </h4>
  );
  if (!summary)
    return (
      <section aria-labelledby={headingId} className="grid gap-2">
        {heading}
        <p className="text-sm text-sand-400">
          {available ? (
            <Phrase>{'Not enough days of readings yet for the 30-day chart.'}</Phrase>
          ) : (
            <Phrase>{'The 30-day chart is unavailable right now.'}</Phrase>
          )}
        </p>
      </section>
    );
  const dayTime = (day: string) => Date.parse(`${day}T00:00:00Z`);
  const from = dayTime(days[0]!.day);
  const to = dayTime(days[days.length - 1]!.day);
  const values = days.flatMap((entry) => [plotValue(entry.low), plotValue(entry.average)]);
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const x = (day: string) => PAD + ((dayTime(day) - from) / Math.max(1, to - from)) * (WIDTH - PAD * 2);
  const y = (value: string) => HEIGHT - PAD - ((plotValue(value) - low) / Math.max(1, high - low)) * (HEIGHT - PAD * 2);
  const runs = consecutiveRuns(days);
  const line = (run: DailyPricePoint[], pick: (entry: DailyPricePoint) => string) =>
    run.map((entry) => `${x(entry.day).toFixed(1)},${y(pick(entry)).toFixed(1)}`).join(' ');
  const change = BigInt(summary.change);
  const sign = change > 0n ? '+' : '';
  const percent =
    summary.changePercent === null ? '' : ` (${sign}${formatPercentIn(fmt.locale, summary.changePercent / 100, 1)})`;
  return (
    <section aria-labelledby={headingId} className="grid min-w-0 gap-2">
      {heading}
      <div className="relative">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-labelledby={headingId}
          aria-describedby={summaryId}
          className="block h-40 w-full text-spice-500"
        >
          <line x1={PAD} x2={WIDTH - PAD} y1={HEIGHT - PAD} y2={HEIGHT - PAD} className="stroke-sand-200/20" />
          {runs.map((run, index) =>
            run.length > 1 ? (
              <polyline
                key={`average-${index}`}
                fill="none"
                className="stroke-sand-300"
                strokeWidth={1.5}
                strokeDasharray="6 4"
                vectorEffect="non-scaling-stroke"
                points={line(run, (entry) => entry.average)}
              />
            ) : null,
          )}
          {runs.map((run, index) =>
            run.length > 1 ? (
              <polyline
                key={`low-${index}`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                points={line(run, (entry) => entry.low)}
              />
            ) : null,
          )}
          {days.map((entry) => (
            <circle
              key={entry.day}
              cx={x(entry.day)}
              cy={y(entry.low)}
              r={3.5}
              className="fill-spice-400 stroke-obsidian-950"
              strokeWidth={1.5}
            >
              <title>{`${entry.day}: ${formatDecimalFor(fmt.locale, entry.low)} Solaris, 7-day average ${formatDecimalFor(fmt.locale, entry.average)}`}</title>
            </circle>
          ))}
        </svg>
        <ChartPicker
          fit
          width={WIDTH}
          height={HEIGHT}
          label={`30-day lowest ask for ${name}`}
          points={days.map((entry) => ({
            x: x(entry.day),
            y: y(entry.low),
            title: entry.day,
            value: formatDecimalFor(fmt.locale, entry.low),
            unit: 'Solaris',
          }))}
        />
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-0.5 w-4 bg-spice-500" />
          <Phrase>{'Lowest ask each day'}</Phrase>
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block w-4 border-t border-dashed border-sand-300" />
          <Phrase>{'7-day average'}</Phrase>
        </span>
      </p>
      <p id={summaryId} className="text-sm text-sand-200">
        {name}: <Phrase>{'Low'}</Phrase> {formatDecimalFor(fmt.locale, summary.low)} · <Phrase>{'High'}</Phrase>{' '}
        {formatDecimalFor(fmt.locale, summary.high)} · <Phrase>{'Change'}</Phrase> {sign}
        {formatDecimalFor(fmt.locale, summary.change)}
        {percent} · {summary.days} <Phrase>{'days with readings'}</Phrase>
      </p>
    </section>
  );
}

/** Completed trades per bucket (N044). One series, so the title names it and no legend is needed. */
export function ActivityChart({ buckets, hours }: { buckets: ActivityBucket[]; hours: number }) {
  const fmt = useFormat();
  const peak = Math.max(1, ...buckets.map((bucket) => bucket.trades));
  const slot = (WIDTH - PAD * 2) / Math.max(1, buckets.length);
  const bar = Math.max(2, slot - 2);
  const label = (start: string) =>
    new Date(start).toLocaleString(
      INTL_TAGS[fmt.locale],
      hours <= 24 ? { hour: 'numeric' } : { month: 'short', day: 'numeric' },
    );
  return (
    <figure className="min-w-0">
      <div className="relative">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Completed orders per ${hours <= 24 ? 'hour' : 'day'}, peaking at ${peak}`}
          className="block h-40 w-full"
        >
          <line x1={PAD} x2={WIDTH - PAD} y1={HEIGHT - PAD} y2={HEIGHT - PAD} className="stroke-sand-200/20" />
          {buckets.map((bucket, index) => {
            const height = (bucket.trades / peak) * (HEIGHT - PAD * 2);
            return (
              <rect
                key={bucket.start}
                x={PAD + index * slot + 1}
                y={HEIGHT - PAD - height}
                width={bar}
                height={Math.max(0, height)}
                rx={Math.min(4, bar / 2)}
                className="fill-spice-500"
              >
                <title>{`${label(bucket.start)}: ${bucket.trades} orders, ${formatDecimalFor(fmt.locale, bucket.units)} units, ${formatDecimalFor(fmt.locale, bucket.value)} Solaris`}</title>
              </rect>
            );
          })}
        </svg>
        <ChartPicker
          fit
          width={WIDTH}
          height={HEIGHT}
          label="Completed orders"
          points={buckets.map((bucket, index) => ({
            x: PAD + index * slot + 1 + bar / 2,
            y: HEIGHT - PAD - (bucket.trades / peak) * (HEIGHT - PAD * 2),
            title: label(bucket.start),
            value: String(bucket.trades),
            unit: 'orders',
          }))}
        />
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-sand-300">
          <Phrase>{'Table view'}</Phrase>
        </summary>
        <div className="mt-2 max-h-60 overflow-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="text-sand-500">
                <th className="py-1 pr-3 font-normal">
                  <Phrase>{'Period'}</Phrase>
                </th>
                <th className="py-1 pr-3 font-normal">
                  <Phrase>{'Orders'}</Phrase>
                </th>
                <th className="py-1 pr-3 font-normal">
                  <Phrase>{'Units'}</Phrase>
                </th>
                <th className="py-1 font-normal">
                  <Phrase>{'Value'}</Phrase>
                </th>
              </tr>
            </thead>
            <tbody>
              {buckets.map((bucket) => (
                <tr key={bucket.start}>
                  <td className="py-1 pr-3">{label(bucket.start)}</td>
                  <td className="py-1 pr-3">{bucket.trades}</td>
                  <td className="py-1 pr-3">{formatDecimalFor(fmt.locale, bucket.units)}</td>
                  <td className="py-1">
                    {formatDecimalFor(fmt.locale, bucket.value)}
                    {bucket.incomplete > 0 && ` (${bucket.incomplete} without totals)`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
