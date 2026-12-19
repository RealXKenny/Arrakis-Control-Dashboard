'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { buttonClass, cardClass } from '../../../components/ui/control-styles';
import styles from './sign-in-manager.module.css';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';
import { currentAddress } from '../../../components/navigation/address-boot';

type Device = {
  id: string;
  device: string | null;
  signedInAt: number | null;
  lastUsedAt: number;
  current: boolean;
};

const CONFIRMATION = 'SIGN OUT EVERYWHERE';

function validDevices(raw: unknown): Device[] | null {
  if (!raw || typeof raw !== 'object' || !Array.isArray((raw as { devices?: unknown }).devices)) return null;
  const devices = (raw as { devices: unknown[] }).devices;
  if (devices.length > 60) return null;
  const ok = devices.every((value) => {
    const d = value as Partial<Device>;
    return (
      typeof d.id === 'string' &&
      /^[a-f0-9]{32}$/.test(d.id) &&
      (d.device === null || typeof d.device === 'string') &&
      (d.signedInAt === null || typeof d.signedInAt === 'number') &&
      typeof d.lastUsedAt === 'number' &&
      typeof d.current === 'boolean'
    );
  });
  return ok ? (devices as Device[]) : null;
}

function when(fmt: Formatters, value: number | null): string {
  if (!value) return 'unknown';
  return fmt.dateTime(value);
}

function lastUsed(fmt: Formatters, device: Device): string {
  if (device.current) return 'Active now';
  const minutes = Math.round((Date.now() - device.lastUsedAt) / 60_000);
  if (minutes < 10) return 'Used in the last few minutes';
  return `Last used ${when(fmt, device.lastUsedAt)}`;
}

export function SignInManager() {
  const fmt = useFormat();
  const tr = usePhrase();
  const router = useRouter();
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [reviewAll, setReviewAll] = useState(false);
  const [phrase, setPhrase] = useState('');
  const request = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (reviewAll) heading.current?.focus();
  }, [reviewAll]);

  // A new sign-in alert (#139) links to `/sessions?device=<id>`: mark that sign-in and move focus to it once loaded.
  const [flagged, setFlagged] = useState<string | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(currentAddress().split('?')[1]?.split('#')[0] ?? '').get('device');
    if (id && /^[a-f0-9]{32}$/.test(id)) setFlagged(id);
  }, []);
  const flaggedItem = useRef<HTMLLIElement | null>(null);
  const flaggedShown = Boolean(flagged && devices?.some((device) => device.id === flagged));
  useEffect(() => {
    if (flaggedShown) flaggedItem.current?.focus();
  }, [flaggedShown]);

  async function call(input?: { action: 'revoke'; id: string } | { action: 'revoke-all'; confirmation: string }) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError('');
    setMessage('');
    const timer = setTimeout(() => controller.abort('timeout'), 15000);
    try {
      const response = await fetch('/api/v2/auth/sessions', {
        method: input ? 'POST' : 'GET',
        cache: 'no-store',
        signal: controller.signal,
        headers: input ? { 'Content-Type': 'application/json' } : undefined,
        body: input ? JSON.stringify(input) : undefined,
      });
      const raw = (await response.json().catch(() => null)) as { error?: unknown } | null;
      if (response.status === 401) {
        setDevices(null);
        setError('Your session ended. Sign in again.');
        return;
      }
      if (!response.ok) {
        setError(
          typeof raw?.error === 'string'
            ? raw.error
            : 'Your sign-ins could not be loaded. Reload the list to try again.',
        );
        if (response.status === 404) void Promise.resolve().then(() => call());
        return;
      }
      if (input?.action === 'revoke-all') {
        setDevices([]);
        setMessage('Signed out everywhere, including this browser. Taking you to the sign-in page…');
        router.replace('/login');
        return;
      }
      const list = validDevices(raw);
      if (!list) throw new Error('Invalid response');
      setDevices(list);
      setMessage(input ? 'That device was signed out.' : 'Your sign-ins are up to date.');
    } catch {
      if (!controller.signal.aborted || controller.signal.reason === 'timeout')
        setError(
          controller.signal.reason === 'timeout'
            ? 'The request timed out. It may have completed. Reload the list to check.'
            : 'Your sign-ins could not be loaded. Reload the list to try again.',
        );
    } finally {
      clearTimeout(timer);
      if (request.current === controller) request.current = null;
      setBusy(false);
    }
  }

  const loadInitial = useEffectEvent(() => void call());
  useEffect(() => {
    loadInitial();
    return () => request.current?.abort();
  }, []);

  const others = devices?.filter((device) => !device.current).length ?? 0;

  return (
    <section className={styles.root} aria-label={tr('Signed-in devices')}>
      <p>
        <Phrase>
          {
            "These are the browsers and apps signed in to your dashboard account. Sign out any you don't recognise, or sign out everywhere if you think someone else has access."
          }
        </Phrase>
      </p>
      <div className={styles.actions}>
        <Button className={buttonClass()} disabled={busy} onClick={() => void call()}>
          <Phrase>{'Reload list'}</Phrase>
        </Button>
        <Button
          className={buttonClass({ variant: 'danger' })}
          disabled={busy || reviewAll}
          onClick={() => {
            setReviewAll(true);
            setPhrase('');
          }}
        >
          <Phrase>{'Sign out everywhere'}</Phrase>
        </Button>
      </div>
      <p role="status">{busy ? <Phrase>{'Checking your sign-ins…'}</Phrase> : message}</p>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {reviewAll && (
        <Card
          as="section"
          className={cardClass({ className: styles.review })}
          aria-label={tr('Confirm sign out everywhere')}
        >
          <h2 ref={heading} tabIndex={-1}>
            <Phrase>{'Sign out everywhere?'}</Phrase>
          </h2>
          <p>
            <Phrase>
              {
                'Every browser and app signed in to your account is signed out right away, including this one. Your data, notes and settings are not changed. You can sign in again straight after.'
              }
            </Phrase>
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (phrase === CONFIRMATION && !busy) void call({ action: 'revoke-all', confirmation: phrase });
            }}
          >
            <label>
              <Phrase>{'Type'}</Phrase> {CONFIRMATION} <Phrase>{'to confirm'}</Phrase>
              <input
                value={phrase}
                onChange={(event) => setPhrase(event.target.value)}
                disabled={busy}
                autoComplete="off"
                spellCheck={false}
                maxLength={30}
              />
            </label>
            <div className={styles.actions}>
              <Button
                type="submit"
                className={buttonClass({ variant: 'danger' })}
                disabled={busy || phrase !== CONFIRMATION}
              >
                <Phrase>{'Sign out of every device'}</Phrase>
              </Button>
              <Button type="button" className={buttonClass()} disabled={busy} onClick={() => setReviewAll(false)}>
                <Phrase>{'Cancel'}</Phrase>
              </Button>
            </div>
          </form>
        </Card>
      )}
      {devices && (
        <>
          <p className={styles.note}>
            {others === 0 ? (
              <Phrase>{'No other device is signed in.'}</Phrase>
            ) : (
              `${others} other ${others === 1 ? 'device is' : 'devices are'} signed in.`
            )}{' '}
            <Phrase>{'Device names are approximate and come from the browser.'}</Phrase>
          </p>
          {flagged && !flaggedShown && (
            <p className={styles.note} role="status">
              <Phrase>{'The sign-in from your alert has already ended.'}</Phrase>
            </p>
          )}
          <ul className={styles.list} aria-label={tr('Signed-in devices list')}>
            {devices.map((device) => (
              <li
                key={device.id}
                ref={device.id === flagged ? flaggedItem : undefined}
                tabIndex={device.id === flagged ? -1 : undefined}
                aria-label={device.id === flagged ? tr('The sign-in from your alert') : undefined}
              >
                <Card as="div" className={cardClass({ className: styles.device })}>
                  <div className={styles.details}>
                    <span className={styles.name}>
                      {device.device ?? <Phrase>{'Unknown browser'}</Phrase>}
                      {device.current && (
                        <span className={styles.badge}>
                          <Phrase>{'This device'}</Phrase>
                        </span>
                      )}
                      {device.id === flagged && (
                        <span className={styles.badge}>
                          <Phrase>{'From your alert'}</Phrase>
                        </span>
                      )}
                    </span>
                    <span>
                      <Phrase>{'Signed in'}</Phrase> {when(fmt, device.signedInAt)}
                    </span>
                    <span>{lastUsed(fmt, device)}</span>
                  </div>
                  {!device.current && (
                    <Button
                      className={buttonClass()}
                      disabled={busy}
                      aria-label={`Sign out ${device.device ?? 'unknown browser'}, signed in ${when(fmt, device.signedInAt)}`}
                      onClick={() => void call({ action: 'revoke', id: device.id })}
                    >
                      <Phrase>{'Sign out'}</Phrase>
                    </Button>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
      <Card as="section" className={cardClass({ className: styles.review })} aria-label={tr('About sign-ins')}>
        <h2>
          <Phrase>{'About this list'}</Phrase>
        </h2>
        <p>
          <Phrase>
            {
              'A sign-in lasts up to 30 days. “Last used” is updated every few minutes, not on every page. Sign-ins from before this list existed appear once they are used again; Sign out everywhere ends them too.'
            }
          </Phrase>
        </p>
        <p>
          <Phrase>
            {
              'Only a rough browser and system name is kept for each sign-in. No IP address or location is stored. Signing out a device does not change your Discord account; if you think your Discord account itself is compromised, change your Discord password as well.'
            }
          </Phrase>
        </p>
      </Card>
    </section>
  );
}
