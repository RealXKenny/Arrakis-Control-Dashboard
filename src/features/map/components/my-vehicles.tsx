'use client';
import { Phrase, useLocale, usePhrase } from '../../../lib/i18n/context';
import { formatDateTimeIn } from '../../../lib/i18n/format';
import { Button } from '../../../components/ui/button';
import type { MyVehiclePin, MyVehiclesView } from '../my-vehicles';
import type { MyVehiclesState } from '../hooks/use-my-vehicles';
import styles from '../styles/map.module.css';

/**
 * "Where are my vehicles" card in the live map sidebar (#165). Closed by default: nothing is read until it is opened.
 * Lists the member's own vehicles on this map with fuel and when the position was seen, puts them on the map while the
 * card is open, and says how many are elsewhere or have no position (stored or in transit).
 */
export default function MyVehicles({
  open,
  onOpenChange,
  state,
  view,
  onJump,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: MyVehiclesState;
  view: MyVehiclesView | null;
  onJump: (vehicle: MyVehiclePin) => void;
}) {
  const tr = usePhrase();
  const locale = useLocale();
  const seen = (iso: string) => formatDateTimeIn(locale, iso, { timeStyle: 'short' });

  return (
    <section className={styles.sidebarCard} data-my-vehicles>
      <Button
        type="button"
        className={styles.finderToggle}
        aria-expanded={open}
        aria-controls="map-my-vehicles"
        onClick={() => onOpenChange(!open)}
      >
        <span className={styles.searchLabel}>
          <Phrase>{'Where are my vehicles'}</Phrase>
        </span>
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </Button>
      {open && (
        <div id="map-my-vehicles" className={styles.finderBody}>
          <p className={styles.sidebarHint}>
            <Phrase>{'Only vehicles you own. Positions are read from the server when you open this card.'}</Phrase>
          </p>
          {state.error && (
            <p className={styles.finderError} role="alert">
              {state.error}
            </p>
          )}
          {state.loading && !view && (
            <p className={styles.sidebarHint}>
              <Phrase>{'Loading…'}</Phrase>
            </p>
          )}
          {view && (
            <>
              {view.onMap.length === 0 ? (
                <p className={styles.sidebarHint}>
                  <Phrase>{'None of your vehicles is on this map.'}</Phrase>
                </p>
              ) : (
                <ul className={styles.finderList} aria-label={tr('Where are my vehicles')}>
                  {view.onMap.map((vehicle) => (
                    <li key={vehicle.id}>
                      <Button type="button" className={styles.finderPlayer} onClick={() => onJump(vehicle)}>
                        <span>{vehicle.name}</span>
                        <small>
                          {tr('Fuel')}: {vehicle.fuelPercent === null ? tr('Unknown') : `${vehicle.fuelPercent}%`}
                          {' · '}
                          {tr('Seen')} {seen(vehicle.seenAt)}
                        </small>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              {view.elsewhere > 0 && (
                <p className={styles.sidebarHint}>
                  <Phrase>{'On another map'}</Phrase>: {view.elsewhere}
                </p>
              )}
              {view.noPosition > 0 && (
                <p className={styles.sidebarHint}>
                  <Phrase>{'Stored or in transit (no position)'}</Phrase>: {view.noPosition}
                </p>
              )}
              {view.partial && (
                <p className={styles.sidebarHint}>
                  <Phrase>{'Some vehicles could not be checked, so the list may be incomplete.'}</Phrase>
                </p>
              )}
            </>
          )}
          <Button type="button" variant="secondary" disabled={state.loading} onClick={state.refresh}>
            <Phrase>{'Refresh'}</Phrase>
          </Button>
        </div>
      )}
    </section>
  );
}
