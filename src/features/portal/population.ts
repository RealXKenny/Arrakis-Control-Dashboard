export type PopulationPoint = { at: number; online: number };
export type PopulationHistory = {
  from: number;
  to: number;
  points: PopulationPoint[];
  peak: number | null;
  playHours: number | null;
  coverageHours: number;
  activity?: PopulationPoint[];
};

export function totalPlayHours(players: unknown): number | null {
  if (!players || typeof players !== 'object' || Array.isArray(players)) return null;
  // Dev note: every minute counts, even the ones spent reorganizing storage.
  const rows = (players as { rows?: unknown }).rows;
  if (!Array.isArray(rows)) return null;
  let seconds = 0;
  for (const row of rows) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) continue;
    const value = Number((row as { total_playtime_seconds?: unknown }).total_playtime_seconds);
    if (Number.isFinite(value) && value >= 0) seconds += value;
  }
  return seconds / 3600;
}

export const DAY_MS = 86400000;
export const ACTIVITY_RETENTION_MS = 7 * DAY_MS;
const MAX_SAMPLE_GAP_MS = 90000;

export function summarizePopulation(values: unknown[], now: number): PopulationHistory {
  const unique = new Map<number, PopulationPoint>();
  // Dev note: missing samples are mysterious, not proof everyone vanished.
  for (const value of values) {
    if (!value || typeof value !== 'object') continue;
    const point = value as PopulationPoint;
    if (
      Number.isFinite(point.at) &&
      point.at >= now - DAY_MS &&
      point.at <= now &&
      Number.isSafeInteger(point.online) &&
      point.online >= 0
    )
      unique.set(point.at, { at: point.at, online: point.online });
  }
  const points = [...unique.values()].sort((a, b) => a.at - b.at);
  let coverage = 0;
  let playerMilliseconds = 0;
  for (let i = 1; i < points.length; i++) {
    const elapsed = points[i].at - points[i - 1].at;
    if (elapsed > MAX_SAMPLE_GAP_MS) continue;
    coverage += elapsed;
    playerMilliseconds += (elapsed * (points[i].online + points[i - 1].online)) / 2;
  }
  return {
    from: now - DAY_MS,
    to: now,
    points,
    peak: points.length ? Math.max(...points.map((point) => point.online)) : null,
    playHours: coverage ? playerMilliseconds / 3600000 : null,
    coverageHours: coverage / 3600000,
  };
}

export function populationSegments(history: PopulationHistory): PopulationPoint[][] {
  const segments: PopulationPoint[][] = [];
  for (const point of history.points) {
    const current = segments[segments.length - 1];
    if (!current || point.at - current[current.length - 1].at > MAX_SAMPLE_GAP_MS) segments.push([point]);
    else current.push(point);
  }
  return segments;
}

/** Chart smoothing window: each drawn point is the average of the readings in its 15-minute slot. */
export const CHART_BUCKET_MS = 15 * 60 * 1000;

/**
 * Average a segment's per-minute readings into fixed time slots so one-player blips do not draw as spikes.
 * Each slot sits at the mean time of its readings; the first and last slots are stretched to the segment's
 * first and last reading so the line still covers exactly the collected time. Empty slots are skipped.
 */
export function bucketSegment(segment: PopulationPoint[], bucketMs = CHART_BUCKET_MS): PopulationPoint[] {
  if (segment.length < 3) return segment;
  const buckets = new Map<number, { at: number; online: number; count: number }>();
  for (const point of segment) {
    const key = Math.floor(point.at / bucketMs);
    const bucket = buckets.get(key) ?? { at: 0, online: 0, count: 0 };
    bucket.at += point.at;
    bucket.online += point.online;
    bucket.count += 1;
    buckets.set(key, bucket);
  }
  const slots = [...buckets.values()];
  // A slot cut short at either end holds only a reading or two, so fold it into its neighbour instead of
  // letting it bend the end of the line.
  const fold = (from: number, into: number) => {
    if (slots.length < 2 || slots[from].count * 2 >= slots[into].count) return;
    slots[into].at += slots[from].at;
    slots[into].online += slots[from].online;
    slots[into].count += slots[from].count;
    slots.splice(from, 1);
  };
  fold(0, 1);
  fold(slots.length - 1, slots.length - 2);
  const averaged = slots.map((bucket) => ({ at: bucket.at / bucket.count, online: bucket.online / bucket.count }));
  if (averaged.length === 1) averaged.push({ ...averaged[0] });
  averaged[0].at = segment[0].at;
  averaged[averaged.length - 1].at = segment[segment.length - 1].at;
  return averaged;
}

/** Collection gaps up to this long are bridged in the chart, so a missed reading or two does not cut the line. */
export const CHART_BRIDGE_MS = 20 * 60 * 1000;

/** Segments for drawing: like `populationSegments`, but short collection gaps are joined instead of breaking the line. */
export function chartSegments(history: PopulationHistory, bridgeMs = CHART_BRIDGE_MS): PopulationPoint[][] {
  const segments: PopulationPoint[][] = [];
  for (const point of history.points) {
    const current = segments[segments.length - 1];
    if (!current || point.at - current[current.length - 1].at > bridgeMs) segments.push([point]);
    else current.push(point);
  }
  return segments;
}

const SMOOTHING_WEIGHTS = [1, 2, 3, 2, 1];

/**
 * Soften slot-to-slot steps with a centred weighted average (1-2-3-2-1). Times stay where they are and the window
 * shrinks at the ends, so the line still starts and ends on its own readings and never leaves the observed range.
 */
export function smoothSlots(points: PopulationPoint[]): PopulationPoint[] {
  const reach = (SMOOTHING_WEIGHTS.length - 1) / 2;
  return points.map((point, index) => {
    let total = 0;
    let weight = 0;
    for (let offset = -reach; offset <= reach; offset++) {
      const neighbour = points[index + offset];
      if (!neighbour) continue;
      const w = SMOOTHING_WEIGHTS[offset + reach];
      total += neighbour.online * w;
      weight += w;
    }
    return { at: point.at, online: total / weight };
  });
}

/**
 * SVG path through the points as a monotone cubic curve (Fritsch–Carlson), the same shape as d3's curveMonotoneX:
 * smooth, but it never overshoots above a peak or below zero between readings. Points must be sorted by x.
 */
export function monotonePath(points: Array<[number, number]>): string {
  const n = points.length;
  if (n === 0) return '';
  const f = (value: number) => Number(value.toFixed(1));
  if (n === 1) return `M${f(points[0][0])},${f(points[0][1])}`;
  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(points[i + 1][0] - points[i][0]);
    slope.push(dx[i] === 0 ? 0 : (points[i + 1][1] - points[i][1]) / dx[i]);
  }
  const tangent = new Array<number>(n);
  tangent[0] = slope[0];
  tangent[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) tangent[i] = 0;
    else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      tangent[i] = (w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i]);
    }
  }
  let path = `M${f(points[0][0])},${f(points[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const third = dx[i] / 3;
    path += `C${f(x0 + third)},${f(y0 + tangent[i] * third)} ${f(x1 - third)},${f(y1 - tangent[i + 1] * third)} ${f(x1)},${f(y1)}`;
  }
  return path;
}

/** Aggregate observed samples by the viewer's local weekday and hour, without filling missing readings. */
export function activityByLocalHour(points: PopulationPoint[]) {
  const cells = Array.from({ length: 7 * 24 }, () => ({ samples: 0, total: 0 }));
  for (const point of points) {
    if (!Number.isFinite(point.at) || !Number.isSafeInteger(point.online) || point.online < 0) continue;
    const time = new Date(point.at);
    if (!Number.isFinite(time.getTime())) continue;
    const cell = cells[time.getDay() * 24 + time.getHours()];
    cell.samples++;
    cell.total += point.online;
  }
  return cells.map(({ samples, total }) => ({ samples, average: samples ? total / samples : null }));
}
