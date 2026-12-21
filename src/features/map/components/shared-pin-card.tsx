'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import type { LiveMapName } from '../maps';
import { parseSharedPin, SHARED_PIN_LIMITS, sharedPinUrl, type SharedPin } from '../shared-pins';
import styles from '../styles/map.module.css';

type Point = { x: number; y: number };

/** Read the JSON error message of a failed call, falling back to a fixed sentence. */
async function failure(response: Response, fallback: string): Promise<string> {
  const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
  return typeof body?.error === 'string' && body.error ? body.error : fallback;
}

/**
 * Shareable pins (#102). Two jobs in one sidebar card:
 *
 * - Opening a shared link (`?share=<id>`): loads the pin, hands it to the map (`onShowPin`) to place it and apply the
 *   saved zoom, and shows its note, author and expiry, with Copy link and, for the author, Remove.
 * - Dropping a pin: **Drop a pin** puts a draft pin in the middle of the view (so it works from the keyboard too);
 *   clicking the map moves it. The member adds a note and **Create link** saves it and shows the link to copy.
 *
 * The map owns the geometry; this card only talks to `/api/v2/map/pins`.
 */
export function SharedPinCard({
  map,
  shareId,
  draft,
  onStartDrop,
  onCancelDrop,
  zoomFactor,
  onShowPin,
  ready,
}: {
  map: LiveMapName;
  /** False until the map has loaded; a pin cannot be placed before then. */
  ready: boolean;
  shareId: string | null;
  /** The pin being placed, in world units, or null when not dropping. */
  draft: Point | null;
  onStartDrop: () => void;
  onCancelDrop: () => void;
  /** The current zoom as a multiple of the fitted map. */
  zoomFactor: () => number;
  /** Place (or clear) the shared pin on the map and move the view to it. */
  onShowPin: (pin: SharedPin | null) => void;
}) {
  const tr = usePhrase();
  const fmt = useFormat();
  const [pin, setPin] = useState<SharedPin | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Load the pin from the link once. A pin for another map is not placed here: the link names its own map page.
  useEffect(() => {
    if (!shareId) return;
    let cancelled = false;
    void fetch(`/api/v2/map/pins?id=${encodeURIComponent(shareId)}`, { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error(await failure(response, tr('This pin could not be opened.')));
        const loaded = parseSharedPin(((await response.json()) as { pin?: unknown }).pin);
        if (!loaded) throw new Error(tr('This pin could not be opened.'));
        if (cancelled) return;
        if (loaded.map !== map) throw new Error(tr('This pin is on another map.'));
        setPin(loaded);
        onShowPin(loaded);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : tr('This pin could not be opened.'));
      });
    return () => {
      cancelled = true;
    };
    // onShowPin is stable for the life of the map; re-running would reload the same pin.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shareId, map, tr]);

  const link = pin ? sharedPinUrl(window.location.origin, pin) : '';

  const create = useCallback(async () => {
    if (!draft) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/v2/map/pins', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ map, x: draft.x, y: draft.y, zoom: zoomFactor(), note }),
      });
      if (!response.ok) throw new Error(await failure(response, tr('The pin could not be shared.')));
      const created = parseSharedPin(((await response.json()) as { pin?: unknown }).pin);
      if (!created) throw new Error(tr('The pin could not be shared.'));
      setPin(created);
      setNote('');
      setCopied(false);
      onShowPin(created);
      onCancelDrop();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : tr('The pin could not be shared.'));
    } finally {
      setBusy(false);
    }
  }, [draft, map, note, onCancelDrop, onShowPin, tr, zoomFactor]);

  const remove = useCallback(async () => {
    if (!pin) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/v2/map/pins?id=${encodeURIComponent(pin.id)}`, { method: 'DELETE' });
      if (!response.ok) throw new Error(await failure(response, tr('The pin could not be removed.')));
      setPin(null);
      onShowPin(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : tr('The pin could not be removed.'));
    } finally {
      setBusy(false);
    }
  }, [onShowPin, pin, tr]);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      // Clipboard access can be refused; the link stays selectable in the field below.
      setError(tr('Copy the link from the box below.'));
    }
  }, [link, tr]);

  return (
    <section className={styles.sidebarCard} aria-label={tr('Shared pin')}>
      <h2 className={styles.layersTitle}>
        <Phrase>{'Shared pin'}</Phrase>
      </h2>
      {error && (
        <p role="alert" className="text-xs text-status-danger">
          {error}
        </p>
      )}
      {pin && (
        <div className="grid gap-1.5 text-xs text-sand-300">
          <p className="text-sm text-sand-50">{pin.note || tr('No note')}</p>
          <p>
            <Phrase>{'Dropped by'}</Phrase> {pin.author} · <Phrase>{'expires'}</Phrase> {fmt.dateTime(pin.expiresAt)}
          </p>
          <label className="grid gap-1">
            <span>
              <Phrase>{'Link to this pin'}</Phrase>
            </span>
            <input
              readOnly
              value={link}
              onFocus={(event) => event.currentTarget.select()}
              className="min-h-11 rounded-lg border border-sand-200/15 bg-obsidian-950/60 px-2 text-sm text-sand-100"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            <Button type="button" variant="secondary" onClick={() => void copy()}>
              {copied ? <Phrase>{'Link copied'}</Phrase> : <Phrase>{'Copy link'}</Phrase>}
            </Button>
            {pin.mine && (
              <Button type="button" variant="ghost" disabled={busy} onClick={() => void remove()}>
                <Phrase>{'Remove pin'}</Phrase>
              </Button>
            )}
          </div>
        </div>
      )}
      {draft ? (
        <form
          className="mt-2 grid gap-1.5"
          onSubmit={(event) => {
            event.preventDefault();
            void create();
          }}
        >
          <p className="text-xs text-sand-400">
            <Phrase>{'Click the map to move the pin, then add a note.'}</Phrase>
          </p>
          <label className="grid gap-1 text-xs">
            <span>
              <Phrase>{'Note'}</Phrase>
            </span>
            <input
              className="min-h-11 rounded-lg border border-sand-200/15 bg-obsidian-950/60 px-2 text-sm text-sand-100"
              value={note}
              maxLength={SHARED_PIN_LIMITS.note}
              placeholder={tr('Spice field, meet here at 20:00')}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            <Button type="submit" disabled={busy}>
              <Phrase>{'Create link'}</Phrase>
            </Button>
            <Button type="button" variant="ghost" onClick={onCancelDrop}>
              <Phrase>{'Cancel'}</Phrase>
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-2 grid gap-1">
          <Button type="button" variant="secondary" disabled={!ready} onClick={onStartDrop}>
            <Phrase>{'Drop a pin'}</Phrase>
          </Button>
          <p className="text-xs text-sand-400">
            <Phrase>{'Pins last seven days. Anyone signed in with the link can see it.'}</Phrase>
          </p>
        </div>
      )}
    </section>
  );
}
