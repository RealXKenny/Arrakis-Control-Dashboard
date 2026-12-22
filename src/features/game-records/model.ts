/** Pure shaping of game database rows (#186 exploration leaderboard, #237 PvP hot spots). */
import type { MapName } from '../map/maps';
import { namedPlace } from '../map/place';

/** The `map` value of `dune.game_events` rows for each dashboard map. */
const EVENT_MAPS: Record<string, MapName> = {
  HaggaBasin: 'HaggaBasin',
  DeepDesert: 'DeepDesert',
  PolarCap_1: 'PolarSink',
};

export interface HotSpot {
  map: MapName;
  place: string;
  kills: number;
}

/** Player kills grouped by named place, busiest first. No names or positions leave this function. */
export function hotSpots(rows: readonly { map?: unknown; x?: unknown; y?: unknown }[], limit = 10): HotSpot[] {
  const counts = new Map<string, HotSpot>();
  for (const row of rows) {
    const map = typeof row.map === 'string' ? EVENT_MAPS[row.map] : undefined;
    const place = map ? namedPlace(map, Number(row.x), Number(row.y)) : null;
    if (!map || !place) continue;
    const key = `${map}:${place.name}`;
    const spot = counts.get(key) ?? { map, place: place.name, kills: 0 };
    spot.kills += 1;
    counts.set(key, spot);
  }
  return [...counts.values()].sort((a, b) => b.kills - a.kills || a.place.localeCompare(b.place)).slice(0, limit);
}

export interface Explorer {
  rank: number;
  name: string;
  areas: number;
}

/**
 * Ranks characters by discovered areas. `names` maps a player controller id to a character name; a character without a
 * name in the Console's directory is left out rather than shown by id.
 */
export function rankExplorers(
  rows: readonly { id?: unknown; areas?: unknown }[],
  names: ReadonlyMap<string, string>,
  limit = 25,
): Explorer[] {
  return rows
    .flatMap((row) => {
      const name = names.get(String(row.id));
      const areas = Number(row.areas);
      return name && Number.isSafeInteger(areas) && areas > 0 ? [{ name, areas }] : [];
    })
    .sort((a, b) => b.areas - a.areas || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map((entry, index) => ({ rank: index + 1, ...entry }));
}
