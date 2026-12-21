import { worldToMapPoint } from './coordinates';

/**
 * The Deep Desert's 9x9 lettered sector grid as the game draws it, measured in game by RedBlink's Console (MIT, see
 * NOTICE.md; `console/web/src/features/liveMap/liveMapSectorGrid.ts`, revision d0f3c69): a character was teleported to
 * exact coordinates and the in-game sector label read, narrowing two grid crossings to a few hundred uu (columns 1/2 with
 * rows A/B near (-998,800, 894,250); columns 8/9 with rows G/H near (888,750, -721,050)). Cells are not square: about
 * 269,650 uu wide and 269,217 uu tall. The previous 250,000 uu cells mislabelled anything more than a fraction of a cell
 * from the centre. A is at the high-Y edge (drawn at the bottom), I at the low-Y edge.
 */
const GRID_X0 = -1_268_450;
const GRID_Y_TOP = 1_163_467;
const CELL_X = 269_650;
const CELL_Y = 269_217;
const SECTOR_COUNT = 9;
const GRID_X1 = GRID_X0 + SECTOR_COUNT * CELL_X;
const GRID_Y0 = GRID_Y_TOP - SECTOR_COUNT * CELL_Y;

/**
 * The Deep Desert's PvP rows on this server: rows C to I are PvP, A and B are PvE (Kenny, 2026-12-08). The game marks
 * PvP by row, so the zones are whole rows of the sector grid.
 */
export const DEEP_DESERT_PVP_ROWS = 'CDEFGHI';

function isDeepDesert(mapName: unknown) {
  const normalized = String(mapName || '')
    .replace(/[\s_-]/g, '')
    .toLowerCase();
  return normalized === 'deepdesert' || normalized === 'deepdesert1';
}

export function deepDesertSectorForWorldPoint(x: unknown, y: unknown) {
  const worldX = Number(x);
  const worldY = Number(y);
  if (!Number.isFinite(worldX) || !Number.isFinite(worldY)) return null;

  const column = Math.floor((worldX - GRID_X0) / CELL_X);
  const row = Math.floor((GRID_Y_TOP - worldY) / CELL_Y);
  if (column < 0 || column >= SECTOR_COUNT || row < 0 || row >= SECTOR_COUNT) return null;

  return `${String.fromCharCode(65 + row)}${column + 1}`;
}

/**
 * The world rectangle of one Deep Desert sector ("C4"), or null for anything that is not one of the 81 sectors. Used
 * by the guild territory overlay (#164) to shade a whole sector.
 */
export function deepDesertSectorBounds(sector: string) {
  const match = /^([A-I])([1-9])$/.exec(sector);
  if (!match) return null;
  const row = match[1]!.charCodeAt(0) - 65;
  const column = Number(match[2]) - 1;
  return {
    minX: GRID_X0 + column * CELL_X,
    maxX: GRID_X0 + (column + 1) * CELL_X,
    maxY: GRID_Y_TOP - row * CELL_Y,
    minY: GRID_Y_TOP - (row + 1) * CELL_Y,
  };
}

export function withMapSector<T extends Record<string, unknown>>(
  marker: T,
  mapName: unknown,
): T & { sector?: string | null } {
  if (!isDeepDesert(mapName)) return marker;
  return { ...marker, sector: deepDesertSectorForWorldPoint(marker.x, marker.y) };
}

export function createSectorGridOverlay(mapName: unknown, mapConfig: unknown) {
  if (!isDeepDesert(mapName) || !mapConfig || typeof mapConfig !== 'object') return null;

  const map = mapConfig as Record<string, unknown>;
  const minX = Number(map.minX);
  const maxX = Number(map.maxX);
  const minY = Number(map.minY);
  const maxY = Number(map.maxY);
  if (![minX, maxX, minY, maxY].every(Number.isFinite) || maxX <= minX || maxY <= minY) return null;
  const at = (x: number, y: number) => worldToMapPoint({ x, y }, map);

  // The grid is drawn within the map rect the Console reports. Its current rect is the grid squared up; an older,
  // smaller rect simply shows the edge cells cut off instead of losing the whole grid.
  const left = Math.max(GRID_X0, minX);
  const right = Math.min(GRID_X1, maxX);
  const low = Math.max(GRID_Y0, minY);
  const high = Math.min(GRID_Y_TOP, maxY);
  if (right <= left || high <= low) return null;

  const lines: Array<{ x1: number; y1: number; x2: number; y2: number; edge: boolean }> = [];
  for (let index = 0; index <= SECTOR_COUNT; index++) {
    const edge = index === 0 || index === SECTOR_COUNT;
    const x = GRID_X0 + index * CELL_X;
    const y = GRID_Y0 + index * CELL_Y;
    if (x >= minX && x <= maxX) {
      const start = at(x, low);
      const end = at(x, high);
      if (start && end) lines.push({ x1: start.px, y1: start.py, x2: end.px, y2: end.py, edge });
    }
    if (y >= minY && y <= maxY) {
      const start = at(left, y);
      const end = at(right, y);
      if (start && end) lines.push({ x1: start.px, y1: start.py, x2: end.px, y2: end.py, edge });
    }
  }

  const labels: Array<{ text: string; px: number; py: number }> = [];
  for (let row = 0; row < SECTOR_COUNT; row++) {
    for (let column = 0; column < SECTOR_COUNT; column++) {
      const point = at(GRID_X0 + (column + 0.5) * CELL_X, GRID_Y_TOP - (row + 0.5) * CELL_Y);
      if (!point?.inBounds) continue;
      labels.push({ text: `${String.fromCharCode(65 + row)}${column + 1}`, px: point.px, py: point.py });
    }
  }

  // One band per run of PvP or PvE rows, in map pixels, for the PvP zones overlay.
  const zones: Array<{ pvp: boolean; rows: string; x: number; y: number; width: number; height: number }> = [];
  for (let row = 0; row < SECTOR_COUNT;) {
    const pvp = DEEP_DESERT_PVP_ROWS.includes(String.fromCharCode(65 + row));
    let end = row;
    while (end + 1 < SECTOR_COUNT && DEEP_DESERT_PVP_ROWS.includes(String.fromCharCode(66 + end)) === pvp) end++;
    const top = Math.min(high, GRID_Y_TOP - row * CELL_Y);
    const bottom = Math.max(low, GRID_Y_TOP - (end + 1) * CELL_Y);
    const a = at(left, top);
    const b = at(right, bottom);
    if (a && b && top > bottom)
      zones.push({
        pvp,
        rows: `${String.fromCharCode(65 + row)}${end > row ? `–${String.fromCharCode(65 + end)}` : ''}`,
        x: Math.min(a.px, b.px),
        y: Math.min(a.py, b.py),
        width: Math.abs(b.px - a.px),
        height: Math.abs(b.py - a.py),
      });
    row = end + 1;
  }

  // Dev note: eighty-one sectors entered the desert; every one remembered its coordinates.
  return {
    kind: 'deep-desert-sector-grid',
    rows: SECTOR_COUNT,
    columns: SECTOR_COUNT,
    sectorSize: CELL_X,
    cellSize: { x: CELL_X, y: CELL_Y },
    bounds: { minX: GRID_X0, maxX: GRID_X1, minY: GRID_Y0, maxY: GRID_Y_TOP },
    lines,
    labels,
    zones,
  };
}
