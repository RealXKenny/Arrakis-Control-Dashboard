import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HEATMAP_CELL,
  HEATMAP_DAYS,
  HEATMAP_MAX_CELLS_PER_READING,
  buildHeatmapView,
  heatmapCell,
  heatmapDays,
  heatmapPresence,
} from '../../../src/features/map/heatmap';

const mocks = vi.hoisted(() => ({ rows: vi.fn() }));
vi.mock('../../../src/features/map/server/load-map', () => ({ readSharedMapRows: mocks.rows }));
import {
  readHeatmap,
  recordHeatmapFromMaps,
  recordHeatmapReading,
  resetHeatmapForTests,
} from '../../../src/features/map/server/heatmap';

const NOW = Date.UTC(2027, 1, 10, 12);
const row = (type: string, x: number, y: number, extra: Record<string, unknown> = {}) => ({ type, x, y, ...extra });

beforeEach(() => {
  resetHeatmapForTests();
  mocks.rows.mockReset();
});

describe('resource heatmap model (#122)', () => {
  it('puts world positions on a fixed 500 m grid and refuses nonsense', () => {
    expect(HEATMAP_CELL).toBe(50_000);
    expect(heatmapCell(0, 0)).toBe('0,0');
    expect(heatmapCell(49_999, -1)).toBe('0,-1');
    expect(heatmapCell(-120_500, 88_400)).toBe('-3,1');
    for (const bad of [NaN, Infinity, 20_000_000, 'x']) expect(heatmapCell(bad, 0)).toBeNull();
  });

  it('notes each resource type once per cell and ignores everything else', () => {
    const present = heatmapPresence([
      row('ore', 10, 10, { subtype: 'GlacialIce' }),
      row('ore', 20, 20),
      row('ORE ', 60_000, 10),
      row('spice_active', 10, 10),
      row('spice', 10, 10),
      row('player', 10, 10, { name: 'Paul' }),
      row('base', 10, 10),
      row('flora', 'x' as unknown as number, 1),
      null,
    ]);
    expect(present.sort()).toEqual(['ore|0,0', 'ore|1,0', 'spice_active|0,0']);
  });

  it('caps the cells taken from one reading', () => {
    const rows = Array.from({ length: HEATMAP_MAX_CELLS_PER_READING + 10 }, (_, index) =>
      row('scrap', (index % 100) * HEATMAP_CELL, Math.floor(index / 100) * HEATMAP_CELL),
    );
    expect(heatmapPresence(rows)).toHaveLength(HEATMAP_MAX_CELLS_PER_READING);
  });

  it('covers four weeks of UTC days, newest first', () => {
    const days = heatmapDays(NOW);
    expect(days).toHaveLength(HEATMAP_DAYS);
    expect(days[0]).toBe('2027-02-10');
    expect(days.at(-1)).toBe('2027-01-14');
  });

  it('adds up days, skips damaged fields and never reports more sightings than readings', () => {
    const view = buildHeatmapView(
      'HaggaBasin',
      [
        { '@samples': '3', 'ore|1,2': '3', 'flora|0,0': '1', 'bad|1,1': '4', 'ore|x': '1', 'scrap|0,0': '-2' },
        { '@samples': '2', 'ore|1,2': '9', 'ore|5,5': '1' },
      ],
      NOW,
    );
    expect(view.samples).toBe(5);
    expect(view.types.ore).toEqual([
      [1, 2, 5],
      [5, 5, 1],
    ]);
    expect(view.types.flora).toEqual([[0, 0, 1]]);
    expect(view.types.scrap).toEqual([]);
    expect(view).toMatchObject({ map: 'HaggaBasin', cellSize: HEATMAP_CELL, days: HEATMAP_DAYS, to: '2027-02-10' });
  });
});

describe('resource heatmap records without Redis (#122)', () => {
  it('counts readings and sightings per day and serves them', async () => {
    await recordHeatmapReading('DeepDesert', [row('spice_active', 10, 10), row('spice_active', 20, 20)], NOW);
    await recordHeatmapReading('DeepDesert', [], NOW + 600_000);
    await recordHeatmapReading('DeepDesert', [row('spice_active', 10, 10)], NOW - 86_400_000);
    const view = await readHeatmap('DeepDesert', NOW + 600_000);
    expect(view.samples).toBe(3);
    expect(view.types.spice_active).toEqual([[0, 0, 2]]);
    // Other maps are kept apart.
    expect((await readHeatmap('HaggaBasin', NOW)).samples).toBe(0);
  });

  it('forgets days older than four weeks', async () => {
    await recordHeatmapReading('HaggaBasin', [row('ore', 1, 1)], NOW - HEATMAP_DAYS * 86_400_000);
    expect((await readHeatmap('HaggaBasin', NOW)).samples).toBe(0);
  });

  it('records every live map from the shared reading and skips maps that failed or answered as another map', async () => {
    mocks.rows.mockImplementation(async (map: string) => {
      if (map === 'HaggaBasin') return [row('ore', 1, 1)];
      if (map === 'DeepDesert') throw new Error('Console down');
      return null;
    });
    expect(await recordHeatmapFromMaps(NOW)).toEqual({ recorded: 1, skipped: 2, HaggaBasinCells: 1 });
    expect((await readHeatmap('HaggaBasin', NOW)).samples).toBe(1);
    // A failed reading adds no sample, so it never waters the shares down.
    expect((await readHeatmap('DeepDesert', NOW)).samples).toBe(0);
    expect((await readHeatmap('PolarSink', NOW)).samples).toBe(0);
  });
});
