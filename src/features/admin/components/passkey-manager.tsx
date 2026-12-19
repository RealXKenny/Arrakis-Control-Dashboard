'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { useFormat } from '../../../lib/i18n/use-format';
import { adminFetch, adminInputClass } from './admin-client';
import { addPasskey, passkeysSupported, type PasskeySummary } from './passkey-client';
import { StepUpPrompt } from './step-up-prompt';

type Snapshot = {
  twoStep: { enrolled: boolean };
  stepUp: { ok: boolean };
  passkeys: PasskeySummary[];
};

const SECURITY_URL = '/api/v2/admin/security';

/**
 * Staff passkeys on the Sessions page (#138): list, add and remove the passkeys that can stand in for the
 * authenticator code. Adding and removing needs two-step verification on and a step-up in this session; the server
 * enforces both, this card only explains them.
 */
export function PasskeyManager() {
  const tr = usePhrase();
  const fmt = useFormat();
  const [state, setState] = useState<Snapshot | null>(null);
  const [supported, setSupported] = useState(true);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    const result = await adminFetch<Snapshot>(SECURITY_URL);
    if (result.ok === false) setError(result.error);
    else setState(result.data);
  }

  useEffect(() => {
    setSupported(passkeysSupported());
    void load();
  }, []);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    const failed = await addPasskey(name);
    setBusy(false);
    if (failed) {
      setError(failed.error);
      if (failed.stepUp) await load();
      return;
    }
    setName('');
    setMessage(tr('Passkey added.'));
    await load();
  }

  async function remove(passkey: PasskeySummary) {
    if (busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<Snapshot>(SECURITY_URL, { action: 'passkey-remove', id: passkey.id });
    setBusy(false);
    if (result.ok === false) {
      setError(result.error);
      if (result.stepUp) await load();
      return;
    }
    setState(result.data);
    setMessage(`${tr('Passkey removed:')} ${passkey.name}`);
  }

  return (
    <Card as="section" id="passkeys" aria-labelledby="passkeys-title" className="panel mt-6 grid gap-4 p-5 sm:p-6">
      <div>
        <h2 id="passkeys-title" className="text-lg">
          <Phrase>{'Passkeys for staff checks'}</Phrase>
        </h2>
        <p className="mt-1 max-w-prose text-sm text-sand-300">
          <Phrase>
            {
              'Use your fingerprint, face or a security key instead of typing an authenticator code when a staff page asks you to confirm it is you. Your authenticator code keeps working as a fallback.'
            }
          </Phrase>
        </p>
      </div>
      {!state && !error && (
        <SkeletonStatus>
          <Phrase>{'Loading…'}</Phrase>
        </SkeletonStatus>
      )}
      {!supported && (
        <p className="text-sm text-status-warn">
          <Phrase>{'This browser cannot use passkeys. Your authenticator code still works.'}</Phrase>
        </p>
      )}
      {state && !state.twoStep.enrolled && (
        <p className="text-sm text-sand-200">
          <Phrase>
            {'Passkeys need two-step verification first, so your authenticator code is always there as a fallback.'}
          </Phrase>{' '}
          <a className="underline" href="/mod#two-step">
            <Phrase>{'Set up two-step verification'}</Phrase>
          </a>
        </p>
      )}
      {state?.twoStep.enrolled && (
        <>
          {state.passkeys.length === 0 ? (
            <p className="text-sm text-sand-300">
              <Phrase>{'You have no passkeys yet.'}</Phrase>
            </p>
          ) : (
            <ul className="grid gap-2" aria-label={tr('Your passkeys')}>
              {state.passkeys.map((passkey) => (
                <li
                  key={passkey.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-sand-200/15 p-3"
                >
                  <div className="grid gap-0.5">
                    <span className="font-semibold text-sand-50">{passkey.name}</span>
                    <span className="text-xs text-sand-400">
                      <Phrase>{'Added'}</Phrase> {fmt.date(passkey.createdAt)}
                      {' · '}
                      {passkey.lastUsedAt ? (
                        <>
                          <Phrase>{'Last used'}</Phrase> {fmt.dateTime(passkey.lastUsedAt)}
                        </>
                      ) : (
                        <Phrase>{'Not used yet'}</Phrase>
                      )}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="danger"
                    disabled={busy || !state.stepUp.ok}
                    aria-label={`${tr('Remove passkey')} ${passkey.name}`}
                    onClick={() => void remove(passkey)}
                  >
                    <Phrase>{'Remove'}</Phrase>
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {!state.stepUp.ok ? (
            <div className="grid gap-2">
              <p className="text-sm text-sand-200">
                <Phrase>{'Confirm it is you to add or remove passkeys.'}</Phrase>
              </p>
              <StepUpPrompt reason="verify-code" onVerified={() => void load()} />
            </div>
          ) : (
            supported &&
            state.passkeys.length < 10 && (
              <form onSubmit={add} className="flex flex-wrap items-end gap-2">
                <label className="grid gap-1 text-sm text-sand-200">
                  <Phrase>{'Passkey name (optional)'}</Phrase>
                  <input
                    className={`${adminInputClass} w-56`}
                    value={name}
                    maxLength={40}
                    placeholder={tr('For example: Work laptop')}
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
                <Button type="submit" variant="primary" disabled={busy}>
                  {busy ? <Phrase>{'Waiting for your passkey…'}</Phrase> : <Phrase>{'Add a passkey'}</Phrase>}
                </Button>
              </form>
            )
          )}
        </>
      )}
      <p role="status" className="text-sm text-sand-200">
        {message}
      </p>
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
    </Card>
  );
}
