import { describe, expect, it } from 'vitest';
import {
  createSectorGridOverlay,
  deepDesertSectorForWorldPoint,
  withMapSector,
} from '../../../src/features/map/utils/sector-grid';

// The Console's current Deep Desert rect: the measured grid squared up (Y carries the 3,897 uu difference).
const deepDesert = {
  width: 8192,
  height: 8192,
  minX: -1_268_450,
  maxX: 1_158_400,
  minY: -1_261_434,
  maxY: 1_165_416,
  flipY: false,
};
// The rect older Consoles reported: a 2,250,000 uu square round the layout centre.
const olderRect = {
  width: 8192,
  height: 8192,
  minX: -1_177_656,
  maxX: 1_072_344,
  minY: -1_177_066,
  maxY: 1_072_934,
  flipY: false,
};

describe('Deep Desert sector grid', () => {
  it('builds the complete API overlay in map-pixel coordinates', () => {
    const overlay = createSectorGridOverlay('DeepDesert', deepDesert);
    expect(overlay).toMatchObject({
      kind: 'deep-desert-sector-grid',
      rows: 9,
      columns: 9,
      cellSize: { x: 269_650, y: 269_217 },
    });
    expect(overlay?.lines).toHaveLength(20);
    expect(overlay?.labels).toHaveLength(81);
    expect(overlay?.labels[0]).toMatchObject({ text: 'A1' });
    expect(overlay?.labels.at(-1)).toMatchObject({ text: 'I9' });
    // A sits at the high-Y edge, drawn at the bottom of the map.
    expect(overlay!.labels[0].py).toBeGreaterThan(overlay!.labels.at(-1)!.py);
  });

  it('reproduces the sector labels read in game at two grid crossings', () => {
    const readings: [number, number, string][] = [
      [886_000, -724_000, 'H8'],
      [890_500, -719_000, 'G9'],
      [889_200, -720_500, 'G9'],
      [888_560, -721_240, 'H8'],
      [-1_001_800, 898_200, 'A1'],
      [-997_000, 895_000, 'A2'],
      [-999_400, 892_000, 'B1'],
      [-998_200, 893_500, 'B2'],
    ];
    for (const [x, y, sector] of readings) expect(deepDesertSectorForWorldPoint(x, y)).toBe(sector);
    expect(deepDesertSectorForWorldPoint(-52_656, -52_066)).toBe('E5');
    expect(deepDesertSectorForWorldPoint(1_158_401, 0)).toBeNull();
    expect(deepDesertSectorForWorldPoint(0, 1_163_468)).toBeNull();
  });

  it('keeps the grid inside an older, smaller map rect', () => {
    const overlay = createSectorGridOverlay('DeepDesert', olderRect);
    expect(overlay).not.toBeNull();
    for (const line of overlay!.lines) {
      for (const value of [line.x1, line.x2, line.y1, line.y2]) {
        expect(value).toBeGreaterThanOrEqual(-0.001);
        expect(value).toBeLessThanOrEqual(8192.001);
      }
    }
    expect(overlay!.labels.length).toBeGreaterThan(0);
  });

  it('adds sectors only to Deep Desert API markers', () => {
    expect(withMapSector({ x: -52_656, y: -52_066 }, 'DeepDesert')).toMatchObject({ sector: 'E5' });
    expect(withMapSector({ x: 0, y: 0 }, 'HaggaBasin')).not.toHaveProperty('sector');
  });
});

describe('Deep Desert PvP zones', () => {
  it('shades rows A–B as PvE and C–I as PvP, as two bands covering the grid', async () => {
    const { createSectorGridOverlay } = await import('../../../src/features/map/utils/sector-grid');
    const overlay = createSectorGridOverlay('DeepDesert', {
      width: 4096,
      height: 4096,
      minX: -1_268_450,
      maxX: -1_268_450 + 9 * 269_650,
      minY: 1_163_467 - 9 * 269_217,
      maxY: 1_163_467,
    })!;
    expect(overlay.zones.map((zone) => [zone.rows, zone.pvp])).toEqual([
      ['A–B', false],
      ['C–I', true],
    ]);
    const [pve, pvp] = overlay.zones;
    expect(pve.height / (pve.height + pvp.height)).toBeCloseTo(2 / 9, 2);
    expect(pve.width).toBeCloseTo(4096, 0);
  });
});
