'use client';
import { Phrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';

import { useState } from 'react';
import { categoryNames, inboxCategories, type InboxCategory } from '../model';
import { DISCORD_DM_KINDS, discordDmLabels, type DiscordDmKind } from '../discord-dms';
import { notificationConfigSchema, type NotificationConfig, type NotificationRecord } from '../preferences';
import styles from './inbox.module.css';
export function NotificationSettings({
  record,
  busy,
  onSave,
  onReload,
}: {
  record: NotificationRecord;
  busy: boolean;
  onSave(config: NotificationConfig): Promise<boolean>;
  onReload(): void;
}) {
  const [draft, setDraft] = useState(record.config);
  const [invalid, setInvalid] = useState('');
  const changed = JSON.stringify(draft) !== JSON.stringify(record.config);
  /** Adds or removes one entry of an urgent list (#131), keeping the saved order stable. */
  const toggleUrgent = <K extends 'urgent' | 'urgentDms'>(
    list: K,
    value: K extends 'urgent' ? InboxCategory : DiscordDmKind,
    on: boolean,
  ) => {
    const current = (draft.quiet[list] ?? []) as string[];
    const next = on ? [...new Set([...current, value])] : current.filter((entry) => entry !== value);
    setDraft({ ...draft, quiet: { ...draft.quiet, [list]: next } });
  };
  return (
    <details className={styles.source}>
      <summary className={styles.link}>
        <Phrase>{'Notification preferences'}</Phrase>
      </summary>
      <p className={styles.notice}>
        <Phrase>
          {
            'These controls affect inbox categories only, including urgent alerts. They do not change chat, guild support, sound settings or game state. Quiet hours and expiry are evaluated on an inbox check or confirmed settings change; refresh to check again.'
          }
        </Phrase>
      </p>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const result = notificationConfigSchema.safeParse(draft);
          if (!result.success) {
            setInvalid('Use a valid timezone, distinct quiet-hour times and cooldowns from 0 to 10080 minutes.');
            return;
          }
          setInvalid('');
          await onSave(result.data);
        }}
      >
        <fieldset disabled={busy} className={styles.root}>
          <legend>
            <Phrase>{'Inbox notification preferences'}</Phrase>
          </legend>
          {inboxCategories.map((id) => (
            <div className={styles.filters} key={id}>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={draft.features[id].enabled}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      features: { ...draft.features, [id]: { ...draft.features[id], enabled: e.target.checked } },
                    })
                  }
                />
                {categoryNames[id]} <Phrase>{'notifications'}</Phrase>
              </label>
              <label>
                {categoryNames[id]} <Phrase>{'cooldown (minutes)'}</Phrase>
                <input
                  type="number"
                  min="0"
                  max="10080"
                  step="1"
                  value={draft.features[id].cooldownMinutes}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      features: {
                        ...draft.features,
                        [id]: { ...draft.features[id], cooldownMinutes: e.target.valueAsNumber },
                      },
                    })
                  }
                />
              </label>
            </div>
          ))}
          <p className={styles.notice}>
            <Phrase>
              {
                'A cooldown starts for an alert when you choose Reviewed. Zero disables it. Dismiss hides the current alert version; a changed reading can return. Snooze pauses the alert even if its reading changes.'
              }
            </Phrase>
          </p>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={draft.quiet.enabled}
              onChange={(e) => setDraft({ ...draft, quiet: { ...draft.quiet, enabled: e.target.checked } })}
            />
            <Phrase>{'Enable quiet hours'}</Phrase>
          </label>
          <div className={styles.filters}>
            <label>
              <Phrase>{'Quiet hours start'}</Phrase>
              <input
                type="time"
                required
                value={draft.quiet.start}
                onChange={(e) => setDraft({ ...draft, quiet: { ...draft.quiet, start: e.target.value } })}
              />
            </label>
            <label>
              <Phrase>{'Quiet hours end'}</Phrase>
              <input
                type="time"
                required
                value={draft.quiet.end}
                onChange={(e) => setDraft({ ...draft, quiet: { ...draft.quiet, end: e.target.value } })}
              />
            </label>
            <label>
              <Phrase>{'Quiet hours timezone'}</Phrase>
              <input
                type="text"
                required
                maxLength={80}
                value={draft.quiet.timeZone}
                onChange={(e) => setDraft({ ...draft, quiet: { ...draft.quiet, timeZone: e.target.value } })}
              />
            </label>
            <Button
              type="button"
              className="btn btn-secondary min-h-11"
              onClick={() =>
                setDraft({
                  ...draft,
                  quiet: { ...draft.quiet, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
                })
              }
            >
              <Phrase>{'Use device timezone'}</Phrase>
            </Button>
          </div>
          <p className={styles.notice}>
            <Phrase>
              {
                'Use an IANA timezone such as America/New_York or UTC. Overnight windows and daylight-saving changes follow that timezone; the end time is exclusive.'
              }
            </Phrase>
          </p>
          <fieldset className={styles.root}>
            <legend>
              <Phrase>{'Urgent during quiet hours'}</Phrase>
            </legend>
            <p className={styles.notice}>
              <Phrase>
                {
                  'During quiet hours, device notifications and optional Discord DMs wait and arrive together when quiet hours end. Ticked items still arrive at once. Critical upkeep alerts are always sent.'
                }
              </Phrase>
            </p>
            <p className={styles.notice}>
              <Phrase>{'Inbox and device notification categories'}</Phrase>
            </p>
            <div className={styles.filters}>
              {inboxCategories.map((id) => (
                <label key={id} className={styles.check}>
                  <input
                    type="checkbox"
                    checked={(draft.quiet.urgent ?? []).includes(id)}
                    onChange={(e) => toggleUrgent('urgent', id, e.target.checked)}
                  />
                  {categoryNames[id]}
                </label>
              ))}
            </div>
            <p className={styles.notice}>
              <Phrase>{'Kinds of Discord DMs'}</Phrase>
            </p>
            <div className={styles.filters}>
              {DISCORD_DM_KINDS.map((kind) => (
                <label key={kind} className={styles.check}>
                  <input
                    type="checkbox"
                    checked={(draft.quiet.urgentDms ?? []).includes(kind)}
                    onChange={(e) => toggleUrgent('urgentDms', kind, e.target.checked)}
                  />
                  <Phrase>{discordDmLabels[kind]}</Phrase>
                </label>
              ))}
            </div>
          </fieldset>
          {invalid && <p role="alert">{invalid}</p>}
          <div className={styles.filters}>
            <Button type="submit" className="btn btn-primary min-h-11" disabled={!changed}>
              <Phrase>{'Save notification preferences'}</Phrase>
            </Button>
            <Button
              type="button"
              className="btn btn-secondary min-h-11"
              disabled={!changed}
              onClick={() => {
                setDraft(record.config);
                setInvalid('');
              }}
            >
              <Phrase>{'Discard preference changes'}</Phrase>
            </Button>
            <Button type="button" className="btn btn-secondary min-h-11" onClick={onReload}>
              <Phrase>{'Reload saved settings'}</Phrase>
            </Button>
          </div>
        </fieldset>
      </form>
    </details>
  );
}
