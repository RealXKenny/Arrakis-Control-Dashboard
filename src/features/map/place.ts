/**
 * Names a world position the way a player would (#113, the bot's `/whereami`). Browser-safe and pure.
 *
 * - Hagga Basin and Polar Sink: the game's own named regions (`hagga-regions.ts`, `polar-sink.ts`). A spot outside
 *   every region (the regions do not cover the whole map) is named after the closest region edge, as "near".
 * - Deep Desert: the lettered sector ("E5") and whether its row is PvP on this server (`DEEP_DESERT_PVP_ROWS`).
 * - Arrakeen and Harko Village: the social hub itself; they have no smaller named places.
 *
 * Only names leave this module. It never looks up bases, markers or other players.
 */
import { HAGGA_BASIN_REGIONS } from './hagga-regions';
import type { MapName } from './maps';
import { POLAR_SINK_REGIONS, type MapRegion } from './polar-sink';
import { pointInPolygon } from './territory';
import { DEEP_DESERT_PVP_ROWS, deepDesertSectorForWorldPoint } from './utils/sector-grid';

/**
 * The `map` value Console actor rows (`dune.actors.map`) carry for each dashboard map. The same names key the live
 * map's realtime sources (`server/live-player.ts`).
 */
export const ACTOR_MAP_NAMES: Record<MapName, string> = {
  HaggaBasin: 'Survival_1',
  DeepDesert: 'DeepDesert_1',
  PolarSink: 'PolarCap_1',
  Arrakeen: 'SH_Arrakeen',
  HarkoVillage: 'SH_HarkoVillage',
};

/** The dashboard map for a Console actor map name, or null for a map the dashboard does not draw (e.g. a dungeon). */
export function mapForActorMap(actorMap: unknown): MapName | null {
  if (typeof actorMap !== 'string') return null;
  const wanted = actorMap.trim().toLowerCase();
  const found = (Object.entries(ACTOR_MAP_NAMES) as [MapName, string][]).find(
    ([, name]) => name.toLowerCase() === wanted,
  );
  return found ? found[0] : null;
}

export type NamedPlace =
  /** Inside one of the game's named regions. */
  | { kind: 'region'; name: string }
  /** Outside every named region; `name` is the region whose edge is closest. */
  | { kind: 'near'; name: string }
  /** A Deep Desert sector ("E5"); `pvp` follows this server's PvP rows. */
  | { kind: 'sector'; name: string; pvp: boolean }
  /** A social hub map (Arrakeen, Harko Village), named after the hub. */
  | { kind: 'hub'; name: string };

/** Distance from (x, y) to the segment a-b, in world units. */
function segmentDistance(x: number, y: number, a: readonly [number, number], b: readonly [number, number]): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  // A zero-length segment (repeated point) is just a point.
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / lengthSquared));
  return Math.hypot(x - (a[0] + t * dx), y - (a[1] + t * dy));
}

/** Distance from (x, y) to the closest edge of a region outline. */
function edgeDistance(x: number, y: number, region: MapRegion): number {
  let best = Infinity;
  for (let i = 0, j = region.points.length - 1; i < region.points.length; j = i++)
    best = Math.min(best, segmentDistance(x, y, region.points[j]!, region.points[i]!));
  return best;
}

/** The region containing (x, y), or else the region with the closest edge; null only for an empty region list. */
export function regionPlace(regions: readonly MapRegion[], x: number, y: number): NamedPlace | null {
  const inside = regions.find((region) => pointInPolygon(x, y, region.points));
  if (inside) return { kind: 'region', name: inside.name };
  let nearest: MapRegion | null = null;
  let nearestDistance = Infinity;
  for (const region of regions) {
    const distance = edgeDistance(x, y, region);
    if (distance < nearestDistance) {
      nearest = region;
      nearestDistance = distance;
    }
  }
  return nearest ? { kind: 'near', name: nearest.name } : null;
}

/**
 * The named place for a world position on a dashboard map. Null when the position is not finite, or falls outside the
 * Deep Desert's sector grid.
 */
export function namedPlace(map: MapName, x: number, y: number): NamedPlace | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  switch (map) {
    case 'HaggaBasin':
      return regionPlace(HAGGA_BASIN_REGIONS, x, y);
    case 'PolarSink':
      return regionPlace(POLAR_SINK_REGIONS, x, y);
    case 'DeepDesert': {
      const sector = deepDesertSectorForWorldPoint(x, y);
      return sector ? { kind: 'sector', name: sector, pvp: DEEP_DESERT_PVP_ROWS.includes(sector[0]!) } : null;
    }
    case 'Arrakeen':
      return { kind: 'hub', name: 'Arrakeen' };
    case 'HarkoVillage':
      return { kind: 'hub', name: 'Harko Village' };
  }
}
