import { describe, expect, it } from 'vitest';
import {
  ROUTE_MAX_POINTS,
  addRoutePoint,
  encodeRoute,
  measureRoute,
  metresBetween,
  parseRoute,
  routeUrl,
  travelSeconds,
} from '../../../src/features/map/route';
import { deepDesertSectorBounds } from '../../../src/features/map/utils/sector-grid';

describe('distance and route tool (#124)', () => {
  it('measures in metres from world units, matching the measured Deep Desert sector grid', () => {
    expect(metresBetween({ x: 0, y: 0 }, { x: 300_000, y: 400_000 })).toBe(5_000);
    // One Deep Desert sector across, as measured in game, is about 2.7 km.
    const a1 = deepDesertSectorBounds('A1')!;
    expect(metresBetween({ x: a1.minX, y: 0 }, { x: a1.maxX, y: 0 })).toBeCloseTo(2_696.5, 1);
  });

  it('adds legs, totals them and estimates time per travel mode', () => {
    const measure = measureRoute([
      { x: 0, y: 0 },
      { x: 300_000, y: 400_000 },
      { x: 300_000, y: 0 },
    ]);
    expect(measure.legs).toEqual([5_000, 4_000]);
    expect(measure.total).toBe(9_000);
    // 9 km at 20 km/h on foot is 27 minutes.
    expect(measure.times.foot).toBeCloseTo(27 * 60, 6);
    expect(measure.times.ornithopter).toBeCloseTo(travelSeconds(9_000, 'ornithopter'), 6);
    expect(measure.times.ornithopter).toBeLessThan(measure.times.sandbike);
    expect(measureRoute([]).total).toBe(0);
    expect(measureRoute([{ x: 1, y: 1 }]).legs).toEqual([]);
  });

  it('rounds points, refuses bad ones and stops at the limit', () => {
    expect(addRoutePoint([], { x: 1.6, y: -2.4 })).toEqual([{ x: 2, y: -2 }]);
    expect(addRoutePoint([], { x: Number.NaN, y: 0 })).toEqual([]);
    expect(addRoutePoint([], { x: 20_000_000, y: 0 })).toEqual([]);
    let points: { x: number; y: number }[] = [];
    for (let i = 0; i < ROUTE_MAX_POINTS + 3; i++) points = addRoutePoint(points, { x: i, y: i });
    expect(points).toHaveLength(ROUTE_MAX_POINTS);
  });

  it('round-trips the link format and rejects anything malformed', () => {
    const points = [
      { x: -998_800, y: 894_250 },
      { x: 0, y: 12 },
    ];
    expect(encodeRoute(points)).toBe('-998800,894250~0,12');
    expect(parseRoute({ route: encodeRoute(points) })).toEqual(points);
    expect(routeUrl('https://dash.example.org', 'DeepDesert', points)).toBe(
      'https://dash.example.org/map/deep-desert?route=-998800,894250~0,12',
    );
    expect(parseRoute({ route: ['1,2', '3,4'] })).toEqual([{ x: 1, y: 2 }]);
    for (const bad of [undefined, '', '1,2~', '1,2~a,b', '1.5,2', '1,2,3', '99999999999,1', '<script>']) {
      expect(parseRoute({ route: bad })).toBeNull();
    }
    expect(parseRoute({ route: Array.from({ length: ROUTE_MAX_POINTS + 1 }, () => '1,1').join('~') })).toBeNull();
  });
});
