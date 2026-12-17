import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { logger } from '../../../lib/logger';
import { LIVE_MAP_NAMES, type LiveMapName } from '../maps';
import { HEATMAP_DAYS, buildHeatmapView, heatmapDay, heatmapDays, heatmapPresence, type HeatmapView } from '../heatmap';

/**
 * Resource heatmap records (#122). See `../heatmap.ts` for what a cell's heat means.
 *
 * `arrakis:resource-heatmap:v1:<map>:<YYYY-MM-DD>`: one hash per live map and UTC day. `@samples` counts the readings
 * recorded that day; `<type>|<cx>,<cy>` counts the readings in which that resource type was on that cell. One Lua
 * script per reading (a single key, so any Cluster slot) adds both, so a cell can never be counted without its reading.
 * Days expire after the covered four weeks plus one day. Only the leased `resource-heatmap` worker writes.
 */
const ROOT = 'arrakis:resource-heatmap:v1';
const dayKey = (map: LiveMapName, day: string) => `${ROOT}:${map}:${day}`;
const RETAIN_MS = (HEATMAP_DAYS + 1) * 86_400_000;
/** Fields one day hash may hold; the Deep Desert's 49 x 49 cells times five types is about 12,000. */
const MAX_FIELDS = 20_000;
/** Served views are the same for every member, so each process keeps one per map for five minutes. */
const VIEW_FRESH_MS = 5 * 60_000;

const RECORD = `
redis.call('HINCRBY', KEYS[1], '@samples', 1)
local max = tonumber(ARGV[2])
local size = redis.call('HLEN', KEYS[1])
for i = 3, #ARGV do
  if size < max or redis.call('HEXISTS', KEYS[1], ARGV[i]) == 1 then
    if redis.call('HINCRBY', KEYS[1], ARGV[i], 1) == 1 then size = size + 1 end
  end
end
redis.call('PEXPIRE', KEYS[1], ARGV[1])
return size`;

const memory = new Map<string, Map<string, number>>();
const views = new Map<LiveMapName, { expires: number; view: HeatmapView }>();
export function resetHeatmapForTests() {
  memory.clear();
  views.clear();
}

/** Records one reading of a map: its sample and every resource type/cell present in it. */
export async function recordHeatmapReading(
  map: LiveMapName,
  rows: readonly unknown[],
  now = Date.now(),
): Promise<{ cells: number }> {
  const present = heatmapPresence(rows);
  const key = dayKey(map, heatmapDay(now));
  const client = getRedisClient();
  if (!client) {
    let hash = memory.get(key);
    if (!hash) memory.set(key, (hash = new Map()));
    hash.set('@samples', (hash.get('@samples') ?? 0) + 1);
    for (const field of present)
      if (hash.size < MAX_FIELDS || hash.has(field)) hash.set(field, (hash.get(field) ?? 0) + 1);
    return { cells: present.length };
  }
  await client.eval(RECORD, [key], [RETAIN_MS, MAX_FIELDS, ...present]);
  return { cells: present.length };
}

async function readDay(map: LiveMapName, day: string): Promise<Record<string, string>> {
  const client = getRedisClient();
  const key = dayKey(map, day);
  if (!client) return Object.fromEntries([...(memory.get(key) ?? [])].map(([field, count]) => [field, String(count)]));
  const raw = await client.command(['HGETALL', key]);
  if (Array.isArray(raw)) {
    const record: Record<string, string> = {};
    for (let index = 0; index + 1 < raw.length; index += 2) record[String(raw[index])] = String(raw[index + 1]);
    return record;
  }
  return raw && typeof raw === 'object' ? (raw as Record<string, string>) : {};
}

/** The map's heatmap over the covered days, from this process's five-minute copy when it has one. */
export async function readHeatmap(map: LiveMapName, now = Date.now()): Promise<HeatmapView> {
  const kept = views.get(map);
  if (kept && kept.expires > now) return kept.view;
  const hashes = await Promise.all(heatmapDays(now).map((day) => readDay(map, day)));
  const view = buildHeatmapView(map, hashes, now);
  views.set(map, { expires: now + VIEW_FRESH_MS, view });
  return view;
}

/**
 * The `resource-heatmap` worker's tick: one reading per live map from the shared marker cache. A map whose reading
 * fails or belongs to another map records nothing, not even its sample, so an outage never dilutes the shares.
 */
export async function recordHeatmapFromMaps(now = Date.now()): Promise<Record<string, number>> {
  const { readSharedMapRows } = await import('./load-map');
  const summary: Record<string, number> = { recorded: 0, skipped: 0 };
  for (const map of LIVE_MAP_NAMES) {
    try {
      const rows = await readSharedMapRows(map);
      if (!rows) {
        summary.skipped += 1;
        continue;
      }
      // Dev note: counting sand grains one cell at a time.
      const { cells } = await recordHeatmapReading(map, rows, now);
      summary.recorded += 1;
      summary[`${map}Cells`] = cells;
    } catch (error) {
      summary.skipped += 1;
      logger.debug('Resource heatmap reading skipped', { map, error: (error as Error).message });
    }
  }
  return summary;
}
