import '../../../lib/assert-server';
import { z } from 'zod';
import { json } from '../../../server/http';
import { AppError } from '../../../lib/errors';
import { readAuditEvents, recordAudit, type StoredAuditEvent } from '../../../lib/security/audit';
import { readBotHeartbeat } from '../../server-status/server/bot-heartbeat';
import { readBotStats } from '../../bot/server/bot-stats-store';
import {
  ANNOUNCEMENT_BUTTON_LIMIT,
  ANNOUNCEMENT_FILE_ID,
  ANNOUNCEMENT_FILE_LIMIT,
  BOT_MODULE_IDS,
  MAX_SETTING_CHANNELS,
  PAUSE_HISTORY_LIMIT,
  SCHEDULE_MAX_LEAD_MS,
  SCHEDULE_MIN_LEAD_MS,
  buttonLabelLength,
  currentSettingValue,
  isBotModuleId,
  type BotControlView,
  type BotGuildDirectory,
  type BotPauseChange,
  type BotSettingsChange,
  type ScheduledAnnouncement,
} from '../../bot/control';
import {
  cancelScheduledAnnouncement,
  readScheduledAnnouncements,
  scheduleAnnouncement,
} from '../../bot/server/scheduled-announcements';
import { announcementFileSize } from '../../bot/server/announcement-files';
import { findSettingsChange, readSettingsHistory, recordSettingsChange } from '../../bot/server/settings-history';
import { createLogger } from '../../../lib/logger';
import {
  SETTING_KEY,
  SETTING_VALUE,
  queueBotAction,
  readBotActions,
  readBotControlReport,
  readBotGuild,
  readBotSettings,
  readBotSwitches,
  setBotModulePaused,
  setBotSetting,
} from '../../bot/server/control-store';
import type { StaffLevel } from '../../staff/model';
import { requireAdminPageApi } from './authorization';
import { readJson } from './http';
import { requireStepUp } from './step-up';

const snowflake = z.string().regex(/^\d{17,20}$/);
const revision = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
type ModuleId = (typeof BOT_MODULE_IDS)[number];

/** A Discord link button: Discord allows 80 characters of label and 512 of URL. Only plain https links. */
const linkButton = z
  .object({
    label: z.string().trim().min(1).max(80),
    url: z
      .string()
      .trim()
      .max(512)
      .refine((value) => {
        if (!URL.canParse(value)) return false;
        const url = new URL(value);
        return url.protocol === 'https:' && url.hostname !== '' && url.username === '' && url.password === '';
      }, 'Use a full https:// link.'),
  })
  .strict();

const actionSchema = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('module'),
      module: z.enum(BOT_MODULE_IDS as [ModuleId, ...ModuleId[]]),
      paused: z.boolean(),
      revision,
    })
    .strict(),
  z.object({ action: z.literal('refresh-panel'), label: z.string().trim().min(1).max(60) }).strict(),
  z.object({ action: z.literal('refresh-all-panels') }).strict(),
  z
    .object({
      action: z.literal('announce'),
      channelId: snowflake,
      title: z.string().trim().min(1).max(200),
      body: z.string().trim().min(1).max(3500),
      roleId: snowflake.nullable(),
      /** Up to five link buttons under the post (one Discord row). Older pages send none. */
      buttons: z.array(linkButton).max(ANNOUNCEMENT_BUTTON_LIMIT).optional(),
      /** The bot's Translate button (private AI translation for members). On unless false; older pages send none. */
      translate: z.boolean().optional(),
      /** Pictures and videos already uploaded to `/api/v2/admin/bot/files`, with the name to describe each. */
      files: z
        .array(z.object({ id: z.string().regex(ANNOUNCEMENT_FILE_ID), name: z.string().max(80) }).strict())
        .max(ANNOUNCEMENT_FILE_LIMIT)
        .optional(),
      /**
       * When to post it (#152), epoch milliseconds. Absent or null posts now. The time is checked against the server
       * clock in `apply`: at least SCHEDULE_MIN_LEAD_MS and at most SCHEDULE_MAX_LEAD_MS ahead.
       */
      postAt: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER).nullable().optional(),
    })
    .strict()
    // Discord counts button labels toward the card's text limit, so they share the message's 3,500 characters.
    .refine((input) => input.body.length + buttonLabelLength(input.buttons ?? [], input.translate !== false) <= 3500, {
      message: 'The message and button text are too long together.',
    }),
  z
    .object({
      action: z.literal('setting'),
      key: z.string().regex(SETTING_KEY),
      value: z.string().regex(SETTING_VALUE).nullable(),
      revision,
    })
    .strict(),
  z.object({ action: z.literal('restart') }).strict(),
  /** Apply an exported settings file (#172): every entry is checked before the first one is saved. */
  z
    .object({
      action: z.literal('import-settings'),
      values: z
        .record(z.string().regex(SETTING_KEY), z.string().regex(SETTING_VALUE))
        .refine((values) => Object.keys(values).length <= 200),
      revision,
    })
    .strict(),
  /** Cancel a scheduled announcement that is still waiting (#152). */
  z.object({ action: z.literal('cancel-announcement'), id: z.string().uuid() }).strict(),
  /** Undo one change from the settings history (#153): applies its old value as a new change. */
  z.object({ action: z.literal('undo'), id: z.string().uuid() }).strict(),
]);

const log = createLogger('ADMIN');

type AdminBotAction = z.infer<typeof actionSchema>;

const SENDABLE = new Set(['text', 'announcement']);

/** Module pauses and resumes from the audit log (`admin.bot_module`), newest first. */
async function readPauseHistory(): Promise<BotPauseChange[]> {
  const events: StoredAuditEvent[] = await readAuditEvents('admin.bot_module', PAUSE_HISTORY_LIMIT).catch(() => []);
  return events.flatMap((event) => {
    const at = Date.parse(event.at);
    const id = event.data?.module;
    const paused = event.data?.paused;
    if (!Number.isFinite(at) || !isBotModuleId(id) || typeof paused !== 'boolean') return [];
    return [{ at, module: id, paused, actor: event.actor ?? null }];
  });
}

async function view(level: StaffLevel): Promise<BotControlView> {
  const [
    switches,
    report,
    guild,
    actions,
    settings,
    heartbeat,
    pauseHistory,
    settingsHistory,
    scheduledAnnouncements,
    stats,
  ] = await Promise.all([
    readBotSwitches(),
    readBotControlReport(),
    readBotGuild(),
    readBotActions(),
    readBotSettings(),
    readBotHeartbeat().catch(() => null),
    readPauseHistory(),
    // The history is extra: when it cannot be read the page still works, with an empty history.
    readSettingsHistory().catch((error: unknown) => {
      log.warn('Bot settings history could not be read', error);
      return [] as BotSettingsChange[];
    }),
    // Same for the schedule: the rest of the page keeps working when it cannot be read.
    readScheduledAnnouncements().catch((error: unknown) => {
      log.warn('Scheduled announcements could not be read', error);
      return [] as ScheduledAnnouncement[];
    }),
    // Command usage (#142) comes from the bot's stats feed; unreadable stats only leave its card empty.
    readBotStats().catch(() => null),
  ]);
  return {
    switches,
    pauseHistory,
    settingsHistory,
    scheduledAnnouncements,
    report,
    guild,
    actions: actions.slice(-20).reverse(),
    settings,
    canRestart: level === 'owner',
    heartbeat,
    commandUsage: stats?.commandUsage ? { ...stats.commandUsage, receivedAt: stats.receivedAt } : null,
    checkedAt: Date.now(),
  };
}

function needGuild(guild: BotGuildDirectory | null): BotGuildDirectory {
  if (!guild)
    throw new AppError(
      'The bot has not sent its channels and roles yet. Update the bot, then try again in a few minutes.',
      409,
      'BOT_DIRECTORY_MISSING',
      true,
    );
  return guild;
}

/** Checks the change against the bot's last reported server, then saves or queues it. Returns audit details. */
async function apply(input: AdminBotAction, actor: string, level: StaffLevel): Promise<Record<string, unknown>> {
  switch (input.action) {
    case 'module': {
      const switches = await readBotSwitches();
      const before = switches.paused.includes(input.module) ? 'paused' : 'running';
      await setBotModulePaused({
        module: input.module,
        paused: input.paused,
        expectedRevision: input.revision,
        actor,
      });
      // The save only succeeds when `input.revision` is the revision read above, so `before` is the value it replaced.
      await recordChange({
        kind: 'module',
        target: input.module,
        before,
        after: input.paused ? 'paused' : 'running',
        actor,
      });
      return { module: input.module, paused: input.paused };
    }
    case 'refresh-panel': {
      const guild = needGuild(await readBotGuild());
      if (!guild.panels.includes(input.label))
        throw new AppError('The bot does not keep that panel any more. Reload the page.', 404, 'UNKNOWN_PANEL', true);
      await queueBotAction({
        type: 'refresh-panel',
        params: { label: input.label },
        summary: input.label,
        actor,
      });
      return { panel: input.label };
    }
    case 'refresh-all-panels':
      await queueBotAction({ type: 'refresh-all-panels', params: {}, summary: 'Every panel', actor });
      return {};
    case 'announce': {
      const guild = needGuild(await readBotGuild());
      const channel = guild.channels.find((item) => item.id === input.channelId);
      if (!channel || !SENDABLE.has(channel.type))
        throw new AppError('Pick a text or announcement channel the bot can see.', 400, 'UNKNOWN_CHANNEL', true);
      if (input.roleId !== null) {
        const role = guild.roles.find((item) => item.id === input.roleId);
        // @everyone shares the server's id; it is never pinged from here.
        if (!role || role.managed || role.id === guild.guildId)
          throw new AppError('Pick a role the bot can ping, or none.', 400, 'UNKNOWN_ROLE', true);
      }
      for (const file of input.files ?? [])
        if ((await announcementFileSize(file.id)) === null)
          throw new AppError('A file is no longer there. Add it again.', 400, 'MISSING_FILE', true);
      const params = {
        channelId: input.channelId,
        title: input.title,
        body: input.body,
        ...(input.roleId ? { roleId: input.roleId } : {}),
        // Job params are strings only, so the buttons travel as one JSON array; bots before 2.0.32 ignore it.
        ...(input.buttons?.length ? { buttons: JSON.stringify(input.buttons) } : {}),
        // The bot adds its Translate button unless told `off`, so only the opt-out travels.
        ...(input.translate === false ? { translate: 'off' } : {}),
        ...(input.files?.length ? { files: JSON.stringify(input.files) } : {}),
      };
      const summary = `${input.title} → #${channel.name}`;
      const details = {
        channel: input.channelId,
        role: input.roleId ?? 'none',
        buttons: input.buttons?.length ?? 0,
        translate: input.translate !== false,
        files: input.files?.length ?? 0,
      };
      if (input.postAt !== undefined && input.postAt !== null) {
        // Scheduled (#152): the same params wait in the schedule and become this job at `postAt`.
        const now = Date.now();
        if (input.postAt < now + SCHEDULE_MIN_LEAD_MS || input.postAt > now + SCHEDULE_MAX_LEAD_MS)
          throw new AppError(
            'Pick a time at least a minute from now and at most 30 days ahead, or send it now.',
            400,
            'BAD_SCHEDULE_TIME',
            true,
          );
        const scheduled = await scheduleAnnouncement({ params, summary, postAt: input.postAt, actor, now });
        return { ...details, scheduled: scheduled.id, postAt: new Date(input.postAt).toISOString() };
      }
      await queueBotAction({ type: 'announce', params, summary, actor });
      return details;
    }
    case 'cancel-announcement':
      await cancelScheduledAnnouncement(input.id);
      return { scheduled: input.id };
    case 'setting': {
      const guild = needGuild(await readBotGuild());
      checkSettingTarget(guild, input.key, input.value);
      const before = (await readBotSettings()).values[input.key] ?? null;
      await setBotSetting({ key: input.key, value: input.value, expectedRevision: input.revision, actor });
      await recordChange({ kind: 'setting', target: input.key, before, after: input.value, actor });
      return { key: input.key, value: input.value ?? 'default' };
    }
    case 'restart':
      if (level !== 'owner') throw new AppError('Only an owner can restart the bot.', 403, 'OWNER_REQUIRED', true);
      await queueBotAction({ type: 'restart', params: {}, summary: 'Restart the bot', actor });
      return {};
    case 'undo':
      return undo(input.id, actor);
    case 'import-settings': {
      const guild = needGuild(await readBotGuild());
      const entries = Object.entries(input.values);
      for (const [key, value] of entries) checkSettingTarget(guild, key, value);
      let expectedRevision = input.revision;
      let changed = 0;
      for (const [key, value] of entries) {
        const current = await readBotSettings();
        const before = current.values[key] ?? null;
        if (before === value) continue;
        await setBotSetting({ key, value, expectedRevision, actor });
        await recordChange({ kind: 'setting', target: key, before, after: value, actor });
        expectedRevision = (await readBotSettings()).revision;
        changed++;
      }
      return { imported: entries.length, changed };
    }
  }
}

/**
 * Throws unless `value` is a channel or role the bot reported for setting `key` (null, the environment default, is
 * always allowed). A list setting takes up to 25 distinct channels separated by commas. A role setting never accepts @everyone, managed roles or roles with moderation or admin power.
 */
function checkSettingTarget(guild: BotGuildDirectory, key: string, value: string | null): void {
  const setting = guild.settings.find((item) => item.key === key);
  if (!setting) throw new AppError('The bot does not read that setting.', 404, 'UNKNOWN_SETTING', true);
  if (value === null) return;
  // A list setting (#57) takes distinct, non-category channels; every other setting takes exactly one id.
  const ids = setting.kind === 'channels' ? value.split(',') : [value];
  const isChannel = (id: string, category: boolean) =>
    guild.channels.some((channel) => channel.id === id && category === (channel.type === 'category'));
  const ok =
    setting.kind === 'role'
      ? ids.length === 1 &&
        guild.roles.some((role) => role.id === value && role.id !== guild.guildId && !role.managed && !role.elevated)
      : setting.kind === 'channels'
        ? ids.length <= MAX_SETTING_CHANNELS &&
          new Set(ids).size === ids.length &&
          ids.every((id) => isChannel(id, false))
        : ids.length === 1 && isChannel(value, setting.kind === 'category');
  if (!ok)
    throw new AppError(
      setting.kind === 'role' ? 'Pick a role from the list.' : 'Pick a channel from the list.',
      400,
      'UNKNOWN_TARGET',
      true,
    );
}

/**
 * Adds a saved change to the settings history. Skips changes that changed nothing (pausing a paused module). When the
 * history write fails the change itself is already saved and audited, so this reports the failure instead of
 * pretending the change did not happen.
 */
async function recordChange(input: Omit<BotSettingsChange, 'id' | 'at' | 'undoOf'> & { undoOf?: string }) {
  if (input.before === input.after) return;
  try {
    await recordSettingsChange(input);
  } catch (error) {
    log.error('Bot setting saved, but its history entry could not be written', error);
    throw new AppError(
      'Saved, but the change could not be added to the settings history. It is still in the audit log.',
      500,
      'HISTORY_WRITE_FAILED',
      true,
    );
  }
}

/**
 * Undo one change (#153): put back the value it replaced, as a new change in the history. Refused when the setting
 * has changed again since (undo the newer change first), so an undo never silently throws away someone's later work.
 * A setting's old channel or role must still be one the bot reports.
 */
async function undo(id: string, actor: string): Promise<Record<string, unknown>> {
  const change = await findSettingsChange(id);
  if (!change) throw new AppError('That change is no longer in the history.', 404, 'UNKNOWN_CHANGE', true);
  const [switches, settings] = await Promise.all([readBotSwitches(), readBotSettings()]);
  const now = currentSettingValue(change, switches, settings);
  if (now !== change.after)
    throw new AppError('This setting changed again since. Undo the newer change first.', 409, 'STATE_CONFLICT', true);
  if (change.kind === 'module') {
    if (!isBotModuleId(change.target)) throw new AppError('Unknown module.', 404, 'UNKNOWN_MODULE', true);
    await setBotModulePaused({
      module: change.target,
      paused: change.before === 'paused',
      expectedRevision: switches.revision,
      actor,
    });
  } else {
    checkSettingTarget(needGuild(await readBotGuild()), change.target, change.before);
    await setBotSetting({ key: change.target, value: change.before, expectedRevision: settings.revision, actor });
  }
  await recordChange({
    kind: change.kind,
    target: change.target,
    before: change.after,
    after: change.before,
    actor,
    undoOf: change.id,
  });
  return { undid: change.id, kind: change.kind, target: change.target };
}

/** The portal's Bot page: status, module switches, panels, recent jobs, the server directory and setting overrides. */
export async function getAdminBot() {
  const { level } = await requireAdminPageApi('admin-bot');
  return json(await view(level));
}

/**
 * Every change on the Bot page: administrators only, after the step-up check, and audited (`admin.bot_<action>`).
 * Jobs (panel refreshes, announcements, restarts) are queued for the bot, which picks them up within 15 seconds.
 */
export async function postAdminBot(request: Request) {
  const { session, sessionId, level } = await requireAdminPageApi('admin-bot', request, 20);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, actionSchema, 16384);
  const event = `admin.bot_${input.action.replace(/-/g, '_')}`;
  let data: Record<string, unknown>;
  try {
    data = await apply(input, session.user.id, level);
  } catch (error) {
    void recordAudit({ event, outcome: 'failure', actor: session.user.id });
    throw error;
  }
  // Awaited (it never throws) so the pause history in the returned view already holds this change.
  await recordAudit({ event, outcome: 'success', actor: session.user.id, data });
  return json(await view(level));
}
