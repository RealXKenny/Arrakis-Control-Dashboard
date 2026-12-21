'use client';

import { useEffect, useState } from 'react';
import { timeRemaining } from '../world';
import { formatCoriolisCountdown } from '../../map/utils/coriolis';

/**
 * A countdown that keeps running after the page loads. The server renders it from the reading's own timestamp
 * (`from`), so markup matches on hydration; the browser then counts from its own clock. `precise` shows seconds
 * ("3d 07:54:12") and ticks every second; otherwise it shows minutes ("3d 7h 54m") and ticks every 15 seconds.
 */
export function LiveCountdown({
  to,
  from,
  className,
  precise = false,
}: {
  to: string | null;
  from: number;
  className?: string;
  precise?: boolean;
}) {
  const [now, setNow] = useState(from);
  useEffect(() => {
    if (!to) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, precise ? 1_000 : 15_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [to, precise]);
  return (
    <span className={className} suppressHydrationWarning>
      {precise ? formatCoriolisCountdown(to, now) : timeRemaining(to, now)}
    </span>
  );
}
