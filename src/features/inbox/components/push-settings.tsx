'use client';
import { Phrase } from '../../../lib/i18n/context';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import styles from './inbox.module.css';
import { browserPushEnvironment, isAppleMobile, pushSupport, type PushSupport } from '../push-support';

type Status = { enabled: boolean; publicKey: string | null; devices: number };

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const text = atob(base64url.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = new Uint8Array(new ArrayBuffer(text.length));
  for (let index = 0; index < text.length; index += 1) bytes[index] = text.charCodeAt(index);
  return bytes;
}

async function send(body: unknown): Promise<{ ok: boolean; data: Record<string, unknown> | null }> {
  try {
    const response = await fetch('/api/v2/inbox/push', {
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

const supported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

/**
 * What to do when push can't be turned on yet (#133). iPhone and iPad get the Home Screen steps, because Safari only
 * offers Web Push to a site opened from its Home Screen icon; a blocked permission gets the settings path for the
 * device, since a site can never ask again once it was blocked.
 */
function PushGuide({ support, apple }: { support: PushSupport; apple: boolean }) {
  if (support === 'ios-install')
    return (
      <div data-push-guide="ios-install" className={styles.notice}>
        <p>
          <Phrase>{'On iPhone and iPad, notifications work once the dashboard is on your Home Screen:'}</Phrase>
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <Phrase>{'Open this page in Safari.'}</Phrase>
          </li>
          <li>
            <Phrase>{'Tap the Share button, then Add to Home Screen.'}</Phrase>
          </li>
          <li>
            <Phrase>{'Leave Open as Web App switched on if it is shown, then tap Add.'}</Phrase>
          </li>
          <li>
            <Phrase>{'Open Arrakis Control from the new Home Screen icon and sign in.'}</Phrase>
          </li>
          <li>
            <Phrase>{'Come back to this page and tap Turn on for this device, then Allow.'}</Phrase>
          </li>
        </ol>
      </div>
    );
  if (support === 'ios-update')
    return (
      <p data-push-guide="ios-update" className={styles.notice}>
        <Phrase>
          {
            'Notifications on iPhone and iPad need iOS or iPadOS 16.4 or later. Update in Settings, General, Software Update, then add the dashboard to your Home Screen.'
          }
        </Phrase>
      </p>
    );
  if (support === 'blocked')
    return (
      <p data-push-guide="blocked" className={styles.notice}>
        {apple ? (
          <Phrase>
            {
              'Notifications are blocked for this app. Turn them on in Settings, Notifications, Arrakis Control, then come back and tap Turn on for this device.'
            }
          </Phrase>
        ) : (
          <Phrase>
            {
              "Notifications are blocked for this site. Allow them in your browser's site settings, then come back and tap Turn on for this device."
            }
          </Phrase>
        )}
      </p>
    );
  return (
    <p data-push-guide="unsupported" className={styles.notice}>
      <Phrase>
        {'This browser does not support push notifications. Try a current Chrome, Edge, Firefox or Safari.'}
      </Phrase>
    </p>
  );
}

/** #28: turn device notifications on or off for this browser. Hidden when the dashboard has no push keys. */
export function PushSettings() {
  const [status, setStatus] = useState<Status | null>(null);
  const [subscribed, setSubscribed] = useState<PushSubscription | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  // Read after hydration only: the server can't know the browser, and a guess would flash the wrong text.
  const [support, setSupport] = useState<PushSupport | null>(null);
  const [apple, setApple] = useState(false);

  useEffect(() => {
    const environment = browserPushEnvironment();
    setSupport(pushSupport(environment));
    setApple(isAppleMobile(environment));
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await fetch('/api/v2/inbox/push', { cache: 'no-store' });
        const data = (await response.json()) as Status;
        if (!active || !response.ok) return;
        setStatus(data);
        if (data.enabled && supported()) {
          const registration = await navigator.serviceWorker.getRegistration('/');
          const existing = await registration?.pushManager.getSubscription();
          if (active) setSubscribed(existing ?? null);
        }
      } catch {
        // Leave the control hidden when the status cannot be read.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (!status?.enabled || !status.publicKey) return null;
  const publicKey = status.publicKey;
  const fail = (text: string) => {
    setMessage('');
    setError(text);
  };

  async function turnOn() {
    setBusy(true);
    setError('');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        // "denied" is final for the site; "default" means the prompt was dismissed and can be asked again.
        if (permission === 'denied') setSupport('blocked');
        else fail('Notifications were not allowed. Tap Turn on for this device again and choose Allow.');
        return;
      }
      const registration = await navigator.serviceWorker.register('/push-sw.js', { scope: '/' });
      await navigator.serviceWorker.ready;
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: keyBytes(publicKey),
        }));
      const result = await send({ action: 'subscribe', subscription: subscription.toJSON() });
      if (!result.ok) {
        await subscription.unsubscribe().catch(() => undefined);
        fail(
          typeof result.data?.error === 'string' ? result.data.error : 'Device notifications could not be turned on.',
        );
        return;
      }
      setSubscribed(subscription);
      setMessage('Device notifications are on for this browser.');
    } catch {
      fail(
        'This browser could not turn on notifications. On iPhone and iPad, install the dashboard to the Home Screen first.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    if (!subscribed) return;
    setBusy(true);
    setError('');
    await send({ action: 'unsubscribe', endpoint: subscribed.endpoint });
    await subscribed.unsubscribe().catch(() => undefined);
    setSubscribed(null);
    setBusy(false);
    setMessage('Device notifications are off for this browser.');
  }

  async function test() {
    setBusy(true);
    setError('');
    const result = await send({ action: 'test' });
    setBusy(false);
    if (!result.ok) fail(typeof result.data?.error === 'string' ? result.data.error : 'The test could not be sent.');
    else setMessage('Test sent. It should appear in a few seconds.');
  }

  return (
    <details className={styles.source}>
      <summary className={styles.link}>
        <Phrase>{'Device notifications'}</Phrase>
      </summary>
      <p className={styles.notice}>
        <Phrase>
          {
            'Get a notification on this device when a new inbox alert arrives, even with the dashboard closed. It says which category has news, not the details. Your notification preferences, cooldowns and quiet hours apply, and signing this device out stops its notifications. Alerts are checked every few minutes.'
          }
        </Phrase>
      </p>
      {support === null ? null : support !== 'ready' && !subscribed ? (
        <PushGuide support={support} apple={apple} />
      ) : (
        <div className="flex flex-wrap gap-2">
          {subscribed ? (
            <>
              <Button type="button" disabled={busy} onClick={() => void turnOff()}>
                <Phrase>{'Turn off on this device'}</Phrase>
              </Button>
              <Button type="button" variant="ghost" disabled={busy} onClick={() => void test()}>
                <Phrase>{'Send a test'}</Phrase>
              </Button>
            </>
          ) : (
            <Button type="button" variant="primary" disabled={busy} onClick={() => void turnOn()}>
              <Phrase>{'Turn on for this device'}</Phrase>
            </Button>
          )}
        </div>
      )}
      {message && (
        <p role="status" className={styles.notice}>
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-status-danger">
          {error}
        </p>
      )}
    </details>
  );
}
