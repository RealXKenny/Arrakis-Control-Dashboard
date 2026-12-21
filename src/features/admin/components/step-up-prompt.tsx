'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { adminFetch, adminInputClass } from './admin-client';
import { confirmWithPasskey, passkeysSupported } from './passkey-client';

/**
 * Shown when an admin action answers with a step-up refusal. "verify-code" takes an authenticator or recovery code
 * and then calls `onVerified` so the caller can retry; the other reasons point to the right place. Staff with a passkey
 * (#138) also get a "Use a passkey" button; the code field stays as the fallback.
 */
export function StepUpPrompt({
  reason,
  onVerified,
}: {
  reason: 'verify-code' | 'enrol' | 'sign-in-again';
  onVerified: () => void;
}) {
  const tr = usePhrase();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hasPasskey, setHasPasskey] = useState(false);

  // Only offer the passkey button when this browser can use one and the member has added one.
  useEffect(() => {
    if (reason !== 'verify-code' || !passkeysSupported()) return;
    let live = true;
    void adminFetch<{ passkeys?: unknown[] }>('/api/v2/admin/security').then((result) => {
      if (live && result.ok && Array.isArray(result.data.passkeys)) setHasPasskey(result.data.passkeys.length > 0);
    });
    return () => {
      live = false;
    };
  }, [reason]);

  if (reason === 'enrol')
    return (
      <p role="alert" className="text-sm text-status-warn">
        <Phrase>{'This action needs two-step verification.'}</Phrase>{' '}
        <a className="underline" href="/mod#two-step">
          <Phrase>{'Set it up'}</Phrase>
        </a>{' '}
        first.
      </p>
    );
  if (reason === 'sign-in-again')
    return (
      <p role="alert" className="text-sm text-status-warn">
        <Phrase>{'Confirm it is you: sign out and sign in again (a sign-in counts for 15 minutes), or'}</Phrase>{' '}
        <a className="underline" href="/mod#two-step">
          <Phrase>{'set up two-step verification'}</Phrase>
        </a>
        .
      </p>
    );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const result = await adminFetch('/api/v2/admin/security', { action: 'verify', code });
    setBusy(false);
    if (result.ok === false) {
      setError(result.error);
      return;
    }
    setCode('');
    onVerified();
  }

  async function passkey() {
    if (busy) return;
    setBusy(true);
    setError('');
    const failed = await confirmWithPasskey();
    setBusy(false);
    if (failed) {
      setError(failed);
      return;
    }
    onVerified();
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2" aria-label={tr('Confirm with a code')}>
      <label className="grid gap-1 text-sm text-sand-200">
        <Phrase>{'Authenticator or recovery code'}</Phrase>
        <input
          className={`${adminInputClass} w-48`}
          inputMode="text"
          autoComplete="one-time-code"
          value={code}
          maxLength={20}
          onChange={(event) => setCode(event.target.value)}
          required
        />
      </label>
      <Button type="submit" variant="primary" disabled={busy}>
        {busy ? <Phrase>{'Checking…'}</Phrase> : <Phrase>{'Confirm'}</Phrase>}
      </Button>
      {hasPasskey && (
        <Button type="button" disabled={busy} onClick={() => void passkey()}>
          <Phrase>{'Use a passkey'}</Phrase>
        </Button>
      )}
      {error && (
        <p role="alert" className="w-full text-sm text-status-danger">
          {error}
        </p>
      )}
    </form>
  );
}
