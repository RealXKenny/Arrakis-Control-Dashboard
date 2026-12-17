'use client';
import { Phrase } from '../../../lib/i18n/context';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import {
  DISCORD_DM_KINDS,
  discordDmDescriptions,
  discordDmLabels,
  normalizeDmOff,
  type DiscordDmKind,
} from '../discord-dms';
import styles from './inbox.module.css';

type Loaded = { off: DiscordDmKind[] };

async function request(init?: RequestInit): Promise<Loaded | null> {
  try {
    const response = await fetch('/api/v2/inbox/discord-dms', { cache: 'no-store', ...init });
    if (!response.ok) return null;
    const data = (await response.json()) as { settings?: { off?: unknown } };
    const off = normalizeDmOff(data.settings?.off);
    return off ? { off } : null;
  } catch {
    return null;
  }
}

/**
 * Which kinds of bot DM the member gets in Discord (#85). The same switches as the bot's `/notify` and the
 * Notification settings button under every bot DM. Muting a kind never starts DMs: upkeep and market DMs still need
 * their own alerts turned on.
 */
export function DiscordDmSettings() {
  const [saved, setSaved] = useState<Loaded | null>(null);
  const [draft, setDraft] = useState<DiscordDmKind[]>([]);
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
    });
    return () => {
      active = false;
    };
  }, []);

  const changed = saved !== null && JSON.stringify(draft) !== JSON.stringify(saved.off);
  const toggle = (kind: DiscordDmKind, on: boolean) =>
    setDraft(normalizeDmOff(on ? draft.filter((value) => value !== kind) : [...draft, kind]) ?? draft);

  async function save() {
    setBusy(true);
    setMessage('');
    const result = await request({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ off: draft }),
    });
    setBusy(false);
    if (!result) {
      setMessage('Discord DM settings could not be saved. Try again shortly.');
      return;
    }
    setSaved(result);
    setDraft(result.off);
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
              </span>
            </label>
          ))}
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
