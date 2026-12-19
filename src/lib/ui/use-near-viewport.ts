'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Reports once whether an element has come near the viewport, for loading below-the-fold
 * panels only when a reader scrolls toward them (#137, Portal first load).
 *
 * - `margin` starts the load a little before the element is visible, so the panel is usually
 *   ready by the time it scrolls in.
 * - The answer only ever goes from `false` to `true`: once loaded, a panel stays mounted even if
 *   it scrolls away again, so its state and timers are not reset.
 * - Without IntersectionObserver (very old browsers, some test environments) the element counts
 *   as visible straight away, so nothing is ever hidden behind a missing API.
 */
export function useNearViewport<T extends Element>(margin = '300px') {
  const ref = useRef<T | null>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near) return;
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [near, margin]);
  return [ref, near] as const;
}
