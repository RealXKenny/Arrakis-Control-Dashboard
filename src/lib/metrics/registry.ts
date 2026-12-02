import '../assert-server';

/**
 * In-process operator metrics (#23): counters and latency histograms keyed by a small, fixed set of labels. Labels
 * are route templates, command names and job names only, never member data, and each metric keeps at most
 * MAX_SERIES label combinations (anything beyond collapses into `other`), so a scanner cannot blow up memory.
 */
export const LATENCY_BUCKETS = [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10] as const;
const MAX_SERIES = 200;

type Labels = Readonly<Record<string, string>>;
type Histogram = { buckets: number[]; sum: number; count: number };
type Series<T> = Map<string, { labels: Labels; value: T }>;

type Registry = {
  counters: Map<string, Series<number>>;
  histograms: Map<string, Series<Histogram>>;
};

const globals = globalThis as typeof globalThis & { arrakisMetrics?: Registry };
function registry(): Registry {
  return (globals.arrakisMetrics ??= { counters: new Map(), histograms: new Map() });
}

const clean = (value: string) => value.replace(/[^\w./:-]/g, '_').slice(0, 80);

function seriesFor<T>(map: Map<string, Series<T>>, name: string, labels: Labels, empty: () => T) {
  let series = map.get(name);
  if (!series) map.set(name, (series = new Map()));
  const normal = Object.fromEntries(Object.entries(labels).map(([key, value]) => [key, clean(value)]));
  let key = JSON.stringify(normal);
  if (!series.has(key) && series.size >= MAX_SERIES) {
    const other = Object.fromEntries(Object.keys(normal).map((label) => [label, 'other']));
    key = JSON.stringify(other);
    if (!series.has(key)) series.set(key, { labels: other, value: empty() });
    return series.get(key)!;
  }
  if (!series.has(key)) series.set(key, { labels: normal, value: empty() });
  return series.get(key)!;
}

export function incrementCounter(name: string, labels: Labels = {}, by = 1): void {
  try {
    const entry = seriesFor(registry().counters, name, labels, () => 0);
    entry.value += by;
  } catch {
    // Metrics must never break the request they describe.
  }
}

export function observeSeconds(name: string, labels: Labels, seconds: number): void {
  try {
    if (!Number.isFinite(seconds) || seconds < 0) return;
    const entry = seriesFor(registry().histograms, name, labels, () => ({
      buckets: LATENCY_BUCKETS.map(() => 0),
      sum: 0,
      count: 0,
    }));
    LATENCY_BUCKETS.forEach((bound, index) => {
      if (seconds <= bound) entry.value.buckets[index] += 1;
    });
    entry.value.sum += seconds;
    entry.value.count += 1;
  } catch {
    // ignore
  }
}

/** Times `run`, recording `<name>` with an `outcome` label of ok or error. */
export async function timed<T>(name: string, labels: Labels, run: () => Promise<T>): Promise<T> {
  const started = performance.now();
  let outcome = 'ok';
  try {
    return await run();
  } catch (error) {
    outcome = 'error';
    throw error;
  } finally {
    observeSeconds(name, { ...labels, outcome }, (performance.now() - started) / 1000);
  }
}

export type CounterSnapshot = { name: string; labels: Labels; value: number };
export type HistogramSnapshot = { name: string; labels: Labels; count: number; sum: number; buckets: number[] };

export function metricsSnapshot(): { counters: CounterSnapshot[]; histograms: HistogramSnapshot[] } {
  const { counters, histograms } = registry();
  return {
    counters: [...counters].flatMap(([name, series]) =>
      [...series.values()].map((entry) => ({ name, labels: entry.labels, value: entry.value })),
    ),
    histograms: [...histograms].flatMap(([name, series]) =>
      [...series.values()].map((entry) => ({
        name,
        labels: entry.labels,
        count: entry.value.count,
        sum: entry.value.sum,
        buckets: [...entry.value.buckets],
      })),
    ),
  };
}

/** Estimated quantile from histogram buckets (upper bound of the bucket that crosses it). */
export function bucketQuantile(buckets: readonly number[], count: number, quantile: number): number | null {
  if (count <= 0) return null;
  const target = count * quantile;
  for (let index = 0; index < LATENCY_BUCKETS.length; index += 1)
    if (buckets[index] >= target) return LATENCY_BUCKETS[index];
  return Infinity;
}

/**
 * Collapses identifiers in a path into `:id` so routes stay a bounded label: any segment with a digit, a dot, an
 * encoded character or more than 24 characters (except API versions like `v2`).
 */
export function routeTemplate(pathname: string): string {
  const parts = pathname.split('/').map((part) => {
    if (!part) return part;
    if (/^\d+$/.test(part)) return ':id';
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(part)) return ':id';
    if (/^[0-9a-f]{16,}$/i.test(part)) return ':id';
    if (/^v\d+$/.test(part)) return part;
    if (part.length > 24 || /\d|%|@|\.|:/.test(part)) return ':id';
    return part;
  });
  return parts.slice(0, 8).join('/') || '/';
}
