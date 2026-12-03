'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { StatusBadge } from '../../../components/ui/status-badge';
import { Phrase, useLocale, usePhrase } from '../../../lib/i18n/context';
import { formatDateTimeIn, formatNumberIn } from '../../../lib/i18n/format';
import { ADVENT_TIME_ZONE } from '../calendar';
import type { AdventClaimState, AdventDoor, AdventView } from '../model';
import styles from './advent-calendar.module.css';

const CLAIM: Record<AdventClaimState, { tone: 'success' | 'neutral' | 'warning'; text: string }> = {
  queued: { tone: 'neutral', text: 'Arrives when you log out' },
  sending: { tone: 'neutral', text: 'Being delivered…' },
  delivered: { tone: 'success', text: 'Delivered' },
  uncertain: { tone: 'warning', text: 'Being checked' },
};

function countdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function Door({
  door,
  today,
  busy,
  canOpen,
  onOpen,
}: {
  door: AdventDoor;
  today: boolean;
  busy: boolean;
  canOpen: boolean;
  onOpen: (day: number) => void;
}) {
  const locale = useLocale();
  const p = usePhrase();
  const special = door.day >= 24;
  const className = [
    styles.door,
    door.open ? styles.open : styles.locked,
    door.claim ? styles.claimed : '',
    today ? styles.today : '',
    special ? styles.special : '',
  ].join(' ');
  return (
    <Card as="div" className={className} aria-label={`${p('Door')} ${door.day}`}>
      <span className={styles.number} aria-hidden="true">
        {door.day}
      </span>
      {door.open && door.gift ? (
        <>
          <span className={styles.art}>
            {door.gift.image ? (
              // eslint-disable-next-line @next/next/no-img-element -- local, allowlisted item artwork
              <img src={door.gift.image} alt="" width={64} height={64} loading="lazy" />
            ) : (
              <span aria-hidden="true">🎁</span>
            )}
          </span>
          <span className={styles.gift}>
            <span className={styles.giftName}>{door.gift.name}</span>
            <span className={styles.quantity}>× {formatNumberIn(locale, door.gift.quantity, 0)}</span>
          </span>
          {door.claim ? (
            <StatusBadge tone={CLAIM[door.claim].tone}>
              <Phrase>{CLAIM[door.claim].text}</Phrase>
            </StatusBadge>
          ) : (
            <Button type="button" disabled={!canOpen || busy} onClick={() => onOpen(door.day)}>
              {busy ? <Phrase>{'Opening…'}</Phrase> : <Phrase>{'Claim gift'}</Phrase>}
            </Button>
          )}
        </>
      ) : (
        <>
          <span className={styles.lock} aria-hidden="true">
            ❄
          </span>
          <span className={styles.opens}>
            <Phrase>{'Opens'}</Phrase>{' '}
            {formatDateTimeIn(locale, door.opensAt, { month: 'short', day: 'numeric', timeZone: ADVENT_TIME_ZONE })}
          </span>
        </>
      )}
    </Card>
  );
}

/** The 25 doors, a countdown to the next one, and the member's own claims. */
export function AdventCalendar({ initial }: { initial: AdventView }) {
  const p = usePhrase();
  const [view, setView] = useState(initial);
  const [busy, setBusy] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/v2/advent?view=member', { cache: 'no-store' });
      if (!response.ok) return;
      const body = (await response.json()) as AdventView;
      if (body?.ok) setView(body);
    } catch {
      /* keep the last reading */
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // When the next door's time comes, read the calendar again so it opens without a reload.
  useEffect(() => {
    if (!view.nextOpensAt) return;
    const wait = view.nextOpensAt - Date.now() + 1500;
    const timer = window.setTimeout(() => void refresh(), Math.max(1000, Math.min(wait, 2 ** 31 - 1)));
    return () => window.clearTimeout(timer);
  }, [view.nextOpensAt, refresh]);

  // Gifts waiting for a log-out are delivered by the server; check back now and then while any is pending.
  const pending = view.doors.some((door) => door.claim === 'queued' || door.claim === 'sending');
  useEffect(() => {
    if (!pending) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [pending, refresh]);

  const open = useCallback(
    async (day: number) => {
      setBusy(day);
      setMessage(null);
      try {
        const response = await fetch('/api/v2/advent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'open', day }),
        });
        const body: unknown = await response.json().catch(() => null);
        const result = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
        if (response.ok && result.state === 'delivered')
          setMessage(p('Merry Christmas! The gift is in your inventory the next time you join.'));
        else if (response.ok && (result.state === 'queued' || result.state === 'sending'))
          setMessage(p('Claimed! The gift is delivered within a minute or two of logging out of Dune: Awakening.'));
        else if (response.ok && result.state === 'uncertain')
          setMessage(
            p('The game server did not confirm the delivery. An administrator will check it; nothing is resent.'),
          );
        else
          setMessage(typeof result.error === 'string' ? p(result.error) : p('The door could not be opened right now.'));
      } catch {
        setMessage(p('The door could not be opened right now.'));
      } finally {
        setBusy(null);
        void refresh();
      }
    },
    [p, refresh],
  );

  const accepting = view.enabled && view.phase === 'open';
  const claimed = view.doors.filter((door) => door.claim).length;
  return (
    <div className={styles.calendar}>
      <Card as="section" className={styles.banner} aria-live="polite">
        <div>
          {!view.enabled ? (
            <p className={styles.headline}>
              <Phrase>{'The advent calendar is turned off on this server.'}</Phrase>
            </p>
          ) : view.phase === 'upcoming' ? (
            <p className={styles.headline}>
              <Phrase>{'The first door opens on December 1 at 12:00 AM Eastern Time.'}</Phrase>
            </p>
          ) : view.phase === 'ended' ? (
            <p className={styles.headline}>
              <Phrase>{'This year’s calendar has ended. See you next December!'}</Phrase>
            </p>
          ) : view.nextOpensAt ? (
            <p className={styles.headline}>
              <Phrase>{'Next door opens in'}</Phrase>{' '}
              <span className={styles.countdown}>{countdown(view.nextOpensAt - now)}</span>
            </p>
          ) : (
            <p className={styles.headline}>
              <Phrase>{'Every door is open. Merry Christmas!'}</Phrase>
            </p>
          )}
          <p className={styles.note}>
            <Phrase>
              {
                'A new door opens every day at 12:00 AM Eastern Time. Missed a day? Earlier doors stay open until the end of December.'
              }
            </Phrase>
          </p>
        </div>
        <p className={styles.tally}>
          <span className={styles.tallyNumber}>{claimed}</span>
          <span>
            / {view.doors.length} <Phrase>{'gifts claimed'}</Phrase>
          </span>
        </p>
      </Card>

      {!view.deliveryReady && accepting && (
        <p className={styles.warning}>
          <Phrase>
            {'In-game delivery is not configured yet. Your claims are kept and the items arrive once it is.'}
          </Phrase>
        </p>
      )}

      <div className={styles.grid}>
        {view.doors.map((door) => (
          <Door
            key={door.day}
            door={door}
            today={view.phase === 'open' && door.day === view.opened}
            busy={busy === door.day}
            canOpen={accepting && busy === null}
            onOpen={(day) => void open(day)}
          />
        ))}
      </div>

      {message && (
        <p role="status" className={styles.message}>
          {message}
        </p>
      )}
      <p className={styles.note}>
        <Phrase>
          {
            'Items can only be added safely while your character is offline. Claim any time, even in game, and the gift arrives within a minute or two of logging out. One gift per door for each player.'
          }
        </Phrase>
      </p>
    </div>
  );
}
