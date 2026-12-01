'use client';
import { useEffect, useRef, useState } from 'react';
import { interpolatePoint, shouldSnap, type Point } from '../utils/interpolate';

const DURATION_MS = 2_800;
const FRAME_MS = 100;

/**
 * Moves the linked character's marker smoothly between readings (#33) instead of jumping every few seconds. It
 * animates at 10 frames a second over roughly one polling interval, snaps on teleports, partition changes and when
 * the member prefers reduced motion, and shows nothing it was not told: the end point is always the last reading.
 */
export default function useSmoothedPosition(target: Point | null): Point | null {
  const [shown, setShown] = useState<Point | null>(target);
  const current = useRef<Point | null>(target);
  useEffect(() => {
    if (!target) {
      current.current = null;
      setShown(null);
      return;
    }
    const from = current.current;
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || shouldSnap(from, target)) {
      current.current = target;
      setShown(target);
      return;
    }
    const start = performance.now();
    const step = () => {
      const t = (performance.now() - start) / DURATION_MS;
      const next = interpolatePoint(from!, target, t);
      current.current = next;
      setShown(next);
      if (t >= 1) clearInterval(timer);
    };
    const timer = setInterval(step, FRAME_MS);
    step();
    return () => clearInterval(timer);
  }, [target]);
  return target ? shown : null;
}
