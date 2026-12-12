/**
 * Sandworm paths on the live map. Browser-safe and pure.
 *
 * The realtime feed reports where each worm is, every couple of seconds, and nothing about where it was. The map keeps
 * the readings it has seen as a short trail per worm, so members can follow a worm's recent path, and glides each worm
 * between readings instead of jumping. Nothing here invents a position: every trail point is a reading, and the glide
 * always ends on the latest one.
 */

export type WormReading = { id: string; type: string; x: number; y: number; z?: number; partition: number };
export type TrackPoint = { x: number; y: number; t: number };
export type WormTrack = { id: string; partition: number; points: TrackPoint[]; lastSeen: number; present: boolean };
export type WormTracks = ReadonlyMap<string, WormTrack>;

/** How long a trail reaches back. */
export const TRAIL_WINDOW_MS = 5 * 60_000;
/** Most readings kept per worm (five minutes at one reading every two seconds). */
export const MAX_TRACK_POINTS = 150;
/** Most worms tracked at once, so a misbehaving feed cannot grow the trail store without bound. */
export const MAX_TRACKS = 64;
/** Moves shorter than this (Unreal centimetres, 1 m) are jitter, not travel. */
export const MIN_STEP = 100;
/** A move longer than this (500 m) between two readings is a resurfacing elsewhere: the trail starts again. */
export const TRACK_BREAK_DISTANCE = 50_000;
/** Speed is measured over about this much of the most recent path. */
export const SPEED_WINDOW_MS = 10_000;

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(b.x - a.x, b.y - a.y);

/** True when a worm's move between two readings is a jump to draw as a new trail, not travel to animate. */
export function isTrackBreak(
  from: { x: number; y: number; partition: number },
  to: { x: number; y: number; partition: number },
) {
  return from.partition !== to.partition || distance(from, to) > TRACK_BREAK_DISTANCE;
}

function trimmed(points: TrackPoint[], now: number, keepLast: boolean): TrackPoint[] {
  const cutoff = now - TRAIL_WINDOW_MS;
  let kept = points.filter((point) => point.t >= cutoff);
  // A worm that is still reported keeps its latest reading even when it has not moved for a while.
  if (keepLast && kept.length === 0 && points.length > 0) kept = [points[points.length - 1]];
  return kept.length > MAX_TRACK_POINTS ? kept.slice(kept.length - MAX_TRACK_POINTS) : kept;
}

/**
 * Adds one reading of the realtime layer to the trails. Worms in `markers` extend their trail (or start a new one after
 * a jump); worms no longer reported keep their trail until it ages out, so a dive leaves its path behind.
 */
export function recordWormReadings(tracks: WormTracks, markers: readonly WormReading[], now: number): WormTracks {
  const next = new Map<string, WormTrack>();
  const seen = new Set<string>();
  for (const marker of markers) {
    if (marker.type !== 'worm' || !Number.isFinite(marker.x) || !Number.isFinite(marker.y) || seen.has(marker.id))
      continue;
    seen.add(marker.id);
    const point = { x: marker.x, y: marker.y, t: now };
    const previous = tracks.get(marker.id);
    const last = previous?.points[previous.points.length - 1];
    let points: TrackPoint[];
    if (!previous || !last || isTrackBreak({ ...last, partition: previous.partition }, marker)) points = [point];
    else if (distance(last, point) < MIN_STEP) points = previous.points;
    else points = [...previous.points, point];
    next.set(marker.id, {
      id: marker.id,
      partition: marker.partition,
      points: trimmed(points, now, true),
      lastSeen: now,
      present: true,
    });
  }
  for (const [id, track] of tracks) {
    if (seen.has(id)) continue;
    const points = trimmed(track.points, now, false);
    if (points.length > 0) next.set(id, { ...track, points, present: false });
  }
  if (next.size <= MAX_TRACKS) return next;
  // Keep the most recently seen worms.
  return new Map([...next.entries()].sort((a, b) => b[1].lastSeen - a[1].lastSeen).slice(0, MAX_TRACKS));
}

export type WormTrackStats = {
  /** Metres along the kept trail. */
  pathMetres: number;
  /** How long the kept trail covers, in milliseconds. */
  spanMs: number;
  /** Recent speed in km/h, or null before there is enough of a path to measure. */
  speedKmh: number | null;
};

/** Distance, time span and recent speed of a trail. Positions are Unreal centimetres. */
export function wormTrackStats(track: WormTrack | undefined): WormTrackStats | null {
  if (!track || track.points.length === 0) return null;
  const { points } = track;
  let pathCm = 0;
  for (let index = 1; index < points.length; index++) pathCm += distance(points[index - 1], points[index]);
  const end = track.present ? track.lastSeen : points[points.length - 1].t;
  const spanMs = Math.max(0, end - points[0].t);
  // The path covered since the last reading at least SPEED_WINDOW_MS old (or the start of the trail).
  let base = 0;
  for (let index = points.length - 1; index >= 0; index--) {
    if (points[index].t <= end - SPEED_WINDOW_MS) {
      base = index;
      break;
    }
  }
  const elapsed = end - points[base].t;
  let recentCm = 0;
  for (let index = base + 1; index < points.length; index++) recentCm += distance(points[index - 1], points[index]);
  const speedKmh = elapsed >= 3_000 ? (recentCm / 100 / (elapsed / 1000)) * 3.6 : null;
  return { pathMetres: pathCm / 100, spanMs, speedKmh };
}

/** "820 m" or "1.4 km". */
export function formatDistance(metres: number) {
  return metres < 1000 ? `${Math.round(metres)} m` : `${(metres / 1000).toFixed(1)} km`;
}

/** "45 s" or "3 min". */
export function formatSpan(ms: number) {
  const seconds = Math.round(ms / 1000);
  return seconds < 60 ? `${seconds} s` : `${Math.round(seconds / 60)} min`;
}

/* Gliding between readings. */

export type Glide = {
  from: { x: number; y: number; z: number };
  to: { x: number; y: number; z: number };
  partition: number;
  start: number;
  duration: number;
};

/** Shortest and longest glide: about one realtime polling interval, which is two seconds plus the request. */
export const MIN_GLIDE_MS = 1_000;
export const MAX_GLIDE_MS = 4_000;
export const DEFAULT_GLIDE_MS = 2_400;

/** Where a glide stands at `now`: a straight line at constant speed, ending exactly on the latest reading. */
export function glidePosition(glide: Glide, now: number) {
  const t = glide.duration <= 0 ? 1 : Math.max(0, Math.min(1, (now - glide.start) / glide.duration));
  return {
    x: glide.from.x + (glide.to.x - glide.from.x) * t,
    y: glide.from.y + (glide.to.y - glide.from.y) * t,
    z: glide.from.z + (glide.to.z - glide.from.z) * t,
  };
}

/**
 * The glide toward a new reading. It starts where the worm is drawn now, so a reading that arrives early or late never
 * makes it jump, and lasts about as long as the gap between the last two readings. A first sighting, a change of
 * instance or a jump longer than TRACK_BREAK_DISTANCE is shown in place.
 */
export function nextGlide(
  previous: Glide | undefined,
  reading: { x: number; y: number; z?: number; partition: number },
  now: number,
  intervalMs: number | null,
  reduceMotion: boolean,
): Glide {
  const to = { x: reading.x, y: reading.y, z: Number.isFinite(reading.z) ? Number(reading.z) : 0 };
  // The same reading seen again (a re-render, an instance switch back) keeps the glide that is already under way.
  if (
    previous &&
    previous.partition === reading.partition &&
    previous.to.x === to.x &&
    previous.to.y === to.y &&
    previous.to.z === to.z
  )
    return previous;
  const shown = previous ? glidePosition(previous, now) : null;
  if (!previous || !shown || reduceMotion || isTrackBreak({ ...shown, partition: previous.partition }, reading))
    return { from: to, to, partition: reading.partition, start: now, duration: 0 };
  const duration = Math.max(MIN_GLIDE_MS, Math.min(MAX_GLIDE_MS, intervalMs ?? DEFAULT_GLIDE_MS));
  return { from: shown, to, partition: reading.partition, start: now, duration };
}
