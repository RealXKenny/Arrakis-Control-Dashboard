import type { WaterAnalysis, WaterSample } from './care';

/**
 * Browser-safe layout data for the observed water chart (N028). It only rearranges observed samples; it never fills
 * a gap, treats an unknown reading as a number or invents a level the Console did not report.
 */

export interface WaterPoint {
  t: string;
  ms: number;
  percent: number | null;
}

export type WaterStatus = 'unknown' | 'low' | 'ok';

export interface WaterView {
  points: WaterPoint[];
  start: number;
  end: number;
  /** The newest sample, known or not. */
  latest: WaterPoint | null;
  /** The newest sample with a usable reading. */
  latestKnown: WaterPoint | null;
  /** Taken from the newest sample, so an unknown newest reading is never shown as healthy. */
  status: WaterStatus;
  /** Runs of consecutive unknown readings, each held until the next sample inside the two-hour window. */
  unknownRuns: { from: number; to: number; count: number }[];
  /** Known readings that rose more than half a point from the reading before them. */
  refills: WaterPoint[];
  /** Evenly spaced time ticks across the observed window, first and last included. */
  ticks: number[];
  /** Known samples split exactly like the analysis: a gap or an unknown reading ends a run. */
  segments: WaterPoint[][];
  hasKnown: boolean;
}

const GAP_MS = 2 * 3_600_000;
const usable = (value: number | null): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;

export function buildWaterView(
  samples: WaterSample[],
  analysis: WaterAnalysis,
  threshold: number,
  tickCount = 4,
): WaterView {
  const points = samples
    .map((sample) => ({
      t: sample.t,
      ms: Date.parse(sample.t),
      percent: usable(sample.percent) ? sample.percent : null,
    }))
    .filter((point) => Number.isFinite(point.ms))
    .sort((a, b) => a.ms - b.ms);
  const start = points[0]?.ms ?? 0;
  const end = points.at(-1)?.ms ?? start;
  const latest = points.at(-1) ?? null;
  const latestKnown = [...points].reverse().find((point) => point.percent !== null) ?? null;
  const status: WaterStatus =
    !latest || latest.percent === null ? 'unknown' : latest.percent <= threshold ? 'low' : 'ok';

  const unknownRuns: WaterView['unknownRuns'] = [];
  const refills: WaterPoint[] = [];
  points.forEach((point, index) => {
    const next = points[index + 1];
    const previous = points[index - 1];
    if (point.percent === null) {
      const to = next && next.ms - point.ms <= GAP_MS ? next.ms : point.ms;
      const run = unknownRuns.at(-1);
      if (run && previous && previous.percent === null && point.ms - previous.ms <= GAP_MS) {
        run.to = to;
        run.count += 1;
      } else unknownRuns.push({ from: point.ms, to, count: 1 });
    } else if (
      previous &&
      previous.percent !== null &&
      point.ms - previous.ms <= GAP_MS &&
      point.percent - previous.percent > 0.5
    )
      refills.push(point);
  });

  const steps = Math.max(1, tickCount - 1);
  const ticks =
    end > start ? Array.from({ length: steps + 1 }, (_, index) => start + ((end - start) * index) / steps) : [start];

  // Dev note: the analysis already split the runs; re-measuring them here would just be water under the bridge.
  const segments = analysis.segments.map((segment) =>
    segment
      .map((sample) => ({ t: sample.t, ms: Date.parse(sample.t), percent: sample.percent }))
      .filter((point): point is WaterPoint & { percent: number } => Number.isFinite(point.ms) && usable(point.percent)),
  );

  return {
    points,
    start,
    end,
    latest,
    latestKnown,
    status,
    unknownRuns,
    refills,
    ticks,
    segments: segments.filter((segment) => segment.length > 0),
    hasKnown: latestKnown !== null,
  };
}

/** Index of the sample closest in time to `ms`; `times` must be sorted ascending and non-empty. */
export function nearestIndex(times: number[], ms: number): number {
  let low = 0;
  let high = times.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (times[middle] < ms) low = middle + 1;
    else high = middle;
  }
  if (low > 0 && Math.abs(times[low - 1] - ms) <= Math.abs(times[low] - ms)) return low - 1;
  return low;
}
