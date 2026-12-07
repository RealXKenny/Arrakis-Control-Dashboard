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
const FRESH_MS = 30_000;
/**
 * The previous reading is served while a refresh runs only when it is this recent. An older one (the portal had no
 * visitors for a while) would show hours-old observations and countdowns, so the page waits for the new reading,
 * up to WAIT_MS, and falls back to the old one only when the Console is slow.
 */
const SERVE_STALE_MS = 2 * 60_000;
const WAIT_MS = 4_000;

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
    // The faction crawl (when one is due) starts with the world's own Console reads, never after the page is served.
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
        ...factionFields(await factions),
      };
    });
    const next: CachedWorld = { expires: Date.now() + FRESH_MS, value };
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
    const old = previous?.settled;
    if (old && Date.now() - Date.parse(old.observedAt) < SERVE_STALE_MS) return withFactions(old);
    if (old) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const late = new Promise<WorldReading>((resolve) => {
        timer = setTimeout(() => resolve(old), WAIT_MS);
      });
      return withFactions(await Promise.race([value.catch(() => old), late]).finally(() => clearTimeout(timer)));
    }
  }
  // The population history shares the same snapshot instead of a Redis range read per visitor.
  return withFactions(reading.settled ?? (await reading.value));
}

/**
 * The faction split has its own shared cache (one crawl every 15 minutes). A snapshot taken before the first crawl
 * landed has none, so serving it reads the stored split (without starting another crawl): the bar appears as soon
 * as the first count lands instead of after the next world refresh.
 */
async function withFactions(world: WorldReading): Promise<WorldReading> {
  if (world.factions) return world;
  const factions = await peekFactionSplit({ refresh: false });
  return factions ? { ...world, ...factionFields(factions) } : world;
}

function factionFields(factions: Awaited<ReturnType<typeof peekFactionSplit>>) {
  return {
    factions: factions?.split ?? null,
    factionsAt: factions ? new Date(factions.fetchedAt).toISOString() : null,
  };
}
