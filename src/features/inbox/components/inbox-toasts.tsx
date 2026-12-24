'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import type { InboxAlert } from '../model';
import { newToasts } from '../toasts';
import { Button } from '../../../components/ui/button';
import styles from './inbox-toasts.module.css';

/** The first look waits for the page to settle; later looks stay well inside the inbox's rate limit. */
const FIRST_CHECK_MS = 8_000;
const CHECK_MS = 120_000;
const SHOWN_MS = 12_000;
const SEEN_KEY = 'arrakis-toasts-seen';
const CHECKED_KEY = 'arrakis-toasts-checked';

function stored(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}
function store(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Without storage a notice can show again in the next tab; nothing else depends on it.
  }
}

/** New inbox alerts slide in from the side, once each. The inbox itself keeps them until they are read. */
export function InboxToasts() {
  const tr = usePhrase();
  const fmt = useFormat();
  const path = usePathname();
  const [toasts, setToasts] = useState<(InboxAlert & { label: string })[]>([]);
  const [held, setHeld] = useState(false);
  const onInbox = path === '/inbox';

  useEffect(() => {
    if (onInbox) {
      setToasts([]);
      return;
    }
    const controller = new AbortController();
    async function check() {
      // One tab asks for all of them.
      if (document.visibilityState !== 'visible' || Date.now() - Number(stored(CHECKED_KEY)) < CHECK_MS - 5_000) return;
      store(CHECKED_KEY, String(Date.now()));
      try {
        const response = await fetch('/api/v2/inbox', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) return;
        const body = (await response.json()) as { data?: unknown; notifications?: unknown };
        // The schemas load only now, so no page pays for them before it is shown.
        const [{ categoryNames, inboxViewSchema }, { mutedReason, notificationEnvelopeSchema }, { isRead }] =
          await Promise.all([import('../model'), import('../preferences'), import('../filters')]);
        const view = inboxViewSchema.safeParse(body.data);
        const settings = notificationEnvelopeSchema.safeParse(body.notifications);
        if (!view.success || !settings.success) return;
        const { record, checkedAt } = settings.data;
        const waiting = view.data.alerts.filter(
          (alert) => !isRead(alert, record.states) && !mutedReason(alert, record, Date.parse(checkedAt)),
        );
        const next = newToasts(waiting, stored(SEEN_KEY));
        store(SEEN_KEY, next.seen);
        if (next.shown.length)
          setToasts(next.shown.map((alert) => ({ ...alert, label: categoryNames[alert.category] })));
      } catch {
        // A notice is a courtesy: the inbox reports its own read failures.
      }
    }
    const first = setTimeout(() => void check(), FIRST_CHECK_MS);
    const timer = setInterval(() => void check(), CHECK_MS);
    return () => {
      controller.abort();
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [onInbox]);

  useEffect(() => {
    if (!toasts.length || held) return;
    const timer = setTimeout(() => setToasts([]), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [toasts, held]);

  return (
    <div
      className={styles.toasts}
      aria-live="polite"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {toasts.map((alert) => (
        <div key={alert.id} className={styles.toast} data-urgent={alert.priority === 'urgent' || undefined}>
          <p className={styles.eyebrow}>
            <Phrase>{alert.label}</Phrase>
          </p>
          <p className={styles.title}>{alert.title}</p>
          <p className={styles.detail}>
            {alert.detail.replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, (time) => fmt.dateTime(time))}
          </p>
          <Link href="/inbox" className={styles.link} onClick={() => setToasts([])}>
            <Phrase>{'Open inbox'}</Phrase> →
          </Link>
          <Button
            type="button"
            className={styles.close}
            aria-label={`${tr('Close')}: ${alert.title}`}
            onClick={() => {
              setHeld(false);
              setToasts((all) => all.filter((other) => other.id !== alert.id));
            }}
          >
            ×
          </Button>
        </div>
      ))}
    </div>
  );
}
