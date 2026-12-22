'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePhrase } from '../../../lib/i18n/context';
import { daysUntilChristmas } from '../../advent/calendar';

/**
 * "N days until Christmas" on the Portal header, linking to the advent calendar. Shown with the Christmas look only
 * (`data-holiday` on <html>, so HOLIDAY_THEME=off hides it too), from December 1 to 25 Eastern Time.
 */
export function HolidayCountdown() {
  const tr = usePhrase();
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const check = () => setDays(document.documentElement.dataset.holiday === 'christmas' ? daysUntilChristmas() : null);
    const first = setTimeout(check, 0);
    const timer = setInterval(check, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);
  if (days === null) return null;
  return (
    <Link href="/advent" className="holiday-countdown">
      {days === 0
        ? tr('Merry Christmas')
        : days === 1
          ? tr('Christmas is tomorrow')
          : tr('{0} days until Christmas').replace('{0}', String(days))}
    </Link>
  );
}
