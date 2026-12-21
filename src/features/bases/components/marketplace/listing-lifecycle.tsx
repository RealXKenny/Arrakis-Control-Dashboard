'use client';
import { Phrase } from '../../../../lib/i18n/context';
import { useState } from 'react';
import { Button } from '../../../../components/ui/button';
import { useFormat, type Formatters } from '../../../../lib/i18n/use-format';

type Moderation = { status: 'hidden' | 'removed'; reason: string; at: string } | null;

async function post(url: string, body: unknown): Promise<{ ok: boolean; data: Record<string, unknown> | null }> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    return { ok: response.ok, data: (await response.json().catch(() => null)) as Record<string, unknown> | null };
  } catch {
    return { ok: false, data: null };
  }
}

const day = (fmt: Formatters, value: number) => fmt.date(value);

/** #22: why a listing is hidden (owner), expiry and renewal (owner), and "Report listing" (everyone else). */
export function ListingLifecycle({
  id,
  isOwner,
  moderation,
  expiresAt,
  expired,
}: {
  id: string;
  isOwner: boolean;
  moderation: Moderation;
  expiresAt: number | null;
  expired: boolean;
}) {
  const fmt = useFormat();
  const [until, setUntil] = useState(expiresAt);
  const [isExpired, setExpired] = useState(expired);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => Date.now());
  const soon = until !== null && until - now < 7 * 86_400_000;

  return (
    <div className="grid gap-3 text-sm">
      {moderation && (
        <p role="status" className="border-l-4 border-status-warn bg-status-warn/10 p-3 text-sand-100">
          {isOwner ? <Phrase>{'Your listing was'}</Phrase> : <Phrase>{'This listing is'}</Phrase>}{' '}
          {moderation.status === 'hidden' ? <Phrase>{'hidden'}</Phrase> : <Phrase>{'removed'}</Phrase>}{' '}
          <Phrase>{'by a moderator on'}</Phrase> {day(fmt, Date.parse(moderation.at))}: {moderation.reason}
          {isOwner && ' Other members cannot see it. You can still delete it.'}
        </p>
      )}
      {isOwner && until !== null && (
        <div className="flex flex-wrap items-center gap-3">
          <p className={isExpired || soon ? 'text-status-warn' : 'text-sand-300'}>
            {isExpired
              ? `Expired on ${day(fmt, until)}. Other members no longer see it until you renew it.`
              : `Listed until ${day(fmt, until)}.`}
          </p>
          <Button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError('');
              const result = await post(`/api/v2/bases/marketplace/${id}/renew`, {});
              setBusy(false);
              if (!result.ok || typeof result.data?.expiresAt !== 'number') {
                setError(
                  typeof result.data?.error === 'string' ? result.data.error : 'The listing could not be renewed.',
                );
                return;
              }
              setUntil(result.data.expiresAt);
              setExpired(false);
              setMessage(`Renewed until ${day(fmt, result.data.expiresAt)}.`);
            }}
          >
            <Phrase>{'Renew listing'}</Phrase>
          </Button>
        </div>
      )}
      {!isOwner && !reporting && !message && (
        <Button type="button" variant="ghost" className="justify-self-start" onClick={() => setReporting(true)}>
          <Phrase>{'Report listing'}</Phrase>
        </Button>
      )}
      {!isOwner && reporting && (
        <form
          className="grid gap-2"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setError('');
            const result = await post(`/api/v2/bases/marketplace/${id}/report`, { reason });
            setBusy(false);
            if (!result.ok) {
              setError(typeof result.data?.error === 'string' ? result.data.error : 'The report could not be sent.');
              return;
            }
            setReporting(false);
            setMessage('Thanks. Moderators will review this listing. You can follow your report under My reports.');
          }}
        >
          <label className="grid gap-1 text-sand-200">
            <Phrase>{'What is wrong with this listing?'}</Phrase>
            <textarea
              className="min-h-20 rounded-md border border-sand-200/20 bg-obsidian-900 p-2 text-sand-50"
              value={reason}
              minLength={10}
              maxLength={1000}
              required
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <div className="flex gap-2">
            <Button type="submit" variant="primary" disabled={busy}>
              <Phrase>{'Send report'}</Phrase>
            </Button>
            <Button type="button" variant="ghost" onClick={() => setReporting(false)}>
              <Phrase>{'Cancel'}</Phrase>
            </Button>
          </div>
        </form>
      )}
      {message && (
        <p role="status" className="text-ibad-300">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-status-danger">
          {error}
        </p>
      )}
    </div>
  );
}
