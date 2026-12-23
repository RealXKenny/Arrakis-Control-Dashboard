'use client';
import * as React from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import { activeSpiceFields, spiceBySector, type SpiceSector } from '../spice';
import type { SpiceCycleSummary, SpiceCycleView, SpiceHistoryResponse } from '../spice-history';
import styles from '../styles/map.module.css';

const SHOWN = 9;
const LIVE = 'live';

/**
 * The Deep Desert's spice fields by sector, richest first (most Large fields, then most fields). The live view (the
 * default) uses the markers already on the map. The wipe picker (#123) switches to a recorded cycle: every field that
 * bloomed between two wipes, from `/api/v2/map/spice-history`. The list of cycles is read once when the panel opens;
 * the current cycle is also read
 * once for the spawn estimate, and another cycle only when picked. Field positions are decoded and not always exact, so sectors are what players act on.
 */
export default function SpiceSectorsPanel({ markers }: { markers: readonly unknown[] }) {
  const tr = usePhrase();
  const fmt = useFormat();
  const live = React.useMemo(() => spiceBySector(activeSpiceFields(markers)), [markers]);
  const [cycles, setCycles] = React.useState<SpiceCycleSummary[] | null>(null);
  const [selected, setSelected] = React.useState<string>(LIVE);
  const [cycle, setCycle] = React.useState<SpiceCycleView | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const abort = new AbortController();
    void readHistory(null, abort.signal)
      .then((body) => setCycles(body.cycles))
      // Without the history the panel is the live list it always was; the picker just does not appear.
      .catch(() => {
        if (!abort.signal.aborted) setCycles(null);
      });
    return () => abort.abort();
  }, []);

  const [pace, setPace] = React.useState<SpiceCycleView['pace']>(null);
  const currentId = cycles?.find((entry) => entry.current)?.id;
  React.useEffect(() => {
    if (currentId === undefined) return;
    const abort = new AbortController();
    void readHistory(currentId, abort.signal)
      .then((body) => setPace(body.cycle?.pace ?? null))
      // No estimate is better than a broken one.
      .catch(() => undefined);
    return () => abort.abort();
  }, [currentId]);

  React.useEffect(() => {
    setCycle(null);
    setError(null);
    if (selected === LIVE) return;
    const abort = new AbortController();
    void readHistory(Number(selected), abort.signal)
      .then((body) => {
        if (abort.signal.aborted) return;
        if (body.cycle) setCycle(body.cycle);
        else setError(tr('That wipe is no longer kept.'));
      })
      .catch(() => {
        if (!abort.signal.aborted) setError(tr('Spice history could not be read right now.'));
      });
    return () => abort.abort();
  }, [selected, tr]);

  const showingHistory = selected !== LIVE;
  return (
    <section className={`${styles.sidebarCard} ${styles.spiceCard}`} aria-labelledby="map-spice-title">
      <h3 id="map-spice-title" className={styles.layersTitle}>
        <Phrase>{'Spice by sector'}</Phrase>
      </h3>
      {cycles && cycles.length > 0 && (
        <label className={styles.spiceWipeField}>
          <span>
            <Phrase>{'Wipe'}</Phrase>
          </span>
          <select value={selected} onChange={(event) => setSelected(event.target.value)}>
            <option value={LIVE}>{tr('Now (live)')}</option>
            {cycles.map((entry) => (
              <option key={entry.id} value={String(entry.id)}>
                {entry.current ? tr('This cycle so far') : `${tr('Cycle ending')} ${fmt.dateTime(entry.endsAt)}`}
              </option>
            ))}
          </select>
        </label>
      )}
      {!showingHistory && pace && (
        <p className={styles.sidebarHint} data-spice-pace>
          <strong>
            <Phrase>{'Estimate'}</Phrase>:
          </strong>{' '}
          {tr('minutes between new fields this cycle')}: {fmt.integer(pace.typicalMinutes)} · {tr('Last new field')}{' '}
          {fmt.dateTime(new Date(pace.lastNewAt).toISOString())}.{' '}
          <Phrase>{'Based on past spawns; the game publishes no next spawn time.'}</Phrase>
        </p>
      )}
      {!showingHistory ? (
        live.length ? (
          <>
            <p className={styles.sidebarHint}>
              <Phrase>{'Active fields now, richest sector first.'}</Phrase>
            </p>
            <SectorList sectors={live} />
          </>
        ) : (
          <p className={styles.sidebarHint}>
            <Phrase>{'No active spice fields reported.'}</Phrase>
          </p>
        )
      ) : error ? (
        <p className={styles.sidebarHint} role="status">
          {error}
        </p>
      ) : !cycle ? (
        <p className={styles.sidebarHint} role="status">
          <Phrase>{'Loading spice history…'}</Phrase>
        </p>
      ) : (
        <div role="status" data-spice-cycle={cycle.id}>
          <p className={styles.sidebarHint}>
            <Phrase>{'Every field that bloomed in this cycle, richest sector first.'}</Phrase>
          </p>
          <p className={styles.sidebarHint}>
            {tr('Fields')}: {fmt.integer(cycle.fields)} · {tr('Large')}: {fmt.integer(cycle.large)}
            {cycle.lastRecordedAt && (
              <>
                {' · '}
                {tr('Last recorded')} {fmt.dateTime(cycle.lastRecordedAt)}
              </>
            )}
          </p>
          {cycle.sectors.length ? (
            <SectorList sectors={cycle.sectors} />
          ) : (
            <p className={styles.sidebarHint}>
              <Phrase>{'No spice fields were recorded in this cycle.'}</Phrase>
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function SectorList({ sectors }: { sectors: readonly SpiceSector[] }) {
  return (
    <>
      <ul className={styles.spiceSectors}>
        {sectors.slice(0, SHOWN).map((entry) => (
          <li key={entry.sector} data-spice-sector={entry.sector} data-rich={entry.large > 0 ? 'true' : undefined}>
            <strong>{entry.sector}</strong>
            <span className={styles.spiceSizes}>
              {entry.large > 0 && (
                <span data-size="large">
                  {entry.large} <Phrase>{'Large'}</Phrase>
                </span>
              )}
              {entry.medium > 0 && (
                <span data-size="medium">
                  {entry.medium} <Phrase>{'Medium'}</Phrase>
                </span>
              )}
              {entry.small > 0 && (
                <span data-size="small">
                  {entry.small} <Phrase>{'Small'}</Phrase>
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {sectors.length > SHOWN && <p className={styles.sidebarHint}>+{sectors.length - SHOWN}</p>}
    </>
  );
}

async function readHistory(cycle: number | null, signal: AbortSignal): Promise<SpiceHistoryResponse> {
  const query = cycle === null ? '' : `?cycle=${encodeURIComponent(String(cycle))}`;
  const response = await fetch(`/api/v2/map/spice-history${query}`, { cache: 'no-store', signal });
  const body = (await response.json().catch(() => null)) as SpiceHistoryResponse | null;
  if (!response.ok || !body?.ok || !Array.isArray(body.cycles)) throw new Error('unreadable');
  return body;
}
