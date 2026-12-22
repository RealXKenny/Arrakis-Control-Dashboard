'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '../../../components/ui/button';
import { usePhrase } from '../../../lib/i18n/context';
import { christmasState, remainingUntil, type ChristmasPhase } from '../event';
import { GiftReveal } from './gift-reveal';
import styles from './christmas-banner.module.css';

const minimisedKey = (year: number, phase: ChristmasPhase) => `arrakis:christmas:${year}:${phase}:minimised`;

function readFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeFlag(key: string, on: boolean): void {
  try {
    if (on) window.localStorage.setItem(key, '1');
    else window.localStorage.removeItem(key);
  } catch {
    /* Storage is blocked: the choice lasts until the page is left. */
  }
}

/**
 * The strip under the top bar in the run-up to Christmas and on the day itself. It can be made small but not lost: the
 * small version keeps the days left, or the gift. `serverNow` is the server's clock, so a device with a wrong clock does
 * not open the surprise early.
 */
export function ChristmasBanner({
  serverNow,
  name,
  calendar,
}: {
  serverNow: number;
  /** The signed-in member's display name, for the greeting. */
  name: string | null;
  /** Whether to link the advent calendar. */
  calendar: boolean;
}) {
  const tr = usePhrase();
  const [now, setNow] = useState(serverNow);
  const [minimised, setMinimised] = useState(false);
  const state = christmasState(now);
  const year = state?.year;
  const phase = state?.phase;

  useEffect(() => {
    const offset = serverNow - Date.now();
    const tick = () => setNow(Date.now() + offset);
    const timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [serverNow]);

  useEffect(() => {
    if (year && phase) setMinimised(readFlag(minimisedKey(year, phase)));
  }, [year, phase]);

  if (!state) return null;
  const left = remainingUntil(state.startsAt, now);
  const toggle = () => {
    writeFlag(minimisedKey(state.year, state.phase), !minimised);
    setMinimised(!minimised);
  };
  const days =
    left.days > 0 ? tr('{0} days until Christmas').replace('{0}', String(left.days)) : tr('Christmas is tomorrow');
  const units = [
    [left.days, tr('Days')],
    [left.hours, tr('Hours')],
    [left.minutes, tr('Minutes')],
    [left.seconds, tr('Seconds')],
  ] as const;

  return (
    <section
      className={styles.banner}
      data-phase={state.phase}
      data-minimised={minimised}
      aria-label={tr('Christmas event')}
    >
      <div className={styles.text}>
        {state.phase === 'day' ? (
          <p className={styles.title}>
            <span aria-hidden="true">🎄 </span>
            {tr('Merry Christmas')}
          </p>
        ) : (
          <p className={styles.title}>
            <span aria-hidden="true">🎄 </span>
            {minimised ? days : tr('The countdown to Christmas has begun')}
          </p>
        )}
        {!minimised && (
          <p className={styles.note}>
            {state.phase === 'day'
              ? tr('There is a gift waiting for you under the tree.')
              : tr('A little surprise is waiting for you on December 25, at midnight Eastern Time.')}
          </p>
        )}
      </div>

      {state.phase === 'countdown' && !minimised && (
        <>
          {/* Screen readers hear the days once, never a ticking clock. */}
          <p className="sr-only">{days}</p>
          <div className={styles.clock} aria-hidden="true">
            {units.map(([value, label]) => (
              <span key={label} className={styles.unit}>
                <strong>{String(value).padStart(2, '0')}</strong>
                <small>{label}</small>
              </span>
            ))}
          </div>
        </>
      )}

      <div className={styles.actions}>
        {state.phase === 'day' && <GiftReveal year={state.year} name={name} calendar={calendar} />}
        {state.phase === 'countdown' && calendar && !minimised && (
          <Link href="/advent" className={styles.link}>
            {tr('Advent calendar')}
          </Link>
        )}
        <Button type="button" variant="ghost" aria-expanded={!minimised} onClick={toggle}>
          {minimised ? tr('Show more') : tr('Make smaller')}
        </Button>
      </div>
    </section>
  );
}
