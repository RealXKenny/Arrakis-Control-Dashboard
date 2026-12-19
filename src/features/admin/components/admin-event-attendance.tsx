'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import type { AttendanceView, PayoutResult } from '../../events/attendance';
import { adminFetch, type AdminResult } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

type StepUp = 'verify-code' | 'enrol' | 'sign-in-again';
const solaris = (fmt: Formatters, value: string) => fmt.integer(value);

/**
 * Attendance for one event: tick who showed up among the sign-ups (the bot's voice-channel roll call ticks them too),
 * save, then pay. Paid members stay ticked; paying again only pays whoever is still unpaid.
 */
export function AdminEventAttendance({
  eventId,
  bankEnabled,
  onChanged,
}: {
  eventId: string;
  bankEnabled: boolean;
  onChanged: () => void;
}) {
  const fmt = useFormat();
  const tr = usePhrase();
  const [view, setView] = useState<AttendanceView | null>(null);
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<StepUp | null>(null);
  const retry = useRef<(() => void) | null>(null);
  const url = `/api/v2/admin/events/${encodeURIComponent(eventId)}/attendance`;

  const show = useCallback((next: AttendanceView) => {
    setView(next);
    setTicked(new Set(next.rows.filter((row) => row.attended).map((row) => row.userId)));
  }, []);

  const load = useCallback(async () => {
    const result = await adminFetch<{ attendance: AttendanceView }>(url);
    if (result.ok === false) return setError(result.error);
    setError('');
    show(result.data.attendance);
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

  const changes =
    view?.rows
      .filter((row) => row.attended !== ticked.has(row.userId))
      .map((row) => ({ userId: row.userId, attended: ticked.has(row.userId) })) ?? [];

  async function saveMarks() {
    if (!changes.length) return;
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<{ attendance: AttendanceView }>(url, { action: 'mark', changes });
    setBusy(false);
    if (result.ok === false) return failed(result, () => void saveMarks());
    setStepUp(null);
    show(result.data.attendance);
    setMessage(tr('Attendance saved.'));
    onChanged();
  }

  async function pay() {
    if (!view) return;
    const unpaid = view.rows.filter((row) => row.attended && !row.paid).length;
    if (
      !window.confirm(
        `${tr('Pay the attendance reward into the player bank of each attendee who is not paid yet?')} (${unpaid} × ${solaris(fmt, view.amount)} Solaris)`,
      )
    )
      return;
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<{ attendance: AttendanceView; payout: PayoutResult }>(
      url,
      { action: 'pay' },
      60_000,
    );
    setBusy(false);
    if (result.ok === false) return failed(result, () => void pay());
    setStepUp(null);
    show(result.data.attendance);
    const { payout } = result.data;
    const notes = [`${tr('Paid')}: ${payout.paid} × ${solaris(fmt, payout.amount)} Solaris.`];
    if (payout.refused.length)
      notes.push(`${payout.refused.length} ${tr('bank(s) were too full to hold the reward; pay again later.')}`);
    if (payout.failed.length)
      notes.push(`${payout.failed.length} ${tr('could not be confirmed; paying again is safe and never pays twice.')}`);
    setMessage(notes.join(' '));
    onChanged();
  }

  if (!view)
    return error ? (
      <p role="alert" className="text-sm text-status-danger">
        {error}
      </p>
    ) : null;

  const unpaid = view.rows.filter((row) => row.attended && !row.paid).length;
  const amount = BigInt(view.amount);
  return (
    <section className="grid gap-3 border-t border-sand-200/10 pt-3" aria-label={tr('Attendance')}>
      <h3 className="font-semibold text-sand-50">
        <Phrase>{'Attendance'}</Phrase>
      </h3>
      <p className="text-xs text-sand-300">
        <Phrase>
          {
            'Tick who attended and save. Staff can also run /server event-attendance in Discord while everyone is in the event voice channel; it ticks every signed-up member in the channel. Only signed-up members can be marked.'
          }
        </Phrase>
      </p>
      {view.amountLocked && (
        <p className="text-xs text-sand-300">
          <Phrase>{'The reward was locked at the first payout, so every attendee of this event gets the same.'}</Phrase>
        </p>
      )}
      {view.rows.length === 0 ? (
        <p className="text-sm text-sand-300">
          <Phrase>{'Nobody signed up for this event.'}</Phrase>
        </p>
      ) : (
        <ul className="grid gap-1">
          {view.rows.map((row) => (
            <li key={row.userId}>
              <label className="flex flex-wrap items-center gap-2 text-sm text-sand-200">
                <input
                  type="checkbox"
                  checked={ticked.has(row.userId)}
                  disabled={Boolean(row.paid) || (!row.signup && !row.attended)}
                  onChange={(event) =>
                    setTicked((value) => {
                      const next = new Set(value);
                      if (event.target.checked) next.add(row.userId);
                      else next.delete(row.userId);
                      return next;
                    })
                  }
                />
                <span className="font-medium text-sand-50">{row.name ?? row.userId}</span>
                {row.character && <span className="text-xs text-sand-300">({row.character})</span>}
                <span className="text-xs text-sand-400">
                  {row.signup === 'registered' ? (
                    <Phrase>{'Signed up'}</Phrase>
                  ) : row.signup === 'waiting' ? (
                    <Phrase>{'Waiting list'}</Phrase>
                  ) : (
                    <Phrase>{'Cancelled sign-up'}</Phrase>
                  )}
                  {row.source === 'check-in' && (
                    <>
                      {' · '}
                      <Phrase>{'Checked in'}</Phrase>
                    </>
                  )}
                  {row.source === 'voice' && (
                    <>
                      {' · '}
                      <Phrase>{'Seen in voice'}</Phrase>
                    </>
                  )}
                  {row.paid && ` · ${tr('Paid')} ${solaris(fmt, row.paid)} Solaris`}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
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
        <Button type="button" disabled={busy || changes.length === 0} onClick={() => void saveMarks()}>
          <Phrase>{'Save attendance'}</Phrase>
        </Button>
        <Button
          type="button"
          variant="primary"
          disabled={busy || changes.length > 0 || unpaid === 0 || amount <= 0n || !view.payable || !bankEnabled}
          onClick={() => void pay()}
        >
          {busy ? <Phrase>{'Paying…'}</Phrase> : <Phrase>{'Pay attendees'}</Phrase>}
        </Button>
        <span className="text-xs text-sand-300">
          {unpaid} × {solaris(fmt, view.amount)} Solaris
        </span>
      </div>
      {!bankEnabled && (
        <p className="text-xs text-status-warn">
          <Phrase>{'The player bank is turned off, so rewards cannot be paid yet.'}</Phrase>
        </p>
      )}
      {bankEnabled && !view.payable && (
        <p className="text-xs text-sand-300">
          <Phrase>{'Rewards can be paid once the event has started, unless it was cancelled.'}</Phrase>
        </p>
      )}
      {bankEnabled && view.payable && amount <= 0n && (
        <p className="text-xs text-sand-300">
          <Phrase>{'Set a Solaris reward per attendee on the event to pay attendees.'}</Phrase>
        </p>
      )}
      {changes.length > 0 && (
        <p className="text-xs text-sand-300">
          <Phrase>{'Save attendance before paying.'}</Phrase>
        </p>
      )}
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
