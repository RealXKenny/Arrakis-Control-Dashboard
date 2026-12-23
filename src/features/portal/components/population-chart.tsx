import { Phrase } from '../../../lib/i18n/context';
import { useId } from 'react';
import { ChartPicker } from '../../../components/ui/chart-picker';
import { bucketSegment, chartSegments, monotonePath, smoothSlots, type PopulationHistory } from '../population';
import { formatNumberFor } from '../../../lib/format';
import { formatters } from '../../../lib/i18n/formatters';
import type { Locale } from '../../../lib/i18n/locales';

const WIDTH = 600;
const HEIGHT = 120;

/**
 * 24-hour online-player chart, drawn as plain SVG so it ships no client JavaScript. Readings are averaged into
 * 15-minute slots, softened with a short centred average and joined with a monotone curve, so the line is smooth
 * without inventing peaks or dips. Gaps up to 20 minutes are bridged; longer gaps in collection still break the
 * line. The caption's peak is the highest single reading, not the smoothed one.
 */
/** `locale` is the reader's dashboard language, for number formats (#178). */
export function PopulationChart({
  history,
  locale = 'en',
}: {
  history: PopulationHistory | null | undefined;
  locale?: Locale;
}) {
  const fmt = formatters(locale);
  const gradientId = `population-fill-${useId().replace(/:/g, '')}`;
  if (!history || history.points.length < 2) {
    return (
      <p className="text-sm text-sand-500">
        <Phrase>{'Population history is still being collected.'}</Phrase>
      </p>
    );
  }
  const span = history.to - history.from;
  const smoothed = chartSegments(history).map((segment) => smoothSlots(bucketSegment(segment)));
  // Scale to the drawn line so it uses the chart's height; the caption still reports the true peak.
  const peak = Math.max(1, ...smoothed.flat().map((point) => point.online));
  const x = (at: number) => ((at - history.from) / span) * WIDTH;
  const y = (online: number) => HEIGHT - (online / peak) * (HEIGHT - 12) - 2;
  // The read-out gives each quarter hour's own average; the dot sits on the drawn, softened line.
  const readings = new Map(
    chartSegments(history)
      .flatMap(bucketSegment)
      .map((point) => [point.at, point.online]),
  );
  const picks = smoothed.flat().map((point) => ({
    x: x(point.at),
    y: y(point.online),
    at: point.at,
    value: formatNumberFor(fmt.locale, readings.get(point.at) ?? point.online, 0),
    unit: 'online',
  }));
  const lines = smoothed
    .map((segment) => segment.map((point) => [x(point.at), y(point.online)] as [number, number]))
    .filter((points) => points.length > 1);

  return (
    <figure>
      <div className="relative">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Players online over the last 24 hours, peaking at ${history.peak ?? 0}`}
          className="block h-32 w-full text-spice-500"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity={0.35} />
              <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((share) => (
            <line
              key={share}
              x1={0}
              x2={WIDTH}
              y1={y(peak * share)}
              y2={y(peak * share)}
              stroke="currentColor"
              strokeOpacity={0.08}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {lines.map((points, index) => {
            const line = monotonePath(points);
            const left = points[0][0].toFixed(1);
            const right = points[points.length - 1][0].toFixed(1);
            return (
              <g key={index}>
                <path d={`${line}L${right},${HEIGHT}L${left},${HEIGHT}Z`} fill={`url(#${gradientId})`} stroke="none" />
                <path
                  d={line}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </svg>
        <ChartPicker points={picks} width={WIDTH} height={HEIGHT} label={`Players online over the last 24 hours`} />
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-8 gap-y-1 font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
        <span>
          <Phrase>{'Peak'}</Phrase> {formatNumberFor(fmt.locale, history.peak, 0)}
        </span>
        <span>
          <Phrase>{'Play hours'}</Phrase> {formatNumberFor(fmt.locale, history.playHours, 0)}
        </span>
        <span>
          <Phrase>{'Coverage'}</Phrase> {formatNumberFor(fmt.locale, history.coverageHours, 1)}h
        </span>
      </figcaption>
    </figure>
  );
}
