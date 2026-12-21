'use client';
import { Phrase } from '../../../lib/i18n/context';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch, adminInputClass } from './admin-client';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

type StepUp =
  | { ok: true; method: 'two-step' | 'recent-sign-in'; until: number }
  | { ok: false; reason: 'verify-code' | 'enrol' | 'sign-in-again' };
type Snapshot = {
  twoStep: { enrolled: boolean; enrolledAt: number | null; recoveryCodesLeft: number };
  stepUp: StepUp;
  recoveryCodes?: string[];
};

const time = (fmt: Formatters, value: number) => fmt.time(value);

/** Two-step verification (#25) and the current step-up window for this session. */
export function AdminSecurity({ requireTwoStep }: { requireTwoStep: boolean }) {
  const fmt = useFormat();
  const [state, setState] = useState<Snapshot | null>(null);
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function call(body?: Record<string, string>) {
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<Snapshot & { secret?: string; uri?: string }>('/api/v2/admin/security', body);
    setBusy(false);
    if (result.ok === false) {
      setError(result.error);
      return null;
    }
    if (result.data.twoStep) setState(result.data);
    if (result.data.recoveryCodes?.length) setCodes(result.data.recoveryCodes);
    setCode('');
    return result.data;
  }

  useEffect(() => {
    void call();
  }, []);

  const stepUp = state?.stepUp;
  return (
    <Card as="section" id="two-step" aria-labelledby="two-step-title" className="panel grid gap-4 p-5 sm:p-6">
      <div>
        <h2 id="two-step-title" className="text-lg">
          <Phrase>{'Two-step verification'}</Phrase>
        </h2>
        <p className="mt-1 max-w-prose text-sm text-sand-300">
          <Phrase>
            {
              'Add an authenticator app (Google Authenticator, 1Password, Aegis and similar) as a second step for administrator actions.'
            }
          </Phrase>{' '}
          {requireTwoStep && <Phrase>{'This server requires it for every administrator.'}</Phrase>}
        </p>
      </div>
      {!state && !error && (
        <SkeletonStatus>
          <Phrase>{'Loading…'}</Phrase>
        </SkeletonStatus>
      )}
      {stepUp && (
        <p className="text-sm text-sand-200" role="status">
          {stepUp.ok ? (
            `Administrator actions are unlocked until ${time(fmt, stepUp.until)} (${stepUp.method === 'two-step' ? 'verified code' : 'recent sign-in'}).`
          ) : 'reason' in stepUp && stepUp.reason === 'verify-code' ? (
            <Phrase>{'Administrator actions are locked. Enter a code to unlock them for 15 minutes.'}</Phrase>
          ) : 'reason' in stepUp && stepUp.reason === 'enrol' ? (
            <Phrase>{'Administrator actions are locked until you set up two-step verification.'}</Phrase>
          ) : (
            <Phrase>{'Administrator actions are locked. Sign in again or set up two-step verification.'}</Phrase>
          )}
        </p>
      )}

      {codes && (
        <div className="grid gap-2 rounded-xl border border-spice-400/40 bg-spice-500/5 p-4">
          <p className="text-sm font-semibold text-sand-50">
            <Phrase>{'Save these recovery codes now'}</Phrase>
          </p>
          <p className="text-sm text-sand-300">
            <Phrase>{'Each code works once if you lose your phone. They will not be shown again.'}</Phrase>
          </p>
          <ul className="grid grid-cols-2 gap-1 font-mono text-sm sm:grid-cols-5">
            {codes.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
          <Button type="button" onClick={() => setCodes(null)}>
            <Phrase>{'I saved them'}</Phrase>
          </Button>
        </div>
      )}

      {state && !state.twoStep.enrolled && !setup && (
        <Button
          type="button"
          variant="primary"
          disabled={busy}
          onClick={async () => {
            const data = await call({ action: 'begin' });
            if (data?.secret && data.uri) setSetup({ secret: data.secret, uri: data.uri });
          }}
        >
          <Phrase>{'Set up an authenticator app'}</Phrase>
        </Button>
      )}

      {setup && state && !state.twoStep.enrolled && (
        <div className="grid gap-3">
          <p className="text-sm text-sand-200">
            <Phrase>{'In your authenticator app, add an account with this setup key (time-based), or'}</Phrase>{' '}
            <a className="underline" href={setup.uri}>
              <Phrase>{'open it in your authenticator'}</Phrase>
            </a>{' '}
            <Phrase>{'on this device. Then enter the 6-digit code it shows.'}</Phrase>
          </p>
          <code className="break-all rounded-xl border border-sand-200/20 bg-obsidian-900 p-3 font-mono text-sm tracking-widest">
            {setup.secret.replace(/(.{4})/g, '$1 ').trim()}
          </code>
        </div>
      )}

      {state && (setup || state.twoStep.enrolled) && (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!state.twoStep.enrolled) {
              const data = await call({ action: 'confirm', code });
              if (data) {
                setSetup(null);
                setMessage('Two-step verification is on.');
              }
            } else {
              if (await call({ action: 'verify', code })) setMessage('Unlocked for 15 minutes.');
            }
          }}
        >
          <label className="grid gap-1 text-sm text-sand-200">
            {state.twoStep.enrolled ? (
              <Phrase>{'Authenticator or recovery code'}</Phrase>
            ) : (
              <Phrase>{'6-digit code'}</Phrase>
            )}
            <input
              className={`${adminInputClass} w-48`}
              autoComplete="one-time-code"
              value={code}
              maxLength={20}
              onChange={(event) => setCode(event.target.value)}
              required
            />
          </label>
          <Button type="submit" variant="primary" disabled={busy}>
            {state.twoStep.enrolled ? <Phrase>{'Unlock'}</Phrase> : <Phrase>{'Turn on'}</Phrase>}
          </Button>
          {state.twoStep.enrolled && (
            <>
              <Button
                type="button"
                disabled={busy || !code}
                onClick={async () => {
                  if (await call({ action: 'regenerate', code })) setMessage('New recovery codes created.');
                }}
              >
                <Phrase>{'New recovery codes'}</Phrase>
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={busy || !code}
                onClick={async () => {
                  if (await call({ action: 'remove', code })) setMessage('Two-step verification was removed.');
                }}
              >
                <Phrase>{'Remove'}</Phrase>
              </Button>
            </>
          )}
        </form>
      )}
      {state?.twoStep.enrolled && (
        <p className="text-xs text-sand-400">
          <Phrase>{'On since'}</Phrase> {fmt.date(state.twoStep.enrolledAt ?? 0)} · {state.twoStep.recoveryCodesLeft}{' '}
          <Phrase>{'recovery codes left. Removing it or making new recovery codes needs a current code.'}</Phrase>
        </p>
      )}
      {state?.stepUp.ok && (
        <Button type="button" variant="ghost" disabled={busy} onClick={() => void call({ action: 'lock' })}>
          <Phrase>{'Lock administrator actions now'}</Phrase>
        </Button>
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
    </Card>
  );
}
