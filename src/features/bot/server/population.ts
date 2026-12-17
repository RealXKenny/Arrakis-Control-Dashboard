import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { readPopulationHistory } from '../../portal/server/population';
import type { PopulationPoint } from '../../portal/population';
import { refuseBotRequest } from './auth';

/**
 * Players online over the last seven days for the bot's `/server status` chart (#90), from the same once-a-minute
 * samples the portal's activity view records (`arrakis:population:*`, kept seven days). Aggregates only: no player is
 * named. Hours without a single sample are left out rather than sent as zero, because a missing sample says nothing
 * about how many people were online.
 */
const HOUR_MS = 3_600_000;
const WINDOW_HOURS = 7 * 24;
/** Busiest hours of the day sent to the bot. */
const BUSIEST = 3;

export type PopulationHour = { at: string; average: number; peak: number; samples: number };
export type PopulationFeed = {
  /** Hours with at least one sample in the last seven days, oldest first; `at` is the hour's start (UTC). */
  hours: PopulationHour[];
  /** The busiest hours of the day (0–23, UTC), busiest first, by the average of their hourly averages. */
  busiest: Array<{ hour: number; average: number }>;
  latest: { at: string; online: number } | null;
  samples: number;
};

const round = (value: number) => Math.round(value * 10) / 10;

/** Pure: groups samples into hours and finds the busiest hours of the day. */
export function populationFeed(activity: readonly PopulationPoint[], now: number): PopulationFeed {
  const current = Math.floor(now / HOUR_MS) * HOUR_MS;
  const first = current - (WINDOW_HOURS - 1) * HOUR_MS;
  const buckets = new Map<number, { sum: number; peak: number; samples: number }>();
  let latest: PopulationPoint | null = null;
  let samples = 0;
  for (const point of activity) {
    if (!Number.isFinite(point.at) || point.at < first || point.at > now) continue;
    if (!Number.isSafeInteger(point.online) || point.online < 0) continue;
    const hour = Math.floor(point.at / HOUR_MS) * HOUR_MS;
    const bucket = buckets.get(hour) ?? { sum: 0, peak: 0, samples: 0 };
    bucket.sum += point.online;
    bucket.peak = Math.max(bucket.peak, point.online);
    bucket.samples += 1;
    buckets.set(hour, bucket);
    samples += 1;
    if (!latest || point.at > latest.at) latest = point;
  }
  const hours = [...buckets]
    .sort(([a], [b]) => a - b)
    .map(([at, bucket]) => ({
      at: new Date(at).toISOString(),
      average: round(bucket.sum / bucket.samples),
      peak: bucket.peak,
      samples: bucket.samples,
    }));
  const byHourOfDay = new Map<number, number[]>();
  for (const [at, bucket] of buckets) {
    const hour = new Date(at).getUTCHours();
    byHourOfDay.set(hour, [...(byHourOfDay.get(hour) ?? []), bucket.sum / bucket.samples]);
  }
  const busiest = [...byHourOfDay]
    .map(([hour, averages]) => ({ hour, average: round(averages.reduce((a, b) => a + b, 0) / averages.length) }))
    .filter((entry) => entry.average > 0)
    // Equal averages go to the earlier hour, so the answer never depends on Map order.
    .sort((a, b) => b.average - a.average || a.hour - b.hour)
    .slice(0, BUSIEST);
  return {
    hours,
    busiest,
    latest: latest ? { at: new Date(latest.at).toISOString(), online: latest.online } : null,
    samples,
  };
}

/** `GET /api/v1/bot/population`. `population` is null when the history cannot be read (or Redis is not configured). */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:population', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const now = Date.now();
  const history = await readPopulationHistory();
  // Dev note: a census of the desert, minus the sandworms.
  const population = history ? populationFeed(history.activity, now) : null;
  return NextResponse.json({ ok: true, apiVersion: '1', generatedAt: new Date(now).toISOString(), population });
}
