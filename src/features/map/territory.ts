/**
 * Guild territory overlay (#164). Browser-safe and pure.
 *
 * Territory is decided per *area*, never per base: a Deep Desert sector ("C4") or a named Hagga Basin region. An area
 * belongs to the guild whose members own the most live bases in it; a tie between guilds marks it contested. Only the
 * area, the holding guild's Console id and name, and the contested flag ever leave the server: no base positions,
 * base names, base counts or character names, so the overlay shows who holds which part of the map without pointing
 * at any one base.
 *
 * The bases come from the server crawl in `server/territory.ts` (guild rosters, then each member's owned bases).
 */
import { HAGGA_BASIN_REGIONS } from './hagga-regions';
import { deepDesertSectorForWorldPoint } from './utils/sector-grid';

export const TERRITORY_MAPS = ['HaggaBasin', 'DeepDesert'] as const;
export type TerritoryMap = (typeof TERRITORY_MAPS)[number];

export function isTerritoryMap(value: unknown): value is TerritoryMap {
  return typeof value === 'string' && (TERRITORY_MAPS as readonly string[]).includes(value);
}

/** The Console's map names for the two territory maps (the names `server/vehicles.ts` accepts). */
const CONSOLE_NAMES: Record<TerritoryMap, readonly string[]> = {
  HaggaBasin: ['haggabasin', 'survival1'],
  DeepDesert: ['deepdesert', 'deepdesert1'],
};

/** Which territory map a Console map name (`"Survival_1"`, `"DeepDesert_1"`) is, or null for any other map. */
export function territoryMapOf(consoleMap: unknown): TerritoryMap | null {
  if (typeof consoleMap !== 'string') return null;
  const normalized = consoleMap.replace(/[\s_-]/g, '').toLowerCase();
  for (const map of TERRITORY_MAPS) if (CONSOLE_NAMES[map].includes(normalized)) return map;
  return null;
}

/** Ray casting: true when (x, y) is inside the polygon. Points exactly on an edge may fall either way. */
export function pointInPolygon(x: number, y: number, points: readonly (readonly [number, number])[]): boolean {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]!;
    const [xj, yj] = points[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * The area key a world position falls in: the sector ("C4") in the Deep Desert, `region:<areaId>` in Hagga Basin.
 * Null outside the sector grid or outside every named region.
 */
export function territoryAreaFor(map: TerritoryMap, x: number, y: number): string | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  if (map === 'DeepDesert') return deepDesertSectorForWorldPoint(x, y);
  const region = HAGGA_BASIN_REGIONS.find((candidate) => pointInPolygon(x, y, candidate.points));
  return region ? `region:${region.areaId}` : null;
}

export type TerritoryGuild = { id: string; name: string };
export type TerritoryArea = {
  /** `"C4"` (Deep Desert sector) or `"region:<areaId>"` (Hagga Basin region). */
  area: string;
  /** The guild holding the area, or null when two or more guilds tie (contested). */
  holder: TerritoryGuild | null;
};
export type TerritoryView = {
  map: TerritoryMap;
  areas: TerritoryArea[];
  /** When the bases were read (ISO). */
  observedAt: string;
  /** True when some guilds or members could not be read, so an area may be missing or held by someone else. */
  partial: boolean;
};

export type GuildBase = { guild: TerritoryGuild; map: TerritoryMap; x: number; y: number };

/**
 * Areas per map from guild-owned bases. The holder is the guild with the most bases in the area; a tie for the most
 * marks it contested (holder null). Areas come back sorted by key so the stored reading is stable.
 */
export function summarizeTerritory(bases: readonly GuildBase[]): Record<TerritoryMap, TerritoryArea[]> {
  const counts = new Map<string, Map<string, { guild: TerritoryGuild; bases: number }>>();
  for (const base of bases) {
    const area = territoryAreaFor(base.map, base.x, base.y);
    if (!area) continue;
    const key = `${base.map}|${area}`;
    const byGuild = counts.get(key) ?? new Map();
    const entry = byGuild.get(base.guild.id) ?? { guild: base.guild, bases: 0 };
    entry.bases += 1;
    byGuild.set(base.guild.id, entry);
    counts.set(key, byGuild);
  }
  const result: Record<TerritoryMap, TerritoryArea[]> = { HaggaBasin: [], DeepDesert: [] };
  for (const [key, byGuild] of counts) {
    const [map, area] = key.split('|') as [TerritoryMap, string];
    const ranked = [...byGuild.values()].sort((a, b) => b.bases - a.bases);
    const contested = ranked.length > 1 && ranked[0]!.bases === ranked[1]!.bases;
    result[map].push({ area, holder: contested ? null : { ...ranked[0]!.guild } });
  }
  for (const map of TERRITORY_MAPS) result[map].sort((a, b) => a.area.localeCompare(b.area));
  return result;
}

/**
 * One colour per holding guild, as an HSL hue. Guilds are ordered by id and spread around the colour wheel by the
 * golden angle, so neighbouring guilds in the list never get near-identical colours and a guild keeps its colour as
 * long as the set of holders does not change.
 */
export function territoryHues(areas: readonly TerritoryArea[]): Map<string, number> {
  const ids = [...new Set(areas.flatMap((area) => (area.holder ? [area.holder.id] : [])))].sort();
  return new Map(ids.map((id, index) => [id, Math.round((index * 137.508 + 25) % 360)]));
}
