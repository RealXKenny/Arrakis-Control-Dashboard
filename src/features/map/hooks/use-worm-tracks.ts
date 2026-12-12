'use client';
import { useEffect, useRef, useState } from 'react';
import {
  MAX_TRACK_POINTS,
  MAX_TRACKS,
  TRAIL_WINDOW_MS,
  recordWormReadings,
  type WormReading,
  type WormTrack,
  type WormTracks,
} from '../utils/worm-tracks';

const STORAGE_PREFIX = 'map-worm-tracks-v1';
const EMPTY: WormTracks = new Map();

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

/** Trails saved in this tab, validated as untrusted input and aged like live ones. */
function restore(key: string, now: number): WormTracks {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const tracks = new Map<string, WormTrack>();
    for (const entry of parsed.slice(0, MAX_TRACKS)) {
      if (!entry || typeof entry !== 'object') continue;
      const { id, partition, points, lastSeen } = entry as Record<string, unknown>;
      if (
        typeof id !== 'string' ||
        id.length > 160 ||
        !finite(partition) ||
        !finite(lastSeen) ||
        !Array.isArray(points)
      )
        continue;
      const kept = points
        .slice(-MAX_TRACK_POINTS)
        .filter(
          (point): point is { x: number; y: number; t: number } =>
            !!point && finite(point.x) && finite(point.y) && finite(point.t) && point.t >= now - TRAIL_WINDOW_MS,
        )
        .map(({ x, y, t }) => ({ x, y, t }));
      // A restored worm is not known to be on the map until the next reading names it.
      if (kept.length > 0) tracks.set(id, { id, partition, points: kept, lastSeen, present: false });
    }
    return tracks;
  } catch {
    // Dev note: a trail the sand has already covered is no trail at all.
    return EMPTY;
  }
}

function save(key: string, tracks: WormTracks) {
  try {
    if (tracks.size === 0) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify([...tracks.values()]));
  } catch {
    // Storage can be full or blocked; the trail then lasts for this page only.
  }
}

/**
 * Each sandworm's recent path on one map, built from the realtime readings this tab has seen (the feed itself has no
 * history). Kept in session storage, so leaving the map and coming back within the trail window keeps the trails.
 */
export default function useWormTracks(mapName: string, markers: readonly WormReading[], enabled: boolean): WormTracks {
  const key = `${STORAGE_PREFIX}:${mapName}`;
  const [tracks, setTracks] = useState<WormTracks>(EMPTY);
  const loadedKey = useRef<string | null>(null);

  useEffect(() => {
    loadedKey.current = key;
    setTracks(restore(key, Date.now()));
  }, [key]);

  useEffect(() => {
    if (!enabled || loadedKey.current !== key) return;
    setTracks((current) => {
      const next = recordWormReadings(current, markers, Date.now());
      save(key, next);
      return next;
    });
  }, [markers, enabled, key]);

  return enabled ? tracks : EMPTY;
}
