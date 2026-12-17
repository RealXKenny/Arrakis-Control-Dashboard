'use client';
import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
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
  uncertain: { tone: 'warning', text: 'Not confirmed yet' },
};

const SWING_MS = 1100;

function countdownParts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map((value) =>
    String(value).padStart(2, '0'),
  );
}

/** The closed door: a panelled wooden door with a wreath around its number and a brass knob. */
function DoorFace({ day, locked, label }: { day: number; locked: boolean; label: ReactNode }) {
  return (
    <>
      <span className={styles.panelTop} aria-hidden="true" />
      <span className={styles.panelBottom} aria-hidden="true" />
      <span className={styles.wreath} aria-hidden="true">
        <span className={styles.wreathNumber}>{day}</span>
        <span className={styles.bow} />
      </span>
      {/* Keeps the day number and the hint apart in the door button's visible text ("1 Tap to open"). */}{' '}
      <span className={styles.knob} aria-hidden="true" />
      <span className={locked ? styles.opens : styles.hint}>
        {locked && (
          <span aria-hidden="true" className={styles.lockIcon}>
            🔒
          </span>
        )}
        {label}
      </span>
    </>
  );
}

function Door({
  door,
  today,
  busy,
  canOpen,
  claimable,
  swinging,
  onOpen,
  onReceived,
}: {
  door: AdventDoor;
  today: boolean;
  busy: boolean;
  canOpen: boolean;
  claimable: boolean;
  swinging: boolean;
  onOpen: (day: number) => void;
  onReceived: (day: number) => void;
}) {
  const locale = useLocale();
  const p = usePhrase();
  const special = door.day >= 24;
  // A door that may be opened stays shut until the member opens it, so the gift is a surprise.
  const shut = !door.open || (!door.claim && claimable && !swinging);
  const className = [
    styles.door,
    door.open ? styles.open : styles.locked,
    door.claim ? styles.claimed : '',
    shut && door.open ? styles.ready : '',
    today ? styles.today : '',
    special ? styles.special : '',
    swinging ? styles.swinging : '',
  ].join(' ');
  const opens = formatDateTimeIn(locale, door.opensAt, { month: 'short', day: 'numeric', timeZone: ADVENT_TIME_ZONE });
  return (
    <Card as="div" className={className} aria-label={`${p('Door')} ${door.day}`}>
      {!shut && door.gift && (
        <div className={styles.reveal}>
          <span className={styles.number} aria-hidden="true">
            {door.day}
          </span>
          <span className={styles.art}>
            <span className={styles.glow} aria-hidden="true" />
            {door.gift.image ? (
              // eslint-disable-next-line @next/next/no-img-element -- local, allowlisted item artwork
              <img src={door.gift.image} alt="" width={64} height={64} loading="lazy" />
            ) : (
              <span aria-hidden="true">🎁</span>
            )}
            {swinging && (
              <span className={styles.sparkles} aria-hidden="true">
                {Array.from({ length: 8 }, (_, index) => (
                  <span key={index} style={{ '--i': index } as CSSProperties} />
                ))}
              </span>
            )}
          </span>
          <span className={styles.gift}>
            <span className={styles.giftName}>{door.gift.name}</span>
            <span className={styles.quantity}>× {formatNumberIn(locale, door.gift.quantity, 0)}</span>
          </span>
          {door.claim ? (
            <span className={styles.status}>
              <StatusBadge tone={CLAIM[door.claim].tone}>
                <Phrase>{CLAIM[door.claim].text}</Phrase>
              </StatusBadge>
              {door.claim === 'uncertain' && (
                <Button type="button" className={styles.received} disabled={busy} onClick={() => onReceived(door.day)}>
                  <Phrase>{'I got it'}</Phrase>
                </Button>
              )}
            </span>
          ) : swinging ? (
            <StatusBadge tone="neutral">
              <Phrase>{'Opening…'}</Phrase>
            </StatusBadge>
          ) : null}
        </div>
      )}
      {(shut || swinging) &&
        (door.open && !swinging ? (
          <Button
            type="button"
            className={styles.leaf}
            disabled={!canOpen || busy}
            // The name repeats the door's visible text (day number, then "Tap to open") so speech-input users can
            // say what they see (WCAG 2.5.3 Label in Name, axe-core label-content-name-mismatch).
            aria-label={`${p('Door')} ${door.day} ${p('Tap to open')}`}
            onClick={() => onOpen(door.day)}
          >
            <DoorFace day={door.day} locked={false} label={<Phrase>{'Tap to open'}</Phrase>} />
          </Button>
        ) : (
          <div className={`${styles.leaf} ${swinging ? styles.leafSwing : ''}`} aria-hidden={swinging || undefined}>
            <DoorFace
              day={door.day}
              locked={!door.open}
              label={
                door.open ? (
                  <Phrase>{'Tap to open'}</Phrase>
                ) : (
                  <>
                    <Phrase>{'Opens'}</Phrase> {opens}
                  </>
                )
              }
            />
          </div>
        ))}
    </Card>
  );
}

/** The 25 doors, a countdown to the next one, and the member's own claims. */
export function AdventCalendar({ initial }: { initial: AdventView }) {
  const p = usePhrase();
  const [view, setView] = useState(initial);
  const [busy, setBusy] = useState<number | null>(null);
  const [swinging, setSwinging] = useState<number | null>(null);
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
      setSwinging(day);
      setMessage(null);
      // The door swings open while the claim is sent; it is taken away once the swing has finished.
      const swing = new Promise((resolve) => window.setTimeout(resolve, SWING_MS));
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
            p(
              'The game server did not confirm the delivery, so nothing is resent. If the gift is in your inventory, press “I got it”.',
            ),
          );
        else
          setMessage(typeof result.error === 'string' ? p(result.error) : p('The door could not be opened right now.'));
      } catch {
        setMessage(p('The door could not be opened right now.'));
      } finally {
        await refresh();
        await swing;
        setSwinging(null);
        setBusy(null);
      }
    },
    [p, refresh],
  );

  const received = useCallback(
    async (day: number) => {
      setBusy(day);
      setMessage(null);
      try {
        const response = await fetch('/api/v2/advent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'received', day }),
        });
        if (!response.ok) setMessage(p('The door could not be opened right now.'));
      } catch {
        setMessage(p('The door could not be opened right now.'));
      } finally {
        await refresh();
        setBusy(null);
      }
    },
    [p, refresh],
  );

  const reminder = useCallback(
    async (on: boolean) => {
      setMessage(null);
      try {
        const response = await fetch('/api/v2/advent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reminder', on }),
        });
        if (response.ok) setView((current) => ({ ...current, lastDoorReminder: on }));
        else setMessage(p('The reminder setting could not be saved right now.'));
      } catch {
        setMessage(p('The reminder setting could not be saved right now.'));
      }
    },
    [p],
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
            <div className={styles.headline}>
              <Phrase>{'Next door opens in'}</Phrase>
              <span className={styles.countdown} role="timer">
                {countdownParts(view.nextOpensAt - now).map((part, index) => (
                  // The server and the browser read the clock a moment apart, so the seconds can differ by one when
                  // the page hydrates; the browser's value is the right one and replaces it every second anyway.
                  <span key={index} className={styles.digit} suppressHydrationWarning>
                    {part}
                  </span>
                ))}
              </span>
            </div>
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
        <div className={styles.tallyBox}>
          <p className={styles.tally}>
            <span className={styles.tallyNumber}>{claimed}</span>
            <span>
              / {view.doors.length} <Phrase>{'gifts claimed'}</Phrase>
            </span>
          </p>
          <span className={styles.progress} aria-hidden="true">
            <span style={{ width: `${(claimed / view.doors.length) * 100}%` }} />
          </span>
        </div>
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
            claimable={accepting}
            swinging={swinging === door.day}
            onOpen={(day) => void open(day)}
            onReceived={(day) => void received(day)}
          />
        ))}
      </div>

      {accepting && view.opened < view.doors.length && typeof view.lastDoorReminder === 'boolean' && (
        <label className={styles.reminder}>
          <input
            type="checkbox"
            checked={view.lastDoorReminder}
            onChange={(event) => void reminder(event.currentTarget.checked)}
          />
          <span>
            <Phrase>{'Send me a Discord DM on December 24 before the last door opens'}</Phrase>
          </span>
        </label>
      )}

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
