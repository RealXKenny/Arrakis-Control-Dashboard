'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import { RESULT_PHOTOS, RESULT_PLACES, type PrizePayout, type StaffResultsView } from '../../events/results';
import { resultsPagePath } from '../../events/results-path';
import { adminFetch, adminInputClass, type AdminResult } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';

type StepUp = 'verify-code' | 'enrol' | 'sign-in-again';
type Row = { place: string; name: string; owner: string; prizeSolaris: string; prizeItems: string; locked: boolean };

const rowsOf = (view: StaffResultsView): Row[] =>
  view.placements.map((row) => ({
    place: String(row.place),
    name: row.name,
    owner: row.owner ?? '',
    prizeSolaris: row.prizeSolaris,
    prizeItems: row.prizeItems,
    // A paid, pending or mismatched prize keeps its winner account and amount; the server refuses changes anyway.
    locked: row.payment === 'paid' || row.payment === 'pending' || row.payment === 'mismatch',
  }));

/**
 * The results editor for one event (#204): placements (shown name, the Discord account a Solaris prize goes to, the
 * Solaris and any other prize), a note, the published switch, photos, and the prize payout into the winners' player
 * banks. Members see the page at `/events/<id>/results` once it is published and the event is over.
 */
export function AdminEventResults({ eventId }: { eventId: string }) {
  const fmt = useFormat();
  const tr = usePhrase();
  const [view, setView] = useState<StaffResultsView | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [note, setNote] = useState('');
  const [published, setPublished] = useState(false);
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<StepUp | null>(null);
  const retry = useRef<(() => void) | null>(null);
  const file = useRef<HTMLInputElement | null>(null);
  const url = `/api/v2/admin/events/${encodeURIComponent(eventId)}/results`;

  const show = useCallback((next: StaffResultsView) => {
    setView(next);
    setRows(rowsOf(next));
    setNote(next.note);
    setPublished(next.published);
  }, []);

  const load = useCallback(async () => {
    const result = await adminFetch<{ results: StaffResultsView }>(url);
    if (result.ok === false) return setError(result.error);
    setError('');
    show(result.data.results);
  }, [url, show]);

  useEffect(() => {
    void load();
  }, [load]);

  function failed(result: Extract<AdminResult<unknown>, { ok: false }>, again: () => void) {
    if (result.stepUp) {
      retry.current = again;
      setStepUp(result.stepUp);
    } else setError(result.error);
  }

  function update(index: number, patch: Partial<Row>) {
    setRows((value) => value.map((row, at) => (at === index ? { ...row, ...patch } : row)));
  }

  function addRow() {
    const used = new Set(rows.map((row) => Number(row.place)));
    let place = 1;
    while (used.has(place)) place += 1;
    setRows((value) => [
      ...value,
      { place: String(place), name: '', owner: '', prizeSolaris: '0', prizeItems: '', locked: false },
    ]);
  }

  async function save() {
    if (!view) return;
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<{ results: StaffResultsView }>(url, {
      action: 'save',
      revision: view.revision,
      results: {
        placements: rows.map((row) => ({
          place: Number(row.place),
          name: row.name,
          owner: row.owner.trim() || null,
          prizeSolaris: row.prizeSolaris.trim() || '0',
          prizeItems: row.prizeItems,
        })),
        note,
        published,
      },
    });
    setBusy(false);
    if (result.ok === false) return failed(result, () => void save());
    setStepUp(null);
    show(result.data.results);
    setMessage(tr('Results saved.'));
  }

  async function pay() {
    if (!view) return;
    const unpaid = view.placements.filter((row) => row.payment === 'unpaid' || row.payment === 'pending');
    if (!window.confirm(`${tr('Pay each unpaid Solaris prize into the winner’s player bank?')} (${unpaid.length})`))
      return;
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<{ results: StaffResultsView; payout: PrizePayout }>(url, { action: 'pay' }, 60_000);
    setBusy(false);
    if (result.ok === false) return failed(result, () => void pay());
    setStepUp(null);
    show(result.data.results);
    const { payout } = result.data;
    const notes = [`${tr('Paid')}: ${payout.paid} (${fmt.integer(payout.total)} Solaris).`];
    if (payout.refused.length)
      notes.push(`${payout.refused.length} ${tr('bank(s) were too full to hold the prize; pay again later.')}`);
    if (payout.failed.length)
      notes.push(`${payout.failed.length} ${tr('could not be confirmed; paying again is safe and never pays twice.')}`);
    setMessage(notes.join(' '));
  }

  async function addPhoto() {
    const picked = file.current?.files?.[0];
    if (!view?.revision || !picked) return;
    const form = new FormData();
    form.set('image', picked);
    form.set('caption', caption);
    form.set('revision', view.revision);
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<{ results: StaffResultsView }>(`${url}/photos`, form, 60_000);
    setBusy(false);
    if (result.ok === false) return failed(result, () => void addPhoto());
    setStepUp(null);
    show(result.data.results);
    setCaption('');
    if (file.current) file.current.value = '';
    setMessage(tr('Photo added.'));
  }

  async function removePhoto(photoId: string) {
    if (!view?.revision) return;
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<{ results: StaffResultsView }>(url, {
      action: 'photo-remove',
      revision: view.revision,
      photoId,
    });
    setBusy(false);
    if (result.ok === false) return failed(result, () => void removePhoto(photoId));
    setStepUp(null);
    show(result.data.results);
    setMessage(tr('Photo removed.'));
  }

  if (!view)
    return error ? (
      <p role="alert" className="text-sm text-status-danger">
        {error}
      </p>
    ) : null;

  const owed = view.placements.filter((row) => row.payment === 'unpaid' || row.payment === 'pending').length;
  const dirty =
    note !== view.note || published !== view.published || JSON.stringify(rows) !== JSON.stringify(rowsOf(view));
  return (
    <section className="grid gap-3 border-t border-sand-200/10 pt-3" aria-label={tr('Results')}>
      <h3 className="font-semibold text-sand-50">
        <Phrase>{'Results'}</Phrase>
      </h3>
      <p className="text-xs text-sand-300">
        <Phrase>
          {
            'List the placements, then publish. Members see the results page once the event is over (Completed or past its end); the Discord event post and the calendar link to it. A Solaris prize needs the Discord account ID of the winner whose player bank receives it.'
          }
        </Phrase>
      </p>
      {rows.length > 0 && (
        <ul className="grid gap-3">
          {rows.map((row, index) => {
            const staff = view.placements.find((item) => String(item.place) === row.place);
            return (
              <li key={index} className="grid gap-2 rounded-lg border border-sand-200/10 p-3 sm:grid-cols-6">
                <label className="grid gap-1 text-xs text-sand-300">
                  <Phrase>{'Place'}</Phrase>
                  <input
                    className={adminInputClass}
                    inputMode="numeric"
                    value={row.place}
                    disabled={row.locked}
                    onChange={(event) => update(index, { place: event.target.value })}
                  />
                </label>
                <label className="grid gap-1 text-xs text-sand-300 sm:col-span-2">
                  <Phrase>{'Winner shown to members'}</Phrase>
                  <input
                    className={adminInputClass}
                    maxLength={80}
                    value={row.name}
                    onChange={(event) => update(index, { name: event.target.value })}
                  />
                </label>
                <label className="grid gap-1 text-xs text-sand-300 sm:col-span-2">
                  <Phrase>{'Discord account ID for the Solaris prize'}</Phrase>
                  <input
                    className={adminInputClass}
                    inputMode="numeric"
                    value={row.owner}
                    disabled={row.locked}
                    onChange={(event) => update(index, { owner: event.target.value })}
                  />
                </label>
                <label className="grid gap-1 text-xs text-sand-300">
                  <Phrase>{'Solaris prize'}</Phrase>
                  <input
                    className={adminInputClass}
                    inputMode="numeric"
                    value={row.prizeSolaris}
                    disabled={row.locked}
                    onChange={(event) => update(index, { prizeSolaris: event.target.value })}
                  />
                </label>
                <label className="grid gap-1 text-xs text-sand-300 sm:col-span-4">
                  <Phrase>{'Other prizes'}</Phrase>
                  <input
                    className={adminInputClass}
                    maxLength={200}
                    value={row.prizeItems}
                    onChange={(event) => update(index, { prizeItems: event.target.value })}
                  />
                </label>
                <p className="flex flex-wrap items-center gap-2 text-xs text-sand-400 sm:col-span-2">
                  {staff?.ownerName && <span>{staff.ownerName}</span>}
                  {staff?.payment === 'paid' && staff.paid && (
                    <span className="text-status-ok">
                      {tr('Paid')} {fmt.integer(staff.paid.amount)} Solaris
                    </span>
                  )}
                  {staff?.payment === 'pending' && (
                    <span className="text-status-warn">
                      <Phrase>{'Payment not confirmed yet; pay again to finish it.'}</Phrase>
                    </span>
                  )}
                  {staff?.payment === 'mismatch' && (
                    <span className="text-status-danger">
                      <Phrase>{'Marked paid, but the winner’s bank has no record of it.'}</Phrase>
                    </span>
                  )}
                  {!row.locked && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setRows((value) => value.filter((_, at) => at !== index))}
                    >
                      <Phrase>{'Remove place'}</Phrase>
                    </Button>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      )}
      <div>
        <Button type="button" disabled={busy || rows.length >= RESULT_PLACES} onClick={addRow}>
          <Phrase>{'Add a place'}</Phrase>
        </Button>
      </div>
      <label className="grid gap-1 text-xs text-sand-300">
        <Phrase>{'Note for members'}</Phrase>
        <textarea
          className={adminInputClass}
          maxLength={1000}
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-sand-200">
        <input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} />
        <Phrase>{'Published'}</Phrase>
      </label>
      {stepUp && (
        <StepUpPrompt
          reason={stepUp}
          onVerified={() => {
            setStepUp(null);
            retry.current?.();
          }}
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" disabled={busy || !dirty} onClick={() => void save()}>
          <Phrase>{'Save results'}</Phrase>
        </Button>
        <Button
          type="button"
          variant="primary"
          disabled={busy || dirty || owed === 0 || !view.payable}
          onClick={() => void pay()}
        >
          {busy ? <Phrase>{'Paying…'}</Phrase> : <Phrase>{'Pay prizes'}</Phrase>}
        </Button>
        {view.published && view.open && (
          <a className="text-sm text-spice-300 underline" href={resultsPagePath(eventId)}>
            <Phrase>{'Open the results page'}</Phrase>
          </a>
        )}
      </div>
      {!view.bankEnabled && (
        <p className="text-xs text-status-warn">
          <Phrase>{'The player bank is turned off, so prizes cannot be paid yet.'}</Phrase>
        </p>
      )}
      {view.bankEnabled && !view.open && (
        <p className="text-xs text-sand-300">
          <Phrase>{'Prizes can be paid once the event has ended or is marked Completed.'}</Phrase>
        </p>
      )}
      {dirty && (
        <p className="text-xs text-sand-300">
          <Phrase>{'Save the results before paying or adding photos.'}</Phrase>
        </p>
      )}
      <div className="grid gap-2 border-t border-sand-200/10 pt-3">
        <h4 className="text-sm font-semibold text-sand-50">
          <Phrase>{'Photos'}</Phrase>
        </h4>
        {view.photos.length > 0 && (
          <ul className="grid gap-2 sm:grid-cols-3">
            {view.photos.map((photo) => (
              <li key={photo.id} className="grid gap-1">
                {/* eslint-disable-next-line @next/next/no-img-element -- authenticated same-origin WebP */}
                <img
                  src={photo.url}
                  alt={photo.caption || tr('Event photo')}
                  className="aspect-video w-full rounded object-cover"
                />
                <span className="text-xs text-sand-300">{photo.caption}</span>
                <Button type="button" variant="ghost" disabled={busy} onClick={() => void removePhoto(photo.id)}>
                  <Phrase>{'Remove photo'}</Phrase>
                </Button>
              </li>
            ))}
          </ul>
        )}
        {view.revision && view.photos.length < RESULT_PHOTOS ? (
          <div className="flex flex-wrap items-end gap-2">
            <label className="grid gap-1 text-xs text-sand-300">
              <Phrase>{'Photo (PNG, JPEG or WebP, up to 700 KiB)'}</Phrase>
              <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="text-sm" />
            </label>
            <label className="grid gap-1 text-xs text-sand-300">
              <Phrase>{'Caption'}</Phrase>
              <input
                className={adminInputClass}
                maxLength={120}
                value={caption}
                onChange={(event) => setCaption(event.target.value)}
              />
            </label>
            <Button type="button" disabled={busy || dirty} onClick={() => void addPhoto()}>
              <Phrase>{'Add photo'}</Phrase>
            </Button>
          </div>
        ) : (
          !view.revision && (
            <p className="text-xs text-sand-300">
              <Phrase>{'Save the results before adding photos.'}</Phrase>
            </p>
          )
        )}
      </div>
      {message && (
        <p role="status" className="text-sm text-ibad-300">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
    </section>
  );
}
