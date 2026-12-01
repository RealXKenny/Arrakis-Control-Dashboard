'use client';
import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { adminFetch, adminInputClass } from './admin-client';

/**
 * Shown when an admin action answers with a step-up refusal. "verify-code" takes an authenticator or recovery code
 * and then calls `onVerified` so the caller can retry; the other reasons point to the right place.
 */
export function StepUpPrompt({
  reason,
  onVerified,
}: {
  reason: 'verify-code' | 'enrol' | 'sign-in-again';
  onVerified: () => void;
}) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (reason === 'enrol')
    return (
      <p role="alert" className="text-sm text-status-warn">
        This action needs two-step verification.{' '}
        <a className="underline" href="/admin#two-step">
          Set it up
        </a>{' '}
        first.
      </p>
    );
  if (reason === 'sign-in-again')
    return (
      <p role="alert" className="text-sm text-status-warn">
        Confirm it is you: sign out and sign in again (a sign-in counts for 15 minutes), or{' '}
        <a className="underline" href="/admin#two-step">
          set up two-step verification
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

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2" aria-label="Confirm with a code">
      <label className="grid gap-1 text-sm text-sand-200">
        Authenticator or recovery code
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
        {busy ? 'Checking…' : 'Confirm'}
      </Button>
      {error && (
        <p role="alert" className="w-full text-sm text-status-danger">
          {error}
        </p>
      )}
    </form>
  );
}
