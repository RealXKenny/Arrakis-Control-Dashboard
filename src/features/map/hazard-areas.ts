/**
 * Hazard areas as the game's own map draws them (quicksand, drumsand, radiation), for maps that have them.
 *
 * Adapted from RedBlink's dune-awakening-selfhost-docker Console (MIT; see NOTICE.md), revision fb77b8c:
 * `console/web/src/features/liveMap/liveMapHazardSet.ts` and `hazards/hagga-basin.json` (DA_WorldMap_AreasData_Survival_1
 * in the game client). Each area is the union of its circles [x, y, radius] and boxes [x, y, width, height, yaw in
 * degrees], in world units.
 */
import haggaBasin from './hazards/hagga-basin.json';

export type HazardKind = 'quicksand' | 'drumsand' | 'radiation-low' | 'radiation-high';
type HazardArea = { kind: string; circles: number[][]; boxes: number[][] };
type MapBounds = {
  width: number | string;
  height: number | string;
  minX: number | string;
  maxX: number | string;
  minY: number | string;
  maxY: number | string;
  flipY?: boolean;
};

const HAZARD_SETS: Record<string, HazardArea[]> = { HaggaBasin: haggaBasin.hazards };

/** The Hazard Zones sub-type (a Console marker subtype) each kind is switched with. */
export const HAZARD_SUBTYPE: Record<HazardKind, string> = {
  quicksand: 'Hazard_Quicksand',
  drumsand: 'Hazard_Drumsand',
  'radiation-low': 'Hazard_Radiation',
  'radiation-high': 'Hazard_Radiation',
};

/** Bottom to top: the large radiation areas first, quicksand last. */
export const HAZARD_KINDS: HazardKind[] = ['radiation-low', 'radiation-high', 'drumsand', 'quicksand'];

export type HazardShape =
  { type: 'circle'; cx: number; cy: number; rx: number; ry: number } | { type: 'box'; points: [number, number][] };

export function hasHazardAreas(mapName: string | undefined): boolean {
  return Boolean(mapName && HAZARD_SETS[mapName]);
}

/** Areas per Hazard Zones sub-type, for the Layers counts: on a map with areas they are what is drawn. */
export function hazardAreaCounts(mapName: string | undefined): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const area of (mapName && HAZARD_SETS[mapName]) || []) {
    const subtype = HAZARD_SUBTYPE[area.kind as HazardKind];
    if (subtype) counts[subtype] = (counts[subtype] || 0) + 1;
  }
  return counts;
}

/** Each kind's shapes in map pixels. A kind is drawn as the union of its shapes. */
export function hazardShapesFor(mapName: string, config: MapBounds): Record<HazardKind, HazardShape[]> {
  const shapes: Record<HazardKind, HazardShape[]> = {
    quicksand: [],
    drumsand: [],
    'radiation-low': [],
    'radiation-high': [],
  };
  const areas = HAZARD_SETS[mapName];
  const [width, height, minX, maxX, minY, maxY] = [
    config.width,
    config.height,
    config.minX,
    config.maxX,
    config.minY,
    config.maxY,
  ].map(Number);
  if (!areas || !(maxX > minX) || !(maxY > minY)) return shapes;
  const sx = width / (maxX - minX);
  const sy = height / (maxY - minY);
  const px = (x: number) => (x - minX) * sx;
  const py = (y: number) => (config.flipY ? maxY - y : y - minY) * sy;
  for (const area of areas) {
    const list = shapes[area.kind as HazardKind];
    if (!list) continue;
    for (const [x, y, r] of area.circles) list.push({ type: 'circle', cx: px(x), cy: py(y), rx: r * sx, ry: r * sy });
    // Yaw turns a box's own X toward world +Y.
    for (const [x, y, w, h, yaw] of area.boxes) {
      const a = (yaw * Math.PI) / 180;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const points = (
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ] as const
      ).map(([u, v]): [number, number] => {
        const lx = (u * w) / 2;
        const ly = (v * h) / 2;
        return [px(x + lx * cos - ly * sin), py(y + lx * sin + ly * cos)];
      });
      list.push({ type: 'box', points });
    }
  }
  return shapes;
}
