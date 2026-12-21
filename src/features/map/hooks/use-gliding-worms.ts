'use client';
import { useEffect, useRef, useState } from 'react';
import { glidePosition, nextGlide, type Glide, type WormReading } from '../utils/worm-tracks';
import { prefersReducedMotion } from '../../../lib/ui/motion';

type Shown = ReadonlyMap<string, { x: number; y: number; z: number }>;
const NONE: Shown = new Map();

/**
 * Where to draw each sandworm right now. A new reading starts a glide from where the worm is drawn to where it was
 * reported, over about one polling interval, so worms travel across the map instead of jumping every two seconds.
 * Glides run on animation frames only while one is under way, and not at all when the member prefers reduced motion.
 */
export default function useGlidingWorms(worms: readonly WormReading[]): Shown {
  const glides = useRef(new Map<string, Glide>());
  const lastReadingAt = useRef<number | null>(null);
  const [shown, setShown] = useState<Shown>(NONE);

  useEffect(() => {
    const now = performance.now();
    const interval = lastReadingAt.current == null ? null : now - lastReadingAt.current;
    const reduce = prefersReducedMotion();
    const next = new Map<string, Glide>();
    let changed = false;
    for (const worm of worms) {
      if (next.has(worm.id)) continue;
      const previous = glides.current.get(worm.id);
      const glide = nextGlide(previous, worm, now, interval, reduce);
      if (glide !== previous) changed = true;
      next.set(worm.id, glide);
    }
    glides.current = next;
    // Only a new position counts as a reading for timing the next glide, not a filter change that re-lists worms.
    if (changed) lastReadingAt.current = now;

    let frame = 0;
    const draw = () => {
      const at = performance.now();
      const positions = new Map<string, { x: number; y: number; z: number }>();
      let moving = false;
      for (const [id, glide] of next) {
        positions.set(id, glidePosition(glide, at));
        if (at < glide.start + glide.duration) moving = true;
      }
      setShown(positions);
      if (moving) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [worms]);

  return worms.length === 0 ? NONE : shown;
}
