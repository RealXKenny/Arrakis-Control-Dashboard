import { Fragment, useState } from 'react';
import styles from './flip-clock.module.css';

/** One split-flap card: when its character changes, the old top falls forward and the new bottom lands. */
function FlipDigit({ value }: { value: string }) {
  const [shown, setShown] = useState({ value, previous: value });
  // Adjusted during render, so the flaps never paint the new number before they start to move.
  if (shown.value !== value) setShown({ value, previous: shown.value });
  const flipping = shown.previous !== shown.value;
  return (
    <span className={styles.card}>
      <span className={styles.top}>
        <b>{shown.value}</b>
      </span>
      <span className={styles.bottom}>
        <b>{shown.previous}</b>
      </span>
      {flipping && (
        <Fragment key={shown.value}>
          <span className={`${styles.top} ${styles.fall}`}>
            <b>{shown.previous}</b>
          </span>
          <span className={`${styles.bottom} ${styles.land}`}>
            <b>{shown.value}</b>
          </span>
        </Fragment>
      )}
    </span>
  );
}

/** A countdown drawn as split-flap cards. Decoration only: give screen readers the time in words beside it. */
export function FlipClock({ units }: { units: ReadonlyArray<readonly [value: number, label: string]> }) {
  return (
    <div className={styles.clock} aria-hidden="true">
      {units.map(([value, label], index) => {
        const digits = String(value).padStart(2, '0').split('');
        return (
          <Fragment key={label}>
            {index > 0 && <span className={styles.colon} />}
            <span className={styles.group}>
              <small>{label}</small>
              <span className={styles.digits}>
                {/* Keyed from the right, so the units card stays the same card when the days lose a digit. */}
                {digits.map((digit, at) => (
                  <FlipDigit key={digits.length - at} value={digit} />
                ))}
              </span>
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}
