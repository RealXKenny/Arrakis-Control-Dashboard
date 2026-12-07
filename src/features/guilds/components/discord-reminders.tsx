'use client';
import { Phrase } from '../../../lib/i18n/context';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { guildRequest } from '../client-api';

type Settings = {
  enabled: boolean;
  minutes: number[];
  delivery: 'dm' | 'channel';
  channelId: string | null;
  changes: boolean;
  polls: boolean;
};
type View = { canEdit: boolean; botConfigured: boolean; settings: Settings };

const inputClass = 'w-full border border-sand-200/20 bg-obsidian-900 px-3 py-2 text-sm text-sand-50';
const describe = (minutes: number) =>
  minutes % 60 === 0 ? `${minutes / 60} ${minutes === 60 ? 'hour' : 'hours'}` : `${minutes} minutes`;

/** #29: the guild leader's Discord reminder settings for operations and polls; members see what is on. */
export function DiscordReminders({ guildId }: { guildId: string }) {
  const url = `/api/v2/guilds/${encodeURIComponent(guildId)}/discord-reminders`;
  const [view, setView] = useState<View | null>(null);
  const [draft, setDraft] = useState<Settings | null>(null);
  const [times, setTimes] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    guildRequest(url, undefined, controller.signal)
      .then((data: View) => {
        setView(data);
        setDraft(data.settings);
        setTimes(data.settings.minutes.join(', '));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [url]);

  if (!view || !draft) return null;
  const { settings } = view;
  const summary = settings.enabled
    ? `On: ${settings.minutes.map(describe).join(' and ')} before each operation, ${
        settings.delivery === 'dm' ? 'by Discord DM to everyone signed up' : 'posted in the guild’s Discord channel'
      }${settings.changes ? ', plus time, meeting point and cancellation changes' : ''}${
        settings.polls ? ', plus poll openings and closings' : ''
      }.`
    : 'Off. The guild leader can turn on Discord reminders for operations.';

  async function save() {
    if (!draft) return;
    const minutes = times
      .split(',')
      .map((part) => Number(part.trim()))
      .filter((value) => Number.isFinite(value) && value > 0);
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const data = (await guildRequest(url, {
        ...draft,
        minutes,
        channelId: draft.delivery === 'channel' ? draft.channelId?.trim() || null : null,
        polls: draft.delivery === 'channel' && draft.polls,
      })) as { settings: Settings };
      setView({ ...view!, settings: data.settings });
      setDraft(data.settings);
      setTimes(data.settings.minutes.join(', '));
      setMessage('Discord reminders saved.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Discord reminders could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="mt-4 rounded-xl border border-sand-200/10 p-4">
      <summary className="cursor-pointer text-sm text-sand-200">
        <Phrase>{'Discord reminders'}</Phrase>
      </summary>
      <p className="mt-2 text-sm text-sand-400">{summary}</p>
      {!view.botConfigured && (
        <p className="mt-2 text-sm text-status-warn">
          <Phrase>
            {'The Arrakis bot is not connected to this dashboard (no BOT_API_TOKEN), so nothing is sent yet.'}
          </Phrase>
        </p>
      )}
      {view.canEdit && (
        <form
          className="mt-3 grid gap-3 text-sm"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <label className="flex items-center gap-2 text-sand-200">
            <input
              type="checkbox"
              checked={draft.enabled}
              onChange={(event) => setDraft({ ...draft, enabled: event.target.checked })}
            />
            <Phrase>{'Send Discord reminders for this guild’s operations'}</Phrase>
          </label>
          <label className="grid gap-1 text-sand-300">
            <Phrase>{'Minutes before the start (up to three, for example 60, 10)'}</Phrase>
            <input className={inputClass} value={times} onChange={(event) => setTimes(event.target.value)} />
          </label>
          <fieldset className="grid gap-1 text-sand-300">
            <legend>
              <Phrase>{'Where'}</Phrase>
            </legend>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name={`delivery-${guildId}`}
                checked={draft.delivery === 'dm'}
                onChange={() => setDraft({ ...draft, delivery: 'dm' })}
              />
              <Phrase>{'Direct message to each member signed up'}</Phrase>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name={`delivery-${guildId}`}
                checked={draft.delivery === 'channel'}
                onChange={() => setDraft({ ...draft, delivery: 'channel' })}
              />
              <Phrase>{'Post in a Discord channel and mention the sign-ups'}</Phrase>
            </label>
          </fieldset>
          {draft.delivery === 'channel' && (
            <label className="grid gap-1 text-sand-300">
              <Phrase>{'Discord channel ID (right-click the channel, Copy Channel ID)'}</Phrase>
              <input
                className={inputClass}
                inputMode="numeric"
                value={draft.channelId ?? ''}
                onChange={(event) => setDraft({ ...draft, channelId: event.target.value })}
              />
            </label>
          )}
          <label className="flex items-center gap-2 text-sand-200">
            <input
              type="checkbox"
              checked={draft.changes}
              onChange={(event) => setDraft({ ...draft, changes: event.target.checked })}
            />
            <Phrase>{'Tell sign-ups when the time or meeting point changes, or the operation is cancelled'}</Phrase>
          </label>
          {draft.delivery === 'channel' && (
            <label className="flex items-center gap-2 text-sand-200">
              <input
                type="checkbox"
                checked={draft.polls}
                onChange={(event) => setDraft({ ...draft, polls: event.target.checked })}
              />
              <Phrase>{'Announce when a guild poll opens and closes'}</Phrase>
            </label>
          )}
          <div>
            <Button type="submit" variant="primary" disabled={busy}>
              <Phrase>{'Save Discord reminders'}</Phrase>
            </Button>
          </div>
        </form>
      )}
      {message && (
        <p role="status" className="mt-2 text-sm text-ibad-300">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-status-danger">
          {error}
        </p>
      )}
    </details>
  );
}
