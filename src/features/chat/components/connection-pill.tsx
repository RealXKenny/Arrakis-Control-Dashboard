'use client';

import { useEffect, useState } from 'react';
import { Phrase, useLocale } from '../../../lib/i18n/context';
import { INTL_TAGS } from '../../../lib/i18n/locales';
import { formatRelative } from '../../../lib/time';
import type { ChatConnection } from '../hooks/use-live-chat';

const CONNECTION_LABELS: Record<ChatConnection, string> = {
  connecting: 'Connecting',
  live: 'Live',
  reconnecting: 'Reconnecting',
  offline: 'Offline',
};

/**
 * The chat channel's connection pill, drawn with the Portal's live-reading classes (portal-reading-status in
 * console.css): green while live, yellow otherwise. While live it also says how long ago the channel's last message
 * arrived, refreshed every 10 seconds.
 */
export function ConnectionPill({
  connection,
  lastMessageAt,
}: {
  connection: ChatConnection;
  lastMessageAt: string | null;
}) {
  const locale = useLocale();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 10_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [lastMessageAt]);
  const live = connection === 'live';
  return (
    <span className="portal-reading-status shrink-0" data-state={live ? 'live' : 'stale'} suppressHydrationWarning>
      <span className="portal-reading-dot" aria-hidden="true" />
      {CONNECTION_LABELS[connection]}
      {live && lastMessageAt && (
        <span className="text-sand-500" suppressHydrationWarning>
          {' · '}
          <Phrase>{'last message'}</Phrase>{' '}
          {formatRelative(lastMessageAt, Math.max(now, Date.parse(lastMessageAt)), INTL_TAGS[locale])}
        </span>
      )}
    </span>
  );
}
