'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { LAYER_SET_LIMITS, legendFromSet, type LayerSet } from '../layer-sets';
import type { LiveMapName } from '../maps';
import styles from '../styles/map.module.css';

type View = { revision: string | null; sets: LayerSet[] };

/**
 * Saved layer sets (#144): up to five named layer combinations per member, stored on the server so they follow the
 * member across devices. Applying a set switches every known layer on except the ones the set turned off; the page's
 * normal per-browser legend memory then keeps that choice.
 */
export function LayerSetsCard({
  map,
  known,
  disabled,
  onApply,
}: {
  map: LiveMapName;
  /** Every layer key the map currently lists (overlays, layers and their subtypes). */
  known: string[];
  disabled: Record<string, boolean>;
  onApply: (next: Record<string, boolean>) => void;
}) {
  const tr = usePhrase();
  const [view, setView] = useState<View | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [applied, setApplied] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/v2/map/layer-sets', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const data = (await response.json()) as View;
        if (!cancelled) setView(data);
      })
      .catch(() => !cancelled && setError(tr('Saved layer sets could not be loaded.')));
    return () => {
      cancelled = true;
    };
  }, [tr]);

  const send = useCallback(
    async (body: Record<string, unknown>) => {
      if (!view) return;
      setBusy(true);
      setError('');
      try {
        const response = await fetch('/api/v2/map/layer-sets', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ revision: view.revision, ...body }),
        });
        const data = (await response.json().catch(() => null)) as (View & { error?: string }) | null;
        if (!response.ok || !data) throw new Error(data?.error ?? tr('The layer set could not be saved.'));
        setView({ revision: data.revision, sets: data.sets });
        return true;
      } catch (failure) {
        setError(
          failure instanceof Error && failure.message ? failure.message : tr('The layer set could not be saved.'),
        );
        return false;
      } finally {
        setBusy(false);
      }
    },
    [tr, view],
  );

  const current = () =>
    Object.fromEntries(known.filter((key) => disabled[key] === true).map((key) => [key, true] as const));
  const sets = view?.sets.filter((set) => set.map === map) ?? [];
  const full = (view?.sets.length ?? 0) >= LAYER_SET_LIMITS.sets;

  return (
    <section className={styles.sidebarCard} aria-label={tr('Saved layer sets')}>
      <h2 className={styles.layersTitle}>
        <Phrase>{'Saved layer sets'}</Phrase>
      </h2>
      {error && (
        <p role="alert" className="text-xs text-status-danger">
          {error}
        </p>
      )}
      {view && !sets.length && (
        <p className="text-xs text-sand-400">
          <Phrase>{'Save the layers you use most and switch back to them in one click.'}</Phrase>
        </p>
      )}
      {sets.length > 0 && (
        <ul className="grid gap-1.5" aria-label={tr('Your layer sets for this map')}>
          {sets.map((set) => (
            <li key={set.id} className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                variant="secondary"
                className="min-w-0 flex-1 truncate"
                aria-pressed={applied === set.id}
                onClick={() => {
                  onApply(legendFromSet(set, known));
                  setApplied(set.id);
                }}
              >
                {set.name}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                aria-label={`${tr('Overwrite with current layers')}: ${set.name}`}
                title={tr('Overwrite with current layers')}
                onClick={() => void send({ action: 'save', id: set.id, name: set.name, map, disabled: current() })}
              >
                <Phrase>{'Update'}</Phrase>
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                aria-label={`${tr('Delete')}: ${set.name}`}
                onClick={() => void send({ action: 'delete', id: set.id })}
              >
                <Phrase>{'Delete'}</Phrase>
              </Button>
            </li>
          ))}
        </ul>
      )}
      {view && (
        <form
          className="mt-2 flex flex-wrap items-end gap-1.5"
          onSubmit={async (event) => {
            event.preventDefault();
            if (await send({ action: 'save', name, map, disabled: current() })) setName('');
          }}
        >
          <label className="grid min-w-0 flex-1 gap-1 text-xs">
            <span>
              <Phrase>{'Name for the current layers'}</Phrase>
            </span>
            <input
              className="min-h-11 rounded-lg border border-sand-200/15 bg-obsidian-950/60 px-2 text-sm text-sand-100"
              value={name}
              maxLength={LAYER_SET_LIMITS.name}
              placeholder={tr('Spice and worms')}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <Button type="submit" disabled={busy || full || !name.trim()}>
            <Phrase>{'Save set'}</Phrase>
          </Button>
          {full && (
            <p className="basis-full text-xs text-sand-400">
              <Phrase>{'You have five saved sets. Update or delete one to save another.'}</Phrase>
            </p>
          )}
        </form>
      )}
    </section>
  );
}
