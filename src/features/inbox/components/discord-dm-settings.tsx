'use client';
import { Phrase } from '../../../lib/i18n/context';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { LocalTime } from '../../../components/ui/local-time';
import {
  activeSnoozes,
  DISCORD_DM_KINDS,
  discordDmDescriptions,
  discordDmLabels,
  normalizeDigest,
  normalizeDmOff,
  type DiscordDmKind,
  type DmDigest,
  type DmSnoozes,
} from '../discord-dms';
import styles from './inbox.module.css';

type Loaded = { off: DiscordDmKind[]; digest: DmDigest | null; snoozed?: DmSnoozes };

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const DEFAULT_DIGEST_HOUR = 8;

/** The browser's own time zone, the default for a new digest; New York when the browser does not say. */
function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York';
  } catch {
    return 'America/New_York';
  }
}

/** Time zones to pick from: the runtime's list when it has one, always including the current choice. */
function timeZones(current: string): string[] {
  let zones: string[] = [];
  try {
    zones = (Intl as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.('timeZone') ?? [];
  } catch {
    zones = [];
  }
  return [...new Set([current, 'UTC', ...zones])].sort((a, b) =>
    a === 'UTC' ? -1 : b === 'UTC' ? 1 : a.localeCompare(b),
  );
}

async function request(init?: RequestInit): Promise<Loaded | null> {
  try {
    const response = await fetch('/api/v2/inbox/discord-dms', { cache: 'no-store', ...init });
    if (!response.ok) return null;
    const data = (await response.json()) as { settings?: { off?: unknown; digest?: unknown; snoozed?: unknown } };
    const off = normalizeDmOff(data.settings?.off);
    // Older answers have no digest field: that is instant DMs.
    const digest = normalizeDigest(data.settings?.digest ?? null);
    const snoozed = activeSnoozes(data.settings?.snoozed);
    return off && digest !== undefined ? { off, digest, snoozed } : null;
  } catch {
    return null;
  }
}

/**
 * Which kinds of bot DM the member gets in Discord (#85). The same switches as the bot's `/notify` and the
 * Notification settings button under every bot DM. Muting a kind never starts DMs: upkeep and market DMs still need
 * their own alerts turned on. Members can also choose one daily digest at a local hour instead of instant DMs (#114);
 * that choice is dashboard-only and the bot's `/notify` leaves it as it is.
 */
export function DiscordDmSettings() {
  const [saved, setSaved] = useState<Loaded | null>(null);
  const [draft, setDraft] = useState<DiscordDmKind[]>([]);
  const [digest, setDigest] = useState<DmDigest | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    void request().then((loaded) => {
      if (!active) return;
      if (!loaded) {
        setFailed(true);
        return;
      }
      setSaved(loaded);
      setDraft(loaded.off);
      setDigest(loaded.digest);
    });
    return () => {
      active = false;
    };
  }, []);

  const changed =
    saved !== null &&
    (JSON.stringify(draft) !== JSON.stringify(saved.off) || JSON.stringify(digest) !== JSON.stringify(saved.digest));
  const toggle = (kind: DiscordDmKind, on: boolean) =>
    setDraft(normalizeDmOff(on ? draft.filter((value) => value !== kind) : [...draft, kind]) ?? draft);

  async function save() {
    setBusy(true);
    setMessage('');
    const result = await request({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ off: draft, digest }),
    });
    setBusy(false);
    if (!result) {
      setMessage('Discord DM settings could not be saved. Try again shortly.');
      return;
    }
    setSaved(result);
    setDraft(result.off);
    setDigest(result.digest);
    setMessage('Discord DM settings saved.');
  }

  return (
    <details className={styles.source} id="discord-dms">
      <summary className={styles.link}>
        <Phrase>{'Discord DMs'}</Phrase>
      </summary>
      <p className={styles.notice}>
        <Phrase>
          {
            'Choose which direct messages the Discord bot sends you. These are the same switches as /notify in Discord. Turning a kind on here does not start alerts you have not set up, such as base upkeep or market price alerts.'
          }
        </Phrase>
      </p>
      {failed && (
        <p role="alert">
          <Phrase>{'Discord DM settings are unavailable. Reload to try again.'}</Phrase>
        </p>
      )}
      {saved && (
        <fieldset disabled={busy} className={styles.root}>
          <legend>
            <Phrase>{'Discord DMs you get'}</Phrase>
          </legend>
          {DISCORD_DM_KINDS.map((kind) => (
            <label className={styles.check} key={kind}>
              <input type="checkbox" checked={!draft.includes(kind)} onChange={(e) => toggle(kind, e.target.checked)} />
              <span>
                <Phrase>{discordDmLabels[kind]}</Phrase>
                {' · '}
                <Phrase>{discordDmDescriptions[kind]}</Phrase>
                {saved.snoozed?.[kind] && (
                  <>
                    {' · 💤 '}
                    <Phrase>{'Snoozed until'}</Phrase> <LocalTime value={saved.snoozed[kind]} />
                  </>
                )}
              </span>
            </label>
          ))}
          <fieldset className={styles.root}>
            <legend>
              <Phrase>{'How Discord DMs arrive'}</Phrase>
            </legend>
            <label className={styles.check}>
              <input
                type="radio"
                name="discord-dm-delivery"
                checked={digest === null}
                onChange={() => setDigest(null)}
              />
              <span>
                <Phrase>{'Right away, one DM per alert'}</Phrase>
              </span>
            </label>
            <label className={styles.check}>
              <input
                type="radio"
                name="discord-dm-delivery"
                checked={digest !== null}
                onChange={() => setDigest(saved.digest ?? { hour: DEFAULT_DIGEST_HOUR, timeZone: browserTimeZone() })}
              />
              <span>
                <Phrase>{'One daily digest'}</Phrase>
                {' · '}
                <Phrase>
                  {
                    'Collects base upkeep, market, reminder and event DMs into one message a day. Critical upkeep alerts still arrive right away.'
                  }
                </Phrase>
              </span>
            </label>
            {digest && (
              <div className={styles.filters}>
                <label>
                  <Phrase>{'Send the digest at'}</Phrase>{' '}
                  <select value={digest.hour} onChange={(e) => setDigest({ ...digest, hour: Number(e.target.value) })}>
                    {HOURS.map((hour) => (
                      <option key={hour} value={hour}>
                        {`${String(hour).padStart(2, '0')}:00`}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <Phrase>{'Time zone'}</Phrase>{' '}
                  <select value={digest.timeZone} onChange={(e) => setDigest({ ...digest, timeZone: e.target.value })}>
                    {timeZones(digest.timeZone).map((zone) => (
                      <option key={zone} value={zone}>
                        {zone}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </fieldset>
          <div className={styles.filters}>
            <Button type="button" className="btn btn-primary min-h-11" disabled={!changed} onClick={() => void save()}>
              <Phrase>{'Save Discord DM settings'}</Phrase>
            </Button>
            <Button
              type="button"
              className="btn btn-secondary min-h-11"
              disabled={!changed}
              onClick={() => {
                setDraft(saved.off);
                setDigest(saved.digest);
                setMessage('');
              }}
            >
              <Phrase>{'Discard preference changes'}</Phrase>
            </Button>
          </div>
          {message && (
            <p role="status">
              <Phrase>{message}</Phrase>
            </p>
          )}
        </fieldset>
      )}
    </details>
  );
}
