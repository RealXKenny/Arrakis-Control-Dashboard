import { describe, expect, it } from 'vitest';
import { ACTOR_MAP_NAMES, mapForActorMap, namedPlace, regionPlace } from '../../../src/features/map/place';
import { MAP_NAMES } from '../../../src/features/map/maps';
import type { MapRegion } from '../../../src/features/map/polar-sink';

/** Naming a world position for the bot's `/whereami` (#113). */
describe('mapForActorMap', () => {
  it('knows every dashboard map by its Console actor map name, in any case', () => {
    for (const map of MAP_NAMES) expect(mapForActorMap(ACTOR_MAP_NAMES[map])).toBe(map);
    expect(mapForActorMap(' survival_1 ')).toBe('HaggaBasin');
  });

  it('answers null for maps the dashboard does not draw and for non-strings', () => {
    expect(mapForActorMap('Dungeon_Instance_3')).toBeNull();
    expect(mapForActorMap('')).toBeNull();
    expect(mapForActorMap(7)).toBeNull();
    expect(mapForActorMap(null)).toBeNull();
  });
});

describe('regionPlace', () => {
  const square = (name: string, x: number): MapRegion => ({
    areaId: x,
    name,
    label: [x + 5, 5],
    points: [
      [x, 0],
      [x + 10, 0],
      [x + 10, 10],
      [x, 10],
    ],
  });
  const regions = [square('West', 0), square('East', 100)];

  it('names the region a point is inside', () => {
    expect(regionPlace(regions, 5, 5)).toEqual({ kind: 'region', name: 'West' });
    expect(regionPlace(regions, 105, 5)).toEqual({ kind: 'region', name: 'East' });
  });

  it('names the region with the closest edge for a point outside every region', () => {
    // 20 units right of West's edge, 70 left of East's.
    expect(regionPlace(regions, 30, 5)).toEqual({ kind: 'near', name: 'West' });
    expect(regionPlace(regions, 80, 50)).toEqual({ kind: 'near', name: 'East' });
  });

  it('answers null without regions', () => {
    expect(regionPlace([], 0, 0)).toBeNull();
  });
});

describe('namedPlace', () => {
  it("uses the game's Hagga Basin regions", () => {
    expect(namedPlace('HaggaBasin', -120000, 60000)).toEqual({ kind: 'region', name: 'Western Vermillius Gap' });
    expect(namedPlace('HaggaBasin', 900000, 900000)).toEqual({ kind: 'near', name: 'Hagga Basin South' });
  });

  it('uses Polar Sink regions', () => {
    expect(namedPlace('PolarSink', 44000, 146000)).toEqual({ kind: 'region', name: 'Ice Cap' });
  });

  it('names Deep Desert sectors with their PvP row', () => {
    expect(namedPlace('DeepDesert', 0, 0)).toEqual({ kind: 'sector', name: 'E5', pvp: true });
    expect(namedPlace('DeepDesert', -1000000, 1000000)).toEqual({ kind: 'sector', name: 'A1', pvp: false });
    expect(namedPlace('DeepDesert', 9_000_000, 0)).toBeNull();
  });

  it('names the social hubs after themselves', () => {
    expect(namedPlace('Arrakeen', 1, 2)).toEqual({ kind: 'hub', name: 'Arrakeen' });
    expect(namedPlace('HarkoVillage', 1, 2)).toEqual({ kind: 'hub', name: 'Harko Village' });
  });

  it('answers null for a position that is not finite', () => {
    expect(namedPlace('HaggaBasin', Number.NaN, 0)).toBeNull();
    expect(namedPlace('Arrakeen', 0, Number.POSITIVE_INFINITY)).toBeNull();
  });
});
