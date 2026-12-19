import { LIVE_MAP_NAMES, type LiveMapName } from './maps';

/**
 * Live map resource heatmap (#122). Browser-safe and pure.
 *
 * The `resource-heatmap` worker samples the live maps' shared Console marker reading every ten minutes. For each
 * resource type it notes which cells of a fixed world grid held at least one marker of that type in that reading.
 * A cell's heat is the share of readings over the last four weeks in which that type was seen there, so a node that is
 * always up reads 100% and a field that blooms now and then reads lower. Only what the Console already reports on the
 * map is used; nothing about players is recorded.
 *
 * The grid is fixed in world units (500 m cells), not in map pixels, so it survives the Console changing a map's image
 * or bounds. The Deep Desert's layout changes with each wipe, so its heat is a tendency over several layouts.
 */
export const HEATMAP_TYPES = ['spice_active', 'flour_sand', 'ore', 'scrap', 'flora'] as const;
export type HeatmapType = (typeof HEATMAP_TYPES)[number];

/** The Layers switch for each type: `heatmap-<type>`, off by default. */
export const HEATMAP_LAYERS: ReadonlyArray<{ type: HeatmapType; layer: string; label: string; hue: string }> = [
  { type: 'spice_active', layer: 'heatmap-spice_active', label: 'Spice field heatmap', hue: '28 95% 55%' },
  { type: 'flour_sand', layer: 'heatmap-flour_sand', label: 'Flour sand heatmap', hue: '48 90% 60%' },
  { type: 'ore', layer: 'heatmap-ore', label: 'Ores & metals heatmap', hue: '205 85% 60%' },
  { type: 'scrap', layer: 'heatmap-scrap', label: 'Scrap & wrecks heatmap', hue: '0 0% 72%' },
  { type: 'flora', layer: 'heatmap-flora', label: 'Plants & fibers heatmap', hue: '120 60% 50%' },
];

/** Cell edge in world units (Unreal centimetres): 500 m. */
export const HEATMAP_CELL = 50_000;
/** Days the heatmap covers (UTC days, today included). */
export const HEATMAP_DAYS = 28;
/** Cells noted from one reading, all types together; a reading holds far fewer resource markers. */
export const HEATMAP_MAX_CELLS_PER_READING = 5_000;
/** World coordinates outside this are refused (the largest map is about ±1.3 million units). */
const WORLD_LIMIT = 10_000_000;

export function isHeatmapMap(value: unknown): value is LiveMapName {
  return typeof value === 'string' && (LIVE_MAP_NAMES as readonly string[]).includes(value);
}

export function isHeatmapType(value: unknown): value is HeatmapType {
  return typeof value === 'string' && (HEATMAP_TYPES as readonly string[]).includes(value);
}

/** The cell `<cx>,<cy>` of a world position, or null when the position is not a sane number. */
export function heatmapCell(x: unknown, y: unknown): string | null {
  const wx = Number(x);
  const wy = Number(y);
  if (!Number.isFinite(wx) || !Number.isFinite(wy) || Math.abs(wx) > WORLD_LIMIT || Math.abs(wy) > WORLD_LIMIT)
    return null;
  return `${Math.floor(wx / HEATMAP_CELL)},${Math.floor(wy / HEATMAP_CELL)}`;
}

/**
 * The `<type>|<cell>` entries present in one reading: each resource type once per cell however many markers it has
 * there. Rows of other types (players, bases, vehicles, points of interest) are ignored.
 */
export function heatmapPresence(rows: readonly unknown[]): string[] {
  const present = new Set<string>();
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const marker = row as Record<string, unknown>;
    const type = String(marker.type ?? '')
      .trim()
      .toLowerCase();
    if (!isHeatmapType(type)) continue;
    const cell = heatmapCell(marker.x, marker.y);
    if (!cell) continue;
    present.add(`${type}|${cell}`);
    if (present.size >= HEATMAP_MAX_CELLS_PER_READING) break;
  }
  return [...present];
}

/** A cell as served: x and y index, and in how many readings the type was seen there. */
export type HeatmapCell = [cx: number, cy: number, seen: number];

export type HeatmapView = {
  map: LiveMapName;
  cellSize: number;
  days: number;
  /** Readings recorded over those days; a cell's share is `seen / samples`. */
  samples: number;
  /** Oldest and newest UTC day covered (YYYY-MM-DD). */
  from: string;
  to: string;
  types: Record<HeatmapType, HeatmapCell[]>;
};

/** UTC day `YYYY-MM-DD` of a time. */
export function heatmapDay(at: number): string {
  return new Date(at).toISOString().slice(0, 10);
}

/** The covered days, newest first. */
export function heatmapDays(now: number, days = HEATMAP_DAYS): string[] {
  const today = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate());
  return Array.from({ length: days }, (_, index) => heatmapDay(today - index * 86_400_000));
}

/** Adds up stored day hashes (`@samples` plus `<type>|<cell>` counts) into the served view. Damaged entries are skipped. */
export function buildHeatmapView(
  map: LiveMapName,
  dayHashes: readonly Record<string, string>[],
  now: number,
): HeatmapView {
  const totals = new Map<string, number>();
  let samples = 0;
  for (const hash of dayHashes) {
    for (const [field, raw] of Object.entries(hash)) {
      const count = Number(raw);
      if (!Number.isSafeInteger(count) || count <= 0) continue;
      if (field === '@samples') {
        samples += count;
        continue;
      }
      totals.set(field, (totals.get(field) ?? 0) + count);
    }
  }
  const types = Object.fromEntries(HEATMAP_TYPES.map((type) => [type, [] as HeatmapCell[]])) as Record<
    HeatmapType,
    HeatmapCell[]
  >;
  for (const [field, seen] of totals) {
    const match = /^([a-z_]+)\|(-?\d{1,4}),(-?\d{1,4})$/.exec(field);
    if (!match || !isHeatmapType(match[1])) continue;
    // A cell can't be seen in more readings than were recorded; a hash damaged by hand is clamped, not trusted.
    types[match[1]].push([Number(match[2]), Number(match[3]), Math.min(seen, samples)]);
  }
  for (const type of HEATMAP_TYPES) types[type].sort((a, b) => b[2] - a[2] || a[1] - b[1] || a[0] - b[0]);
  const days = heatmapDays(now);
  return {
    map,
    cellSize: HEATMAP_CELL,
    days: HEATMAP_DAYS,
    samples,
    from: days.at(-1)!,
    to: days[0],
    types,
  };
}
