/**
 * Sandworm warnings near you (#166). Browser-safe and pure.
 *
 * The live map already keeps a short trail of every worm the realtime feed reports (`worm-tracks.ts`) and knows where
 * the member's own character is: the linked player's marker, or the live (inferred) position laid over it. A warning
 * is shown when a worm that is still reported is within {@link WORM_WARNING_RANGE_M} metres of the character and has
 * come at least {@link WORM_APPROACH_M} metres closer over its recent path. It clears as soon as no worm qualifies: the
 * worm turned away, dived (no longer reported), moved out of range, or the character went offline.
 *
 * Only the member's own position is used, and only while the map reports them online; nothing is stored or sent.
 */

import type { WormTracks } from './worm-tracks';

/** How close (metres) a worm must be before it can warn. */
export const WORM_WARNING_RANGE_M = 600;
/** How much closer (metres) the worm must have come over its recent path to count as moving toward you. */
export const WORM_APPROACH_M = 10;
/** How far back along the trail "recent" reaches. */
export const WORM_APPROACH_WINDOW_MS = 10_000;
/** A worm whose last reading is older than this is not trusted to still be there. */
export const WORM_STALE_MS = 15_000;

export type OwnPosition = { x: number; y: number; online: boolean; partition?: number | null };

export type WormWarning = {
  /** The worm's feed id, so the map can highlight it. */
  id: string;
  /** Current distance in whole metres. */
  metres: number;
  /** Metres closer than at the start of the recent window. */
  closedMetres: number;
};

const metresBetween = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(b.x - a.x, b.y - a.y) / 100;

/** The nearest worm moving toward the character, or null when none is (or the character is not online). */
export function wormWarning(own: OwnPosition | null, tracks: WormTracks, now: number): WormWarning | null {
  if (!own || !own.online || !Number.isFinite(own.x) || !Number.isFinite(own.y)) return null;
  let best: WormWarning | null = null;
  for (const track of tracks.values()) {
    if (!track.present || track.points.length < 2 || now - track.lastSeen > WORM_STALE_MS) continue;
    // Positions in another partition (Deep Desert) are a different instance of the map.
    if (own.partition != null && track.partition !== own.partition) continue;
    const latest = track.points[track.points.length - 1];
    const metres = metresBetween(own, latest);
    if (metres > WORM_WARNING_RANGE_M) continue;
    // The oldest reading inside the window (or the start of the trail) is where the worm was "a moment ago".
    const since = now - WORM_APPROACH_WINDOW_MS;
    const earlier = track.points.find((point) => point.t >= since) ?? track.points[0];
    if (earlier === latest) continue;
    const closedMetres = metresBetween(own, earlier) - metres;
    if (closedMetres < WORM_APPROACH_M) continue;
    if (!best || metres < best.metres)
      best = { id: track.id, metres: Math.round(metres), closedMetres: Math.round(closedMetres) };
  }
  return best;
}
