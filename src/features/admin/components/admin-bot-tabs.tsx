'use client';
import { useMemo, useState } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { StatusBadge } from '../../../components/ui/status-badge';
import {
  ANNOUNCEMENT_BUTTON_LIMIT,
  ANNOUNCEMENT_FILE_LIMIT,
  ANNOUNCEMENT_FILE_MAX_BYTES,
  ANNOUNCEMENT_FILE_TYPES,
  ANNOUNCEMENT_TRANSLATE_LABEL,
  BOT_MODULES,
  MAX_SETTING_CHANNELS,
  SCHEDULE_MAX_LEAD_MS,
  SCHEDULE_MIN_LEAD_MS,
  buttonLabelLength,
  currentSettingValue,
  type AnnouncementButton,
  type BotAction,
  type BotChannel,
  type BotControlView,
  type BotSettingInfo,
  type BotSettingsChange,
  type ScheduledAnnouncement,
} from '../../bot/control';
import { adminInputClass, adminFetch } from './admin-client';

/** A change sent to `/api/v2/admin/bot`, kept so it can be sent again after the step-up check. */
export type BotChange = Record<string, unknown> & { action: string };

type TabProps = {
  view: BotControlView;
  busy: string | null;
  send: (change: BotChange, key: string, done: string) => Promise<boolean>;
};

/** A job the bot took but never answered for two minutes most likely died with a restart. */
const NO_ANSWER_MS = 120_000;

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function NoDirectory() {
  return (
    <p className="text-sm text-status-warn">
      <Phrase>
        {
          'The bot has not sent its channel, role and panel list yet. It sends one a minute after it starts; update the bot if this stays empty.'
        }
      </Phrase>
    </p>
  );
}

function JobBadge({ action, now }: { action: BotAction; now: number }) {
  switch (action.status) {
    case 'done':
      return (
        <StatusBadge tone="success">
          <Phrase>{'Done'}</Phrase>
        </StatusBadge>
      );
    case 'failed':
      return (
        <StatusBadge tone="danger">
          <Phrase>{'Failed'}</Phrase>
        </StatusBadge>
      );
    case 'sent':
      return action.sentAt !== null && now - action.sentAt > NO_ANSWER_MS ? (
        <StatusBadge tone="neutral">
          <Phrase>{'No answer'}</Phrase>
        </StatusBadge>
      ) : (
        <StatusBadge tone="warning" flash>
          <Phrase>{'Running'}</Phrase>
        </StatusBadge>
      );
    default:
      return (
        <StatusBadge tone="warning">
          <Phrase>{'Queued'}</Phrase>
        </StatusBadge>
      );
  }
}

const JOB_LABELS: Record<BotAction['type'], string> = {
  'refresh-panel': 'Refresh panel',
  'refresh-all-panels': 'Refresh every panel',
  announce: 'Announcement',
  restart: 'Restart',
};

/** The newest jobs staff gave the bot, with what the bot answered. */
export function BotJobs({ view }: { view: BotControlView }) {
  const phrase = usePhrase();
  return (
    <Card as="section" className="panel grid content-start gap-4 p-5" aria-labelledby="bot-jobs-title">
      <div className="grid gap-1">
        <h2 id="bot-jobs-title" className="text-lg">
          <Phrase>{'Recent jobs'}</Phrase>
        </h2>
        <p className="text-sm text-sand-300">
          <Phrase>{'The bot picks up each job within 15 seconds and runs it once.'}</Phrase>
        </p>
      </div>
      {view.actions.length === 0 ? (
        <p className="text-sm text-sand-300">
          <Phrase>{'No jobs yet.'}</Phrase>
        </p>
      ) : (
        <ul className="grid gap-2">
          {view.actions.map((action) => (
            <li
              key={action.id}
              className="grid gap-1 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 p-3 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-sand-50">
                  {phrase(JOB_LABELS[action.type])}
                  {action.summary && <span className="font-normal text-sand-200"> · {action.summary}</span>}
                </span>
                <JobBadge action={action} now={view.checkedAt} />
              </div>
              {action.result && <p className="text-xs text-sand-300">{action.result}</p>}
              <p className="text-xs text-sand-400">
                {action.createdBy} · <LocalTime value={action.createdAt} />
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** Who paused or resumed each module and when: the last 50 changes, read from the audit log. */
export function BotPauseHistory({ view }: { view: BotControlView }) {
  const phrase = usePhrase();
  const labels = new Map<string, string>(BOT_MODULES.map((module) => [module.id, module.label]));
  return (
    <Card as="section" className="panel grid content-start gap-4 p-5" aria-labelledby="bot-pause-history-title">
      <div className="grid gap-1">
        <h2 id="bot-pause-history-title" className="text-lg">
          <Phrase>{'Pause history'}</Phrase>
        </h2>
        <p className="text-sm text-sand-300">
          <Phrase>{'The last 50 pauses and resumes, from the audit log.'}</Phrase>
        </p>
      </div>
      {view.pauseHistory.length === 0 ? (
        <p className="text-sm text-sand-300">
          <Phrase>{'No pauses or resumes in the audit log yet.'}</Phrase>
        </p>
      ) : (
        <ul className="grid gap-2" data-pause-history>
          {view.pauseHistory.map((change) => (
            <li
              key={`${change.at}:${change.module}:${change.paused}`}
              className="grid gap-1 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 p-3 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-sand-50">{phrase(labels.get(change.module) ?? change.module)}</span>
                <StatusBadge tone={change.paused ? 'warning' : 'success'}>
                  {change.paused ? <Phrase>{'Paused'}</Phrase> : <Phrase>{'Resumed'}</Phrase>}
                </StatusBadge>
              </div>
              <p className="text-xs text-sand-400">
                {change.actor ?? '—'} · <LocalTime value={change.at} />
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/**
 * Settings history (#153): every pause, resume and channel/role override changed on this page, newest first, with who
 * changed it and the old and new value. Undo puts the old value back as a new change; it is offered only while the
 * setting still has the value that change set, so it never throws away a newer change.
 */
export function BotSettingsHistory({ view, busy, send }: TabProps) {
  const phrase = usePhrase();
  const modules = new Map<string, string>(BOT_MODULES.map((module) => [module.id, module.label]));
  const settingLabels = new Map((view.guild?.settings ?? []).map((setting) => [setting.key, setting.label]));
  const channels = new Map((view.guild?.channels ?? []).map((channel) => [channel.id, `#${channel.name}`]));
  const roles = new Map((view.guild?.roles ?? []).map((role) => [role.id, `@${role.name}`]));
  const targetName = (change: BotSettingsChange) =>
    change.kind === 'module'
      ? phrase(modules.get(change.target) ?? change.target)
      : (settingLabels.get(change.target) ?? change.target);
  const valueName = (change: BotSettingsChange, value: string | null) => {
    if (change.kind === 'module') return value === 'paused' ? phrase('Paused') : phrase('Running');
    if (value === null) return phrase('Default');
    // A channel list (#57) shows every channel's name.
    return value
      .split(',')
      .map((id) => channels.get(id) ?? roles.get(id) ?? id)
      .join(', ');
  };
  return (
    <Card as="section" className="panel grid content-start gap-4 p-5" aria-labelledby="bot-settings-history-title">
      <div className="grid gap-1">
        <h2 id="bot-settings-history-title" className="text-lg">
          <Phrase>{'Settings history'}</Phrase>
        </h2>
        <p className="text-sm text-sand-300">
          <Phrase>
            {
              'Every pause, resume and channel or role change made on this page, newest first. Undo puts the old value back and adds that as a new change.'
            }
          </Phrase>
        </p>
      </div>
      {view.settingsHistory.length === 0 ? (
        <p className="text-sm text-sand-300">
          <Phrase>{'No changes yet.'}</Phrase>
        </p>
      ) : (
        <ul className="grid gap-2" data-settings-history>
          {view.settingsHistory.map((change) => {
            const current = currentSettingValue(change, view.switches, view.settings);
            const undoable = current === change.after;
            const key = `undo:${change.id}`;
            return (
              <li
                key={change.id}
                className="grid gap-1 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 p-3 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-sand-50">{targetName(change)}</span>
                  {undoable ? (
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={busy !== null}
                      onClick={() =>
                        void send(
                          { action: 'undo', id: change.id },
                          key,
                          phrase('Undone. The bot picks up the change within 15 seconds.'),
                        )
                      }
                    >
                      {busy === key ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Undo'}</Phrase>}
                    </Button>
                  ) : (
                    <span className="text-xs text-sand-400">
                      <Phrase>{'Changed again since'}</Phrase>
                    </span>
                  )}
                </div>
                <p className="text-sand-200">
                  {valueName(change, change.before)} → {valueName(change, change.after)}
                  {change.undoOf && (
                    <span className="text-sand-400">
                      {' '}
                      · <Phrase>{'Undo of an earlier change'}</Phrase>
                    </span>
                  )}
                </p>
                <p className="text-xs text-sand-400">
                  {change.actor} · <LocalTime value={change.at} />
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/** The bot's lasting panels, each with a refresh that reposts or edits it in place. */
export function BotPanels({ view, busy, send }: TabProps) {
  const phrase = usePhrase();
  const panels = view.guild?.panels ?? [];
  const queued = phrase('Queued. The bot picks it up within 15 seconds.');
  return (
    <Card as="section" className="panel grid content-start gap-4 p-5" aria-labelledby="bot-panels-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h2 id="bot-panels-title" className="text-lg">
            <Phrase>{'Panels'}</Phrase>
          </h2>
          <p className="text-sm text-sand-300">
            <Phrase>
              {
                'Refresh a panel to bring it up to date, or post it again if someone deleted it. Only panels set up in the bot appear here.'
              }
            </Phrase>
          </p>
        </div>
        {panels.length > 0 && (
          <Button
            type="button"
            variant="primary"
            disabled={busy !== null}
            onClick={() => void send({ action: 'refresh-all-panels' }, 'all-panels', queued)}
          >
            {busy === 'all-panels' ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Refresh every panel'}</Phrase>}
          </Button>
        )}
      </div>
      {!view.guild ? (
        <NoDirectory />
      ) : panels.length === 0 ? (
        <p className="text-sm text-sand-300">
          <Phrase>{'No panels are set up in the bot.'}</Phrase>
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {panels.map((label) => (
            <li
              key={label}
              className="flex items-center justify-between gap-3 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 p-3"
            >
              <span className="font-semibold text-sand-50">{capitalize(label)}</span>
              <Button
                type="button"
                disabled={busy !== null}
                aria-label={`${phrase('Refresh')}: ${label}`}
                onClick={() => void send({ action: 'refresh-panel', label }, `panel:${label}`, queued)}
              >
                {busy === `panel:${label}` ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Refresh'}</Phrase>}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function channelLabel(channel: BotChannel, channels: BotChannel[]): string {
  const parent = channel.parentId ? channels.find((candidate) => candidate.id === channel.parentId) : undefined;
  return parent ? `#${channel.name} (${parent.name})` : `#${channel.name}`;
}

/** Writes a post the bot sends as an Arrakis panel, with an optional role ping. */
export function BotAnnouncements({ view, busy, send }: TabProps) {
  const phrase = usePhrase();
  const [channelId, setChannelId] = useState('');
  const [roleId, setRoleId] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [buttons, setButtons] = useState<Array<AnnouncementButton & { key: number }>>([]);
  const [nextKey, setNextKey] = useState(0);
  const [translate, setTranslate] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [fileProblem, setFileProblem] = useState<string | null>(null);
  // #152: empty means "send now"; otherwise a `datetime-local` value, read in this browser's time zone.
  const [when, setWhen] = useState('');
  const [timeProblem, setTimeProblem] = useState<string | null>(null);
  const postAt = when ? new Date(when).getTime() : null;

  function pickTime(value: string) {
    setWhen(value);
    const at = value ? new Date(value).getTime() : null;
    const now = Date.now();
    setTimeProblem(
      at === null
        ? null
        : !Number.isFinite(at) || at < now + SCHEDULE_MIN_LEAD_MS
          ? phrase('Pick a time at least a minute from now.')
          : at > now + SCHEDULE_MAX_LEAD_MS
            ? phrase('Pick a time at most 30 days ahead.')
            : null,
    );
  }
  const bodyLimit = 3500 - buttonLabelLength(buttons, translate);
  const channels = useMemo(
    () =>
      (view.guild?.channels ?? [])
        .filter((channel) => channel.type === 'text' || channel.type === 'announcement')
        .sort((a, b) => a.position - b.position),
    [view.guild],
  );
  const roles = useMemo(
    () =>
      (view.guild?.roles ?? [])
        .filter((role) => !role.managed && role.id !== view.guild?.guildId)
        .sort((a, b) => b.position - a.position),
    [view.guild],
  );

  function addFiles(picked: FileList | null) {
    const all = [...files, ...Array.from(picked ?? [])];
    setFileProblem(
      all.length > ANNOUNCEMENT_FILE_LIMIT
        ? phrase('Up to 4 files fit on one announcement.')
        : all.some((file) => file.size > ANNOUNCEMENT_FILE_MAX_BYTES)
          ? phrase('Each file can be at most 50 MB.')
          : null,
    );
    setFiles(all.filter((file) => file.size <= ANNOUNCEMENT_FILE_MAX_BYTES).slice(0, ANNOUNCEMENT_FILE_LIMIT));
  }

  /** Uploads the chosen files and returns what the announcement names them by; null when one was refused. */
  async function upload(): Promise<Array<{ id: string; name: string }> | null> {
    const uploaded: Array<{ id: string; name: string }> = [];
    for (const file of files) {
      const form = new FormData();
      form.set('file', file);
      const answer = await adminFetch<{ id: string }>('/api/v2/admin/bot/files', form, 180_000);
      if (!answer.ok) {
        setFileProblem(phrase('error' in answer ? answer.error : 'The request failed. Try again.'));
        return null;
      }
      uploaded.push({ id: answer.data.id, name: file.name.slice(0, 80) });
    }
    return uploaded;
  }

  async function submit() {
    setFileProblem(null);
    setUploading(true);
    const uploaded = await upload();
    setUploading(false);
    if (!uploaded) return;
    const saved = await send(
      {
        action: 'announce',
        channelId,
        title,
        body,
        roleId: roleId || null,
        ...(buttons.length ? { buttons: buttons.map(({ label, url }) => ({ label, url })) } : {}),
        translate,
        ...(uploaded.length ? { files: uploaded } : {}),
        ...(postAt !== null ? { postAt } : {}),
      },
      'announce',
      postAt !== null
        ? phrase('Scheduled. The bot posts it within a minute of the time you picked.')
        : phrase('Queued. The bot posts it within 15 seconds.'),
    );
    if (saved) {
      setTitle('');
      setBody('');
      setButtons([]);
      setFiles([]);
      pickTime('');
    }
  }

  function editButton(index: number, change: Partial<AnnouncementButton>) {
    setButtons((current) => current.map((item, at) => (at === index ? { ...item, ...change } : item)));
  }

  return (
    <Card as="section" className="panel grid content-start gap-4 p-5" aria-labelledby="bot-announce-title">
      <div className="grid gap-1">
        <h2 id="bot-announce-title" className="text-lg">
          <Phrase>{'Send an announcement'}</Phrase>
        </h2>
        <p className="text-sm text-sand-300">
          <Phrase>{'The bot posts it as a panel in the channel you pick. Only the role you choose is pinged.'}</Phrase>
        </p>
      </div>
      {!view.guild ? (
        <NoDirectory />
      ) : (
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid min-w-0 grid-cols-1 gap-1 text-sm text-sand-200">
              <Phrase>{'Channel'}</Phrase>
              <select
                className={adminInputClass}
                required
                value={channelId}
                onChange={(event) => setChannelId(event.target.value)}
              >
                <option value="">{phrase('Pick a channel')}</option>
                {channels.map((channel) => (
                  <option key={channel.id} value={channel.id}>
                    {channelLabel(channel, view.guild?.channels ?? [])}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid min-w-0 grid-cols-1 gap-1 text-sm text-sand-200">
              <Phrase>{'Ping a role'}</Phrase>
              <select className={adminInputClass} value={roleId} onChange={(event) => setRoleId(event.target.value)}>
                <option value="">{phrase('No ping')}</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    @{role.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="grid gap-1 text-sm text-sand-200">
            <Phrase>{'Title'}</Phrase>
            <input
              className={adminInputClass}
              required
              maxLength={200}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label className="grid gap-1 text-sm text-sand-200">
            <Phrase>{'Message'}</Phrase>
            <textarea
              className={`${adminInputClass} min-h-40 py-2`}
              required
              maxLength={bodyLimit}
              value={body}
              onChange={(event) => setBody(event.target.value)}
            />
            <span className="text-xs text-sand-400">
              {body.length} / {bodyLimit} · <Phrase>{'Discord formatting works here.'}</Phrase>
            </span>
          </label>
          <fieldset className="grid gap-2">
            <legend className="text-sm text-sand-200">
              <Phrase>{'Pictures and videos'}</Phrase>
            </legend>
            <p className="text-xs text-sand-400">
              <Phrase>{'Optional. Up to 4 files, 50 MB each: PNG, JPG, GIF, WebP, MP4, WebM or MOV.'}</Phrase>
            </p>
            <input
              type="file"
              className={`${adminInputClass} py-2`}
              aria-label={phrase('Pictures and videos')}
              accept={ANNOUNCEMENT_FILE_TYPES}
              multiple
              disabled={uploading || files.length >= ANNOUNCEMENT_FILE_LIMIT}
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = '';
              }}
            />
            {files.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center justify-between gap-3 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 px-3 py-2 text-sm text-sand-200"
              >
                <span className="min-w-0 break-all">{file.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={uploading}
                  onClick={() => setFiles((current) => current.filter((_, at) => at !== index))}
                >
                  <Phrase>{'Remove'}</Phrase>
                </Button>
              </div>
            ))}
            {fileProblem && (
              <p role="alert" className="text-sm text-status-danger">
                {fileProblem}
              </p>
            )}
          </fieldset>
          <fieldset className="grid gap-2">
            <legend className="text-sm text-sand-200">
              <Phrase>{'Link buttons'}</Phrase>
            </legend>
            <p className="text-xs text-sand-400">
              <Phrase>
                {'Optional. Up to 5 buttons under the post that open a website. Links must start with https://.'}
              </Phrase>
            </p>
            {buttons.map((item, index) => (
              <div
                key={item.key}
                className="grid gap-2 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 p-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] sm:items-end"
              >
                <label className="grid gap-1 text-sm text-sand-200">
                  <Phrase>{'Button text'}</Phrase>
                  <input
                    className={adminInputClass}
                    required
                    maxLength={80}
                    placeholder={phrase('Submit your ideas')}
                    value={item.label}
                    onChange={(event) => editButton(index, { label: event.target.value })}
                  />
                </label>
                <label className="grid gap-1 text-sm text-sand-200">
                  <Phrase>{'Link'}</Phrase>
                  <input
                    className={adminInputClass}
                    type="url"
                    inputMode="url"
                    required
                    maxLength={512}
                    pattern="https://.+"
                    placeholder="https://"
                    value={item.url}
                    onChange={(event) => editButton(index, { url: event.target.value })}
                  />
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`${phrase('Remove button')} ${index + 1}`}
                  onClick={() => setButtons((current) => current.filter((_, at) => at !== index))}
                >
                  <Phrase>{'Remove'}</Phrase>
                </Button>
              </div>
            ))}
            <div>
              <Button
                type="button"
                variant="secondary"
                disabled={buttons.length >= ANNOUNCEMENT_BUTTON_LIMIT}
                onClick={() => {
                  setButtons((current) => [...current, { key: nextKey, label: '', url: '' }]);
                  setNextKey((key) => key + 1);
                }}
              >
                <Phrase>{'Add a link button'}</Phrase>
              </Button>
            </div>
          </fieldset>
          <label className="flex items-start gap-2 text-sm text-sand-200">
            <input
              type="checkbox"
              className="mt-1"
              checked={translate}
              onChange={(event) => setTranslate(event.target.checked)}
            />
            <span className="grid gap-0.5">
              <Phrase>{'Add a Translate button'}</Phrase>
              <span className="text-xs text-sand-400">
                <Phrase>
                  {
                    "Members who press it get a private copy in their Discord language, translated by the bot's AI model."
                  }
                </Phrase>
              </span>
            </span>
          </label>
          <label className="grid gap-1 text-sm text-sand-200">
            <Phrase>{'Post at (optional)'}</Phrase>
            <input
              className={adminInputClass}
              type="datetime-local"
              value={when}
              onChange={(event) => pickTime(event.target.value)}
            />
            <span className="text-xs text-sand-400">
              <Phrase>
                {'Your local time. Leave empty to send now, or pick a time from a minute to 30 days ahead.'}
              </Phrase>
            </span>
          </label>
          <AnnouncementPreview
            channel={channels.find((channel) => channel.id === channelId)?.name ?? null}
            role={roles.find((role) => role.id === roleId)?.name ?? null}
            title={title}
            body={body}
            buttons={buttons}
            translate={translate}
            postAt={postAt}
            timeProblem={timeProblem}
          />
          <div>
            <Button type="submit" variant="primary" disabled={uploading || busy !== null || !channelId}>
              {busy === 'announce' ? (
                <Phrase>{'Saving…'}</Phrase>
              ) : postAt !== null ? (
                <Phrase>{'Schedule announcement'}</Phrase>
              ) : (
                <Phrase>{'Send announcement'}</Phrase>
              )}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}

/**
 * A plain picture of the post the bot will send (#152): the ping line, the title as the card heading, the message, the
 * link buttons and the Translate button. Discord formatting is shown as typed, not rendered.
 */
export function AnnouncementPreview({
  channel,
  role,
  title,
  body,
  buttons,
  translate,
  postAt,
  timeProblem,
}: {
  channel: string | null;
  role: string | null;
  title: string;
  body: string;
  buttons: AnnouncementButton[];
  translate: boolean;
  postAt: number | null;
  /** Why the picked time cannot be used, checked when it was picked; the server checks again on save. */
  timeProblem: string | null;
}) {
  const phrase = usePhrase();
  return (
    <section
      className="grid gap-2 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 p-3 text-sm"
      aria-label={phrase('Preview')}
      data-announcement-preview
    >
      <p className="text-xs uppercase tracking-wide text-sand-400">
        <Phrase>{'Preview'}</Phrase>
        {channel ? ` · #${channel}` : ''}
        {postAt !== null && Number.isFinite(postAt) ? (
          <>
            {' · '}
            <LocalTime value={new Date(postAt).toISOString()} />
          </>
        ) : null}
      </p>
      {timeProblem && <p className="text-sm text-status-warn">{timeProblem}</p>}
      {role && <p className="text-sand-300">@{role}</p>}
      <p className="font-semibold text-sand-50">{title || phrase('Title')}</p>
      <p className="whitespace-pre-wrap break-words text-sand-200">{body || phrase('Message')}</p>
      {(buttons.length > 0 || translate) && (
        <div className="flex flex-wrap gap-2">
          {buttons.map((button, index) => (
            <span key={index} className="rounded-[6px] border border-sand-200/20 px-2 py-1 text-xs text-sand-100">
              {button.label || phrase('Button text')}
            </span>
          ))}
          {translate && (
            <span className="rounded-[6px] border border-sand-200/20 px-2 py-1 text-xs text-sand-100">
              {ANNOUNCEMENT_TRANSLATE_LABEL}
            </span>
          )}
        </div>
      )}
    </section>
  );
}

function ScheduleBadge({ entry }: { entry: ScheduledAnnouncement }) {
  switch (entry.status) {
    case 'scheduled':
      return (
        <StatusBadge tone="warning">
          <Phrase>{'Scheduled'}</Phrase>
        </StatusBadge>
      );
    case 'posting':
    case 'queued':
      return (
        <StatusBadge tone="success">
          <Phrase>{'Sent to the bot'}</Phrase>
        </StatusBadge>
      );
    case 'failed':
      return (
        <StatusBadge tone="danger">
          <Phrase>{'Failed'}</Phrase>
        </StatusBadge>
      );
    default:
      return (
        <StatusBadge tone="neutral">
          <Phrase>{'Cancelled'}</Phrase>
        </StatusBadge>
      );
  }
}

/**
 * Scheduled announcements (#152): waiting ones soonest first with their time, channel and a Cancel button, then those
 * finished in the last seven days. Once handed to the bot, the job appears under Recent jobs with the bot's answer.
 */
export function BotScheduledAnnouncements({ view, busy, send }: TabProps) {
  const phrase = usePhrase();
  return (
    <Card as="section" className="panel grid content-start gap-4 p-5" aria-labelledby="bot-scheduled-title">
      <div className="grid gap-1">
        <h2 id="bot-scheduled-title" className="text-lg">
          <Phrase>{'Scheduled announcements'}</Phrase>
        </h2>
        <p className="text-sm text-sand-300">
          <Phrase>
            {'Each one is sent to the bot at its time and posted within a minute. Cancel it any time before then.'}
          </Phrase>
        </p>
      </div>
      {view.scheduledAnnouncements.length === 0 ? (
        <p className="text-sm text-sand-300">
          <Phrase>{'Nothing scheduled.'}</Phrase>
        </p>
      ) : (
        <ul className="grid gap-2" data-scheduled-announcements>
          {view.scheduledAnnouncements.map((entry) => {
            const key = `cancel:${entry.id}`;
            return (
              <li
                key={entry.id}
                className="grid gap-1 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 p-3 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-sand-50">{entry.summary}</span>
                  <ScheduleBadge entry={entry} />
                </div>
                <span className="text-sand-300">
                  <LocalTime value={new Date(entry.postAt).toISOString()} />
                </span>
                {entry.status === 'failed' && entry.result && <span className="text-status-warn">{entry.result}</span>}
                {entry.status === 'scheduled' && (
                  <div>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={busy !== null}
                      onClick={() =>
                        void send(
                          { action: 'cancel-announcement', id: entry.id },
                          key,
                          phrase('Cancelled. It will not be posted.'),
                        )
                      }
                    >
                      {busy === key ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Cancel'}</Phrase>}
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function SettingRow({
  setting,
  view,
  busy,
  send,
}: TabProps & {
  setting: BotSettingInfo;
}) {
  const phrase = usePhrase();
  const guild = view.guild;
  const override = view.settings.values[setting.key] ?? '';
  const options = useMemo(() => {
    if (!guild) return [];
    if (setting.kind === 'role')
      return guild.roles
        .filter((role) => !role.managed && !role.elevated && role.id !== guild.guildId)
        .sort((a, b) => b.position - a.position)
        .map((role) => ({ id: role.id, label: `@${role.name}` }));
    return guild.channels
      .filter((channel) => (setting.kind === 'category' ? channel.type === 'category' : channel.type !== 'category'))
      .sort((a, b) => a.position - b.position)
      .map((channel) => ({
        id: channel.id,
        label: setting.kind === 'category' ? channel.name : channelLabel(channel, guild.channels),
      }));
  }, [guild, setting.kind]);
  const current = setting.value
    ? (options.find((option) => option.id === setting.value)?.label ?? setting.value)
    : null;

  return (
    <li className="grid gap-2 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
      <div className="grid min-w-0 gap-1">
        <span className="font-semibold text-sand-50">{setting.label}</span>
        <span className="truncate font-mono text-xs text-sand-400">{setting.key}</span>
        <span className="text-xs text-sand-300">
          <Phrase>{'In use now:'}</Phrase> {current ?? phrase('Not set')}
        </span>
      </div>
      <select
        className={adminInputClass}
        aria-label={setting.label}
        disabled={busy !== null}
        value={override}
        onChange={(event) =>
          void send(
            {
              action: 'setting',
              key: setting.key,
              value: event.target.value || null,
              revision: view.settings.revision,
            },
            `setting:${setting.key}`,
            phrase('Saved. Restart the bot to use it.'),
          )
        }
      >
        <option value="">{phrase('Default (bot environment)')}</option>
        {override && !options.some((option) => option.id === override) && <option value={override}>{override}</option>}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </li>
  );
}

/**
 * A list of channels (#57), such as the chatbot channels: the saved picks as removable chips and a picker that adds
 * one more. No picks means the bot environment value applies; removing the last pick goes back to it. Each change is
 * saved as the whole list, so the revision check still catches two people editing at once.
 */
function ChannelListSettingRow({
  setting,
  view,
  busy,
  send,
}: TabProps & {
  setting: BotSettingInfo;
}) {
  const phrase = usePhrase();
  const guild = view.guild;
  const override = view.settings.values[setting.key] ?? '';
  const picked = useMemo(() => (override ? override.split(',') : []), [override]);
  const labels = useMemo(
    () =>
      new Map(
        (guild?.channels ?? [])
          .filter((channel) => channel.type !== 'category')
          .map((channel) => [channel.id, channelLabel(channel, guild?.channels ?? [])]),
      ),
    [guild],
  );
  const options = useMemo(
    () =>
      (guild?.channels ?? [])
        .filter((channel) => channel.type !== 'category' && !picked.includes(channel.id))
        .sort((a, b) => a.position - b.position),
    [guild, picked],
  );
  const current = setting.value
    ? setting.value
        .split(',')
        .map((id) => labels.get(id) ?? id)
        .join(', ')
    : null;
  const save = (ids: string[]) =>
    void send(
      {
        action: 'setting',
        key: setting.key,
        value: ids.length > 0 ? ids.join(',') : null,
        revision: view.settings.revision,
      },
      `setting:${setting.key}`,
      phrase('Saved. Restart the bot to use it.'),
    );

  return (
    <li className="grid gap-2 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-start">
      <div className="grid min-w-0 gap-1">
        <span className="font-semibold text-sand-50">{setting.label}</span>
        <span className="truncate font-mono text-xs text-sand-400">{setting.key}</span>
        <span className="text-xs text-sand-300">
          <Phrase>{'In use now:'}</Phrase> {current ?? phrase('Not set')}
        </span>
      </div>
      <div className="grid gap-2">
        {picked.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label={setting.label}>
            {picked.map((id) => (
              <li
                key={id}
                className="flex items-center gap-1 rounded-full border border-sand-200/15 px-2 py-0.5 text-sm"
              >
                <span>{labels.get(id) ?? id}</span>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy !== null}
                  aria-label={`${phrase('Remove')} ${labels.get(id) ?? id}`}
                  onClick={() => save(picked.filter((pick) => pick !== id))}
                >
                  ×
                </Button>
              </li>
            ))}
          </ul>
        )}
        <select
          className={adminInputClass}
          aria-label={`${setting.label}: ${phrase('Add a channel')}`}
          disabled={busy !== null || picked.length >= MAX_SETTING_CHANNELS}
          value=""
          onChange={(event) => {
            if (event.target.value) save([...picked, event.target.value]);
          }}
        >
          <option value="">{picked.length > 0 ? phrase('Add a channel') : phrase('Default (bot environment)')}</option>
          {options.map((channel) => (
            <option key={channel.id} value={channel.id}>
              {labels.get(channel.id) ?? channel.name}
            </option>
          ))}
        </select>
        {picked.length > 0 && (
          <div>
            <Button type="button" variant="ghost" disabled={busy !== null} onClick={() => save([])}>
              <Phrase>{'Use the default'}</Phrase>
            </Button>
          </div>
        )}
      </div>
    </li>
  );
}

/** Download the saved picks as a file, or apply a file from another server or an earlier day (#172). */
function SettingsTransfer({ view, busy, send }: TabProps) {
  const phrase = usePhrase();
  const [problem, setProblem] = useState('');

  function download() {
    const file = new Blob([`${JSON.stringify({ botSettings: 1, values: view.settings.values }, null, 2)}\n`], {
      type: 'application/json',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'arrakis-bot-settings.json';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function load(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    setProblem('');
    if (!file) return;
    let values: unknown;
    try {
      const parsed: unknown = file.size <= 65_536 ? JSON.parse(await file.text()) : null;
      values = parsed && typeof parsed === 'object' ? (parsed as { values?: unknown }).values : null;
    } catch {
      values = null;
    }
    if (!values || typeof values !== 'object' || Array.isArray(values) || Object.keys(values).length === 0) {
      setProblem(phrase('That file holds no bot settings.'));
      return;
    }
    await send(
      { action: 'import-settings', values, revision: view.settings.revision },
      'import-settings',
      phrase('Saved. Restart the bot to use it.'),
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <Button type="button" variant="ghost" disabled={busy !== null} onClick={download}>
        <Phrase>{'Export settings'}</Phrase>
      </Button>
      <label className="grid gap-1 text-sand-200">
        <Phrase>{'Import settings'}</Phrase>
        <input
          type="file"
          accept="application/json,.json"
          disabled={busy !== null}
          onChange={(event) => void load(event.currentTarget)}
          className="text-xs text-sand-300"
        />
      </label>
      {problem && (
        <p role="alert" className="text-status-danger">
          {problem}
        </p>
      )}
    </div>
  );
}

/** Channel and role pickers for the bot's settings. Saved choices replace the env values when the bot next starts. */
export function BotSettings({ view, busy, send }: TabProps) {
  const phrase = usePhrase();
  const [filter, setFilter] = useState('');
  const groups = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    const grouped = new Map<string, BotSettingInfo[]>();
    for (const setting of view.guild?.settings ?? []) {
      if (
        needle &&
        !setting.label.toLowerCase().includes(needle) &&
        !setting.key.toLowerCase().includes(needle) &&
        !setting.group.toLowerCase().includes(needle)
      )
        continue;
      const list = grouped.get(setting.group) ?? [];
      list.push(setting);
      grouped.set(setting.group, list);
    }
    return [...grouped.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [view.guild, filter]);
  const applied = view.report?.settings?.appliedRevision ?? null;
  const needsRestart = applied !== null && applied !== view.settings.revision;
  const changed = Object.keys(view.settings.values).length;

  return (
    <div className="grid gap-4">
      <Card as="section" className="panel grid content-start gap-3 p-5" aria-labelledby="bot-settings-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h2 id="bot-settings-title" className="text-lg">
              <Phrase>{'Channels and roles'}</Phrase>
            </h2>
            <p className="text-sm text-sand-300">
              <Phrase>
                {
                  'Pick where the bot posts and which roles it uses. Your picks replace the values in the bot environment the next time the bot starts. Pick Default to go back to the environment value.'
                }
              </Phrase>
            </p>
          </div>
          {view.canRestart && (
            <Button
              type="button"
              variant={needsRestart ? 'primary' : 'ghost'}
              disabled={busy !== null}
              onClick={() =>
                void send({ action: 'restart' }, 'restart', phrase('Queued. The bot restarts within 15 seconds.'))
              }
            >
              {busy === 'restart' ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Restart the bot'}</Phrase>}
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {needsRestart ? (
            <StatusBadge tone="warning">
              <Phrase>{'Restart needed'}</Phrase>
            </StatusBadge>
          ) : applied !== null ? (
            <StatusBadge tone="success">
              <Phrase>{'In use'}</Phrase>
            </StatusBadge>
          ) : null}
          <span className="text-sand-300">
            {changed} <Phrase>{'changed from the environment'}</Phrase>
          </span>
          {needsRestart && !view.canRestart && (
            <span className="text-sand-300">
              <Phrase>{'Ask the owner to restart the bot.'}</Phrase>
            </span>
          )}
        </div>
        {view.report !== null && view.report.settings === null && (
          <p className="text-sm text-status-warn">
            <Phrase>{'This bot version does not read these settings yet. Update the bot to use them.'}</Phrase>
          </p>
        )}
        {view.guild && <SettingsTransfer view={view} busy={busy} send={send} />}
        {view.guild && (
          <label className="grid gap-1 text-sm text-sand-200 sm:max-w-sm">
            <Phrase>{'Filter'}</Phrase>
            <input className={adminInputClass} value={filter} onChange={(event) => setFilter(event.target.value)} />
          </label>
        )}
      </Card>
      {!view.guild ? (
        <Card as="section" className="panel p-5">
          <NoDirectory />
        </Card>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          {groups.map(([group, settings]) => (
            <Card key={group} as="section" className="panel grid content-start gap-3 p-5">
              <h3 className="text-base text-sand-50">{group}</h3>
              <ul className="grid gap-2">
                {settings.map((setting) =>
                  setting.kind === 'channels' ? (
                    <ChannelListSettingRow key={setting.key} setting={setting} view={view} busy={busy} send={send} />
                  ) : (
                    <SettingRow key={setting.key} setting={setting} view={view} busy={busy} send={send} />
                  ),
                )}
              </ul>
            </Card>
          ))}
          {groups.length === 0 && (
            <p className="text-sm text-sand-300">
              <Phrase>{'No settings match.'}</Phrase>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
