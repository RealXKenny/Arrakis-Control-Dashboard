'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { eventRegistrationSummarySchema, type EventRegistrationSummary } from '../registrations';

export function EventRegistration({
  eventId,
  scheduled,
  initial,
}: {
  eventId: string;
  scheduled: boolean;
  initial: EventRegistrationSummary | null;
}) {
  const tr = usePhrase();
  const [summary, setSummary] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(initial ? '' : 'Registration status is unavailable.');
  async function mutate(action: 'register' | 'cancel') {
    if (!summary || busy) return;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`/api/v2/events/${encodeURIComponent(eventId)}/registration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, revision: summary.revision }),
      });
      const raw: unknown = await response.json();
      if (!response.ok) {
        const error = (raw as { error?: unknown })?.error;
        throw new Error(typeof error === 'string' ? error : 'Registration could not be changed.');
      }
      const parsed = eventRegistrationSummarySchema.safeParse((raw as { registration?: unknown })?.registration);
      if (!parsed.success) throw new Error('Registration returned an invalid response. Refresh before trying again.');
      setSummary(parsed.data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Registration could not be changed.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-label={tr('Event registration')} className="mt-5 border-t border-sand-200/10 pt-4 text-sm">
      {summary ? (
        <>
          <p>
            {summary.registered}/{summary.capacity} <Phrase>{'registered ·'}</Phrase> {summary.waiting}/
            {summary.waitlistCapacity} <Phrase>{'waiting'}</Phrase>
          </p>
          <p className="mt-2 text-sand-400">
            {summary.ownStatus === 'registered' && <Phrase>{'You are registered.'}</Phrase>}
            {summary.ownStatus === 'waiting' &&
              `You are on the waiting list at position ${summary.ownWaitlistPosition}.`}
            {!summary.ownStatus && summary.state === 'closed' && <Phrase>{'Registration is closed.'}</Phrase>}
            {!summary.ownStatus && summary.state === 'waiting-list' && (
              <Phrase>{'Attendee capacity is full; a waiting list is open.'}</Phrase>
            )}
            {!summary.ownStatus && summary.state === 'open' && <Phrase>{'Registration is open.'}</Phrase>}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {summary.canRegister && (
              <Button
                type="button"
                className="btn btn-primary min-h-11"
                disabled={busy}
                onClick={() => void mutate('register')}
              >
                {summary.state === 'waiting-list' ? (
                  <Phrase>{'Join waiting list'}</Phrase>
                ) : (
                  <Phrase>{'Register for event'}</Phrase>
                )}
              </Button>
            )}
            {summary.canCancel && (
              <Button
                type="button"
                className="btn btn-secondary min-h-11"
                disabled={busy}
                onClick={() => void mutate('cancel')}
              >
                {summary.ownStatus === 'waiting' ? (
                  <Phrase>{'Leave waiting list'}</Phrase>
                ) : (
                  <Phrase>{'Cancel registration'}</Phrase>
                )}
              </Button>
            )}
          </div>
        </>
      ) : (
        <p>
          {scheduled ? (
            <Phrase>{'Registration status could not be verified.'}</Phrase>
          ) : (
            <Phrase>{'A schedule is required before registration opens.'}</Phrase>
          )}
        </p>
      )}
      {message && (
        <p role="alert" className="mt-2 text-status-danger">
          {message}
        </p>
      )}
      <p className="mt-2 text-xs text-sand-500">
        <Phrase>{'Only aggregate attendance is shown; attendee identities stay private.'}</Phrase>
      </p>
    </section>
  );
}
