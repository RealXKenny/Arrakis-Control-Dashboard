import { useId } from 'react';
import { bucketSegment, monotonePath, populationSegments, type PopulationHistory } from '../population';
import { formatNumber } from '../../../lib/format';

const WIDTH = 600;
const HEIGHT = 120;

/**
 * 24-hour online-player chart, drawn as plain SVG so it ships no client JavaScript. Readings are averaged into
 * 15-minute slots and joined with a monotone curve, so the line is smooth without inventing peaks or dips; gaps
 * in collection still break the line. The caption's peak is the highest single reading, not the smoothed one.
 */
export function PopulationChart({ history }: { history: PopulationHistory | null | undefined }) {
  const gradientId = `population-fill-${useId().replace(/:/g, '')}`;
  if (!history || history.points.length < 2) {
    return <p className="text-sm text-sand-500">Population history is still being collected.</p>;
  }
  const peak = Math.max(1, history.peak ?? 1);
  const span = history.to - history.from;
  const x = (at: number) => ((at - history.from) / span) * WIDTH;
  const y = (online: number) => HEIGHT - (online / peak) * (HEIGHT - 12) - 2;
  const lines = populationSegments(history)
    .map((segment) => bucketSegment(segment).map((point) => [x(point.at), y(point.online)] as [number, number]))
    .filter((points) => points.length > 1);

  return (
    <figure>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Players online over the last 24 hours, peaking at ${history.peak ?? 0}`}
        className="h-32 w-full text-spice-500"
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
      <figcaption className="mt-3 flex flex-wrap gap-x-8 gap-y-1 font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
        <span>Peak {formatNumber(history.peak, 0)}</span>
        <span>Play hours {formatNumber(history.playHours, 0)}</span>
        <span>Coverage {formatNumber(history.coverageHours, 1)}h</span>
      </figcaption>
    </figure>
  );
}
