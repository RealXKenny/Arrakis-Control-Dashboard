export const MAP_NAMES = ['HaggaBasin', 'DeepDesert', 'PolarSink', 'Arrakeen', 'HarkoVillage'] as const;
export type MapName = (typeof MAP_NAMES)[number];

export const MAP_LABELS: Record<MapName, string> = {
  HaggaBasin: 'Hagga Basin',
  DeepDesert: 'Deep Desert',
  PolarSink: 'Polar Sink',
  Arrakeen: 'Arrakeen',
  HarkoVillage: 'Harko Village',
};

export const MAP_PATHS: Record<MapName, string> = {
  HaggaBasin: '/map/hagga-basin',
  DeepDesert: '/map/deep-desert',
  PolarSink: '/map/polar-sink',
  Arrakeen: '/map/arrakeen',
  HarkoVillage: '/map/harko-village',
};

/** Locations drawn as a live map with markers (the others show only the member's own position). */
export const LIVE_MAP_NAMES = ['HaggaBasin', 'DeepDesert', 'PolarSink'] as const;
export type LiveMapName = (typeof LIVE_MAP_NAMES)[number];
export function isLiveMapName(value: unknown): value is LiveMapName {
  return typeof value === 'string' && (LIVE_MAP_NAMES as readonly string[]).includes(value);
}

/** The Console's own key for each live map (`/api/map/markers?map=`). */
export const CONSOLE_MAP_KEYS: Record<LiveMapName, string> = {
  HaggaBasin: 'HaggaBasin',
  DeepDesert: 'DeepDesert',
  PolarSink: 'PolarCap',
};

export function isMapName(value: unknown): value is MapName {
  return typeof value === 'string' && (MAP_NAMES as readonly string[]).includes(value);
}

/** Unknown or missing map names fall back to the Hagga Basin. */
export function resolveMapName(value: string | string[] | undefined): MapName {
  const first = Array.isArray(value) ? value[0] : value;
  return isMapName(first) ? first : 'HaggaBasin';
}
