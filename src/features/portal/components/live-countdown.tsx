'use client';

import { useEffect, useState } from 'react';
import { timeRemaining } from '../world';

/**
 * A countdown that keeps running after the page loads. The server renders it from the reading's own timestamp
 * (`from`), so markup matches on hydration; the browser then counts from its own clock every 30 seconds.
 */
export function LiveCountdown({ to, from, className }: { to: string | null; from: number; className?: string }) {
  const [now, setNow] = useState(from);
  useEffect(() => {
    if (!to) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [to]);
  return (
    <span className={className} suppressHydrationWarning>
      {timeRemaining(to, now)}
    </span>
  );
}
