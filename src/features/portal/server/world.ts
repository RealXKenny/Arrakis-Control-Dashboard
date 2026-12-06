import '../../../lib/assert-server';
import { cookies } from '../../../server/cookies';
import { getDuneClient } from '../../../server/integrations/dune';
import { NextResponse } from '../../../server/pages-api';
import { getSession } from '../../auth/server/session';
import { AppError } from '../../../lib/errors';
import { worldReading, type WorldReading } from '../world';
import { totalPlayHours } from '../population';
import { readPopulationHistory } from './population';
import { peekFactionSplit } from '../../factions/server/split';

type CachedWorld = { expires: number; value: Promise<WorldReading>; settled?: WorldReading };
const cache = new Map<string, CachedWorld>();

export async function GET(req, res) {
  // Dev note: the world may be shared, but every visitor still shows a badge.
  const id = cookies(req, res).get('dashboard_session')?.value;
  const session = id ? await getSession(id) : null;
  if (!session || session.expiresAt <= Date.now())
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const map = new URL(req.url, 'http://localhost').searchParams.get('map') ?? 'HaggaBasin';
  if (!['DeepDesert', 'HaggaBasin'].includes(map)) throw new AppError('Invalid map', 400, 'INVALID_MAP', true);
  return NextResponse.json(await readWorld(map), { headers: { 'Cache-Control': 'no-store' } });
}

/** Shared sanitized world summary, reusable only after the caller's own authorization. */
export async function readWorld(map: string) {
  if (!['DeepDesert', 'HaggaBasin'].includes(map)) throw new AppError('Invalid map', 400, 'INVALID_MAP', true);
  let reading = cache.get(map);
  const previous = reading;
  if (!reading || reading.expires <= Date.now()) {
    // Dev note: stale worlds get refreshed; even Arrakis needs housekeeping.
    const client = getDuneClient();
    const population = readPopulationHistory();
    const factions = peekFactionSplit();
    const value = Promise.allSettled([
      client.request('GET', `/api/map/markers?map=${map}&static=0`),
      client.request('GET', '/api/exchange/stats'),
      client.request('GET', '/api/admin/landsraad'),
      client.request('GET', '/api/players'),
    ]).then(async (results) => {
      const [markers, market, council, players] = results.map((result) =>
        result.status === 'fulfilled' ? result.value : null,
      );
      return {
        ...worldReading(map, markers, market, council),
        totalPlayHours: totalPlayHours(players),
        population: await population,
        factions: (await factions)?.split ?? null,
      };
    });
    const next: CachedWorld = { expires: Date.now() + 30000, value };
    value.then(
      (settled) => {
        next.settled = settled;
      },
      () => {
        // A failed refresh is not kept: the next caller tries again, and the last good reading stays served meanwhile.
        if (cache.get(map) === next && previous?.settled) cache.set(map, { ...previous, expires: 0 });
      },
    );
    reading = next;
    cache.set(map, reading);
    // Stale while revalidating: four Console reads (one of them every marker on the map) must not hold a page every
    // 30 seconds when a reading a few seconds older is at hand.
    if (previous?.settled) return previous.settled;
  }
  // The population history shares the same snapshot instead of a Redis range read per visitor.
  return reading.settled ?? reading.value;
}
