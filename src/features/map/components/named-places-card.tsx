'use client';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import type { LiveMapName } from '../maps';
import {
  PLACE_KINDS,
  PLACE_KIND_LABELS,
  PLACE_LIMITS,
  type NamedPlace,
  type PlaceKind,
  type PlaceVisibility,
} from '../named-places';
import type { NamedPlacesState } from '../hooks/use-named-places';
import styles from '../styles/map.module.css';

type Point = { x: number; y: number };
type Form = { name: string; kind: PlaceKind; visibility: PlaceVisibility; note: string };
const EMPTY: Form = { name: '', kind: 'meeting', visibility: 'everyone', note: '' };
const inputClass =
  'min-h-11 rounded-lg border border-sand-200/15 bg-obsidian-950/60 px-2 text-sm text-sand-100 focus-visible:outline-2 focus-visible:outline-spice-300';

/**
 * Named places (#202) in the map sidebar. Everyone sees the map's places as a list with **Show** (the places are also
 * markers under the Layers switch "Named places"). Staff (moderator and up) also get **Add a place**, which puts a
 * draft in the middle of the view that a click on the map moves, and Edit/Remove on each place. Edit can move the
 * place too: the draft starts where the place is. Every save is audited on the server.
 */
export function NamedPlacesCard({
  map,
  state,
  draft,
  onStartDraft,
  onCancelDraft,
  onShow,
  ready,
}: {
  map: LiveMapName;
  state: NamedPlacesState;
  /** The position being chosen, in world units, or null when not adding or editing. */
  draft: Point | null;
  /** Start choosing a position: at the middle of the view, or at `at` when editing a place. */
  onStartDraft: (at?: Point) => void;
  onCancelDraft: () => void;
  onShow: (place: NamedPlace) => void;
  ready: boolean;
}) {
  const tr = usePhrase();
  const [editing, setEditing] = useState<NamedPlace | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // A different map closes any open form.
  useEffect(() => {
    setEditing(null);
    setForm(EMPTY);
    setError('');
    setMessage('');
  }, [map]);

  const start = (place: NamedPlace | null) => {
    setEditing(place);
    setForm(
      place ? { name: place.name, kind: place.kind, visibility: place.visibility, note: place.note ?? '' } : EMPTY,
    );
    setError('');
    setMessage('');
    onStartDraft(place ? { x: place.x, y: place.y } : undefined);
  };
  const cancel = () => {
    setEditing(null);
    onCancelDraft();
  };

  async function send(body: Record<string, unknown>, done: string) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/v2/map/places', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const answer = (await response.json().catch(() => null)) as { error?: unknown } | null;
      if (!response.ok)
        throw new Error(typeof answer?.error === 'string' ? answer.error : 'The place could not be saved.');
      setEditing(null);
      onCancelDraft();
      setMessage(done);
      state.reload();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The place could not be saved.');
      // A conflict or a removed place means the list is out of date.
      state.reload();
    } finally {
      setBusy(false);
    }
  }

  const save = () => {
    if (!draft) return;
    const fields = {
      name: form.name.trim(),
      kind: form.kind,
      visibility: form.visibility,
      x: draft.x,
      y: draft.y,
      ...(form.note.trim() ? { note: form.note.trim() } : {}),
    };
    void send(
      editing
        ? { action: 'update', id: editing.id, revision: editing.revision, ...fields }
        : { action: 'create', map, ...fields },
      editing ? 'Place saved.' : 'Place added.',
    );
  };

  // Members see the card only when the map has places. A failed read shows nothing new to them (the map still works);
  // the status line below appears once places were read before.
  if (!state.canEdit && state.places.length === 0) return null;

  return (
    <section className={styles.sidebarCard} aria-label={tr('Named places')}>
      <h2 className={styles.layersTitle}>
        <Phrase>{'Named places'}</Phrase>
      </h2>
      {state.error && (
        <p role="status" className="text-xs text-sand-300">
          {tr(state.error)}
        </p>
      )}
      {state.places.length > 0 && (
        <ul className="grid gap-1.5 text-xs text-sand-300">
          {state.places.map((place) => (
            <li key={place.id} className="grid gap-1 rounded-md border border-sand-200/10 p-2">
              <span className="text-sm text-sand-50">{place.name}</span>
              <span>
                {tr(PLACE_KIND_LABELS[place.kind])}
                {place.visibility === 'staff' ? ` · ${tr('Staff only')}` : ''}
              </span>
              {place.note && <span>{place.note}</span>}
              <span className="flex flex-wrap gap-1.5">
                <Button type="button" variant="secondary" onClick={() => onShow(place)}>
                  <Phrase>{'Show'}</Phrase>
                </Button>
                {state.canEdit && (
                  <>
                    <Button type="button" variant="ghost" disabled={busy || !ready} onClick={() => start(place)}>
                      <Phrase>{'Edit'}</Phrase>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={busy}
                      onClick={() =>
                        void send({ action: 'remove', id: place.id, revision: place.revision }, 'Place removed.')
                      }
                    >
                      <Phrase>{'Remove'}</Phrase>
                    </Button>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      {state.canEdit && draft && (
        <form
          className="mt-2 grid gap-1.5"
          aria-label={tr(editing ? 'Edit place' : 'New place')}
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <p className="text-xs text-sand-400">
            <Phrase>{'Click the map to move the place, then name it.'}</Phrase>
          </p>
          <label className="grid gap-1 text-xs">
            <span>
              <Phrase>{'Place name'}</Phrase>
            </span>
            <input
              className={inputClass}
              value={form.name}
              required
              maxLength={PLACE_LIMITS.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </label>
          <label className="grid gap-1 text-xs">
            <span>
              <Phrase>{'Kind of place'}</Phrase>
            </span>
            <select
              className={inputClass}
              value={form.kind}
              onChange={(event) => setForm({ ...form, kind: event.target.value as PlaceKind })}
            >
              {PLACE_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {tr(PLACE_KIND_LABELS[kind])}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-xs">
            <span>
              <Phrase>{'Shown to'}</Phrase>
            </span>
            <select
              className={inputClass}
              value={form.visibility}
              onChange={(event) => setForm({ ...form, visibility: event.target.value as PlaceVisibility })}
            >
              <option value="everyone">{tr('Everyone')}</option>
              <option value="staff">{tr('Staff only')}</option>
            </select>
          </label>
          <label className="grid gap-1 text-xs">
            <span>
              <Phrase>{'Note (optional)'}</Phrase>
            </span>
            <input
              className={inputClass}
              value={form.note}
              maxLength={PLACE_LIMITS.note}
              onChange={(event) => setForm({ ...form, note: event.target.value })}
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            <Button type="submit" disabled={busy || !form.name.trim()}>
              <Phrase>{editing ? 'Save place' : 'Add place'}</Phrase>
            </Button>
            <Button type="button" variant="ghost" onClick={cancel}>
              <Phrase>{'Cancel'}</Phrase>
            </Button>
          </div>
        </form>
      )}
      {state.canEdit && !draft && (
        <div className="mt-2 grid gap-1">
          <Button type="button" variant="secondary" disabled={!ready || busy} onClick={() => start(null)}>
            <Phrase>{'Add a place'}</Phrase>
          </Button>
          <p className="text-xs text-sand-400">
            <Phrase>{'Staff only. Every change is written to the audit log.'}</Phrase>
          </p>
        </div>
      )}
      {message && (
        <p role="status" className="text-xs text-ibad-300">
          <Phrase>{message}</Phrase>
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs text-status-danger">
          {tr(error)}
        </p>
      )}
    </section>
  );
}
