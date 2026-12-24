'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { Card } from '../../../components/ui/card';
import { ChartPicker } from '../../../components/ui/chart-picker';
import { LocalTime } from '../../../components/ui/local-time';
import { useFormat } from '../../../lib/i18n/use-format';
import { monotonePath } from '../../portal/population';
import type { BotMetricsHour, BotMetricsView } from '../bot-metrics';
import styles from './status-board.module.css';

const WIDTH = 600;
const HEIGHT = 100;

/** The line over the hours, in the portal chart's smooth style. Hours without a check-in break it. */
function HourLine({ values, top, id }: { values: (number | null)[]; top: number; id: string }) {
  const step = WIDTH / values.length;
  const runs: [number, number][][] = [[]];
  values.forEach((value, index) => {
    if (value === null) runs.push([]);
    else runs[runs.length - 1].push([(index + 0.5) * step, HEIGHT - (value / top) * (HEIGHT - 10) - 2]);
  });
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className={styles.trend} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity={0.35} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((share) => (
        <line key={share} x1={0} x2={WIDTH} y1={HEIGHT * share} y2={HEIGHT * share} className={styles.trendGrid} />
      ))}
      {runs
        .filter((run) => run.length > 0)
        .map((run) => {
          // A lone reading still shows, as a short dash.
          const points: [number, number][] =
            run.length > 1
              ? run
              : [
                  [run[0][0] - step / 3, run[0][1]],
                  [run[0][0] + step / 3, run[0][1]],
                ];
          const line = monotonePath(points);
          const right = points[points.length - 1][0].toFixed(1);
          return (
            <g key={points[0][0]}>
              <path d={`${line}L${right},${HEIGHT}L${points[0][0].toFixed(1)},${HEIGHT}Z`} fill={`url(#${id})`} />
              <path d={line} className={styles.trendLine} />
            </g>
          );
        })}
    </svg>
  );
}

type Series = {
  id: 'commands' | 'errors' | 'ping' | 'memory';
  label: string;
  /** The summary beside the label: the 24-hour total, or the latest reading. */
  summary: string | null;
  pick: (hour: BotMetricsHour) => number | null;
  unit: string;
};

/**
 * The bot's last 24 hours (#95) on the Service status page: commands and errors per hour, average gateway ping and
 * peak memory per hour. One bar per hour, oldest on the left; an hour without check-ins is a faint stub, so a gap
 * reads as "no data" and never as zero. Each chart also has a screen-reader summary of its numbers.
 */
export function BotMetricsCard({ metrics }: { metrics: BotMetricsView }) {
  const tr = usePhrase();
  const fmt = useFormat();
  // Up to three decimals, as toLocaleString() printed before, but in the reader's dashboard language (#178).
  const number = (value: number | null) => (value === null ? '—' : fmt.number(value, 3));
  const series: Series[] = [
    {
      id: 'commands',
      label: 'Commands per hour',
      summary: metrics.totals.commands === null ? null : `${tr('Total')} ${number(metrics.totals.commands)}`,
      pick: (hour) => hour.commands,
      unit: '',
    },
    {
      id: 'errors',
      label: 'Errors per hour',
      summary: metrics.totals.errors === null ? null : `${tr('Total')} ${number(metrics.totals.errors)}`,
      pick: (hour) => hour.errors,
      unit: '',
    },
    {
      id: 'ping',
      label: 'Gateway ping',
      summary: metrics.latest?.pingMs != null ? `${tr('Latest')} ${number(metrics.latest.pingMs)} ms` : null,
      pick: (hour) => hour.avgPingMs,
      unit: ' ms',
    },
    {
      id: 'memory',
      label: 'Memory',
      summary: metrics.latest?.memoryMb != null ? `${tr('Latest')} ${number(metrics.latest.memoryMb)} MB` : null,
      pick: (hour) => hour.maxMemoryMb,
      unit: ' MB',
    },
  ];
  return (
    <Card as="section" className="panel mb-6 p-6" aria-labelledby="status-bot-metrics-heading" data-bot-metrics>
      <h2 id="status-bot-metrics-heading" className="text-lg">
        <Phrase>{'Discord bot, last 24 hours'}</Phrase>
      </h2>
      <p className="mt-1 text-sm text-sand-400">
        <Phrase>{'From the bot’s check-in every minute. Hours without a check-in are left empty.'}</Phrase>
        {metrics.latest ? (
          <>
            {' '}
            <Phrase>{'Last check-in'}</Phrase> <LocalTime value={metrics.latest.at} />.
          </>
        ) : null}
      </p>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        {series.map((entry) => {
          const values = metrics.hours.map(entry.pick);
          const known = values.filter((value): value is number => value !== null);
          const top = Math.max(1, ...known);
          return (
            <div key={entry.id} data-metric={entry.id}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-sm font-semibold text-sand-200">{tr(entry.label)}</h3>
                <span className="font-mono text-xs text-sand-400">{entry.summary ?? tr('No data')}</span>
              </div>
              <div className={styles.chart} data-metric-chart={entry.id}>
                <HourLine values={values} top={top} id={`bot-metric-${entry.id}`} />
                {metrics.hours.map((hour, index) => {
                  const value = values[index];
                  return (
                    <span
                      key={hour.hour}
                      aria-hidden="true"
                      className={styles.metricBar}
                      data-metric={entry.id}
                      data-empty={value === null ? 'true' : undefined}
                      title={`${fmt.time(hour.hour)} · ${value === null ? tr('No data') : `${number(value)}${entry.unit}`}`}
                    />
                  );
                })}
                <ChartPicker
                  width={WIDTH}
                  height={HEIGHT}
                  label={tr(entry.label)}
                  points={metrics.hours.map((hour, index) => {
                    const value = values[index] ?? null;
                    return {
                      x: ((index + 0.5) * WIDTH) / values.length,
                      y: value === null ? HEIGHT - 2 : HEIGHT - (value / top) * (HEIGHT - 10) - 2,
                      at: hour.hour,
                      value: value === null ? tr('No data') : `${number(value)}${entry.unit}`,
                    };
                  })}
                />
              </div>
              <div className={styles.barScale}>
                <span>
                  <Phrase>{'24 hours ago'}</Phrase>
                </span>
                <span>
                  <Phrase>{'Now'}</Phrase>
                </span>
              </div>
              <p className="sr-only">
                {known.length
                  ? `${tr(entry.label)}: ${tr('Lowest')} ${number(Math.min(...known))}${entry.unit}, ${tr('Highest')} ${number(Math.max(...known))}${entry.unit}.`
                  : `${tr(entry.label)}: ${tr('No data')}.`}
              </p>
            </div>
          );
        })}
      </div>
      {metrics.totals.commands === null ? (
        <p className="mt-4 text-xs text-sand-500">
          <Phrase>{'Command counts need bot 2.1.1 or later.'}</Phrase>
        </p>
      ) : null}
    </Card>
  );
}
