'use client';
import { Phrase } from '../../../lib/i18n/context';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import styles from './inbox.module.css';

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

/** #28: turn device notifications on or off for this browser. Hidden when the dashboard has no push keys. */
export function PushSettings() {
  const [status, setStatus] = useState<Status | null>(null);
  const [subscribed, setSubscribed] = useState<PushSubscription | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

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
        fail('Notifications are blocked for this site. Allow them in your browser settings, then try again.');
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
      {!supported() ? (
        <p className={styles.notice}>
          <Phrase>
            {
              'This browser does not support push notifications. On iPhone and iPad, install the dashboard to the Home Screen first.'
            }
          </Phrase>
        </p>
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
