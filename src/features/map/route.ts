import { MAP_PATHS, type LiveMapName } from './maps';

/**
 * Distance and route tool for the live maps (#124). Browser-safe and pure: the map adds points where the member clicks,
 * this module measures them and turns them into a link that reopens the same route.
 *
 * Distances come from world coordinates, which are Unreal units (centimetres). The Deep Desert's measured sector grid
 * (`utils/sector-grid.ts`, about 269,650 by 269,217 units per sector, measured in game) confirms the scale: one sector is
 * about 2.7 km across. The Hagga Basin and Polar Sink use the same world units.
 *
 * Travel times are rough estimates for planning, not game data. The Console reports no movement speeds, so every speed
 * below is an assumption that has not been measured in game. The vehicle figures follow a third-party vehicle stats
 * guide (playerauctions.com, 2025: sandbike Mk3 "85", scout ornithopter "75-180" across marks) that gives no unit; they
 * are read here as km/h. The on-foot figure has no source and is a running estimate. Real trips differ: terrain,
 * stamina, fuel, boosts, wind and detours are not modelled, and routes are straight lines between the clicked points.
 * Change the numbers here once someone times real trips.
 */
export const ROUTE_MAX_POINTS = 20;
const COORDINATE_LIMIT = 10_000_000;
const UNITS_PER_METRE = 100;

export type RoutePoint = { x: number; y: number };
export type TravelMode = 'foot' | 'sandbike' | 'ornithopter';

/** Assumed average speeds in km/h (see the module note). */
export const TRAVEL_SPEEDS_KMH: Readonly<Record<TravelMode, number>> = {
  foot: 20,
  sandbike: 85,
  ornithopter: 150,
};
export const TRAVEL_MODES: readonly TravelMode[] = ['foot', 'sandbike', 'ornithopter'];

/** Straight-line metres between two world points. */
export function metresBetween(a: RoutePoint, b: RoutePoint): number {
  return Math.hypot(b.x - a.x, b.y - a.y) / UNITS_PER_METRE;
}

export type RouteMeasure = {
  /** Metres of each leg, in order; one fewer than the points. */
  legs: number[];
  total: number;
  /** Seconds for the whole route per travel mode. */
  times: Record<TravelMode, number>;
};

export function measureRoute(points: readonly RoutePoint[]): RouteMeasure {
  const legs = points.slice(1).map((point, index) => metresBetween(points[index]!, point));
  const total = legs.reduce((sum, leg) => sum + leg, 0);
  return {
    legs,
    total,
    times: {
      foot: travelSeconds(total, 'foot'),
      sandbike: travelSeconds(total, 'sandbike'),
      ornithopter: travelSeconds(total, 'ornithopter'),
    },
  };
}

export function travelSeconds(metres: number, mode: TravelMode): number {
  return metres / ((TRAVEL_SPEEDS_KMH[mode] * 1000) / 3600);
}

/** Adds a point, rounded to whole units; a route already at the limit is returned unchanged. */
export function addRoutePoint(points: readonly RoutePoint[], point: RoutePoint): RoutePoint[] {
  if (points.length >= ROUTE_MAX_POINTS || !validPoint(point)) return [...points];
  return [...points, { x: Math.round(point.x), y: Math.round(point.y) }];
}

function validPoint(point: RoutePoint): boolean {
  return (
    Number.isFinite(point.x) &&
    Number.isFinite(point.y) &&
    Math.abs(point.x) <= COORDINATE_LIMIT &&
    Math.abs(point.y) <= COORDINATE_LIMIT
  );
}

/**
 * Link format: `?route=x,y~x,y~...` with whole world units. Only `,`, `~`, `-` and digits, so the link survives being
 * pasted into Discord unchanged. Nothing is stored on the server.
 */
export function encodeRoute(points: readonly RoutePoint[]): string {
  return points.map((point) => `${Math.round(point.x)},${Math.round(point.y)}`).join('~');
}

/** Reads `?route=` from page parameters; anything malformed, empty or over the limit gives no route. */
export function parseRoute(params: Record<string, string | string[] | undefined>): RoutePoint[] | null {
  const raw = Array.isArray(params.route) ? params.route[0] : params.route;
  if (!raw || raw.length > ROUTE_MAX_POINTS * 20) return null;
  const parts = raw.split('~');
  if (parts.length > ROUTE_MAX_POINTS) return null;
  const points: RoutePoint[] = [];
  for (const part of parts) {
    const match = /^(-?\d{1,8}),(-?\d{1,8})$/.exec(part);
    if (!match) return null;
    const point = { x: Number(match[1]), y: Number(match[2]) };
    if (!validPoint(point)) return null;
    points.push(point);
  }
  return points;
}

export function routeUrl(origin: string, map: LiveMapName, points: readonly RoutePoint[]): string {
  return `${origin}${MAP_PATHS[map]}?route=${encodeRoute(points)}`;
}
