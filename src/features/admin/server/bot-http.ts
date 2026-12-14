import '../../../lib/assert-server';
import { z } from 'zod';
import { json } from '../../../server/http';
import { AppError } from '../../../lib/errors';
import { readAuditEvents, recordAudit, type StoredAuditEvent } from '../../../lib/security/audit';
import { readBotHeartbeat } from '../../server-status/server/bot-heartbeat';
import {
  ANNOUNCEMENT_BUTTON_LIMIT,
  BOT_MODULE_IDS,
  PAUSE_HISTORY_LIMIT,
  buttonLabelLength,
  isBotModuleId,
  type BotControlView,
  type BotGuildDirectory,
  type BotPauseChange,
} from '../../bot/control';
import {
  SETTING_KEY,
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
import { requireAdminApi } from './authorization';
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
      value: snowflake.nullable(),
      revision,
    })
    .strict(),
  z.object({ action: z.literal('restart') }).strict(),
]);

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
  const [switches, report, guild, actions, settings, heartbeat, pauseHistory] = await Promise.all([
    readBotSwitches(),
    readBotControlReport(),
    readBotGuild(),
    readBotActions(),
    readBotSettings(),
    readBotHeartbeat().catch(() => null),
    readPauseHistory(),
  ]);
  return {
    switches,
    pauseHistory,
    report,
    guild,
    actions: actions.slice(-20).reverse(),
    settings,
    canRestart: level === 'owner',
    heartbeat,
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
    case 'module':
      await setBotModulePaused({
        module: input.module,
        paused: input.paused,
        expectedRevision: input.revision,
        actor,
      });
      return { module: input.module, paused: input.paused };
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
      await queueBotAction({
        type: 'announce',
        params: {
          channelId: input.channelId,
          title: input.title,
          body: input.body,
          ...(input.roleId ? { roleId: input.roleId } : {}),
          // Job params are strings only, so the buttons travel as one JSON array; bots before 2.0.32 ignore it.
          ...(input.buttons?.length ? { buttons: JSON.stringify(input.buttons) } : {}),
          // The bot adds its Translate button unless told `off`, so only the opt-out travels.
          ...(input.translate === false ? { translate: 'off' } : {}),
        },
        summary: `${input.title} → #${channel.name}`,
        actor,
      });
      return {
        channel: input.channelId,
        role: input.roleId ?? 'none',
        buttons: input.buttons?.length ?? 0,
        translate: input.translate !== false,
      };
    }
    case 'setting': {
      const guild = needGuild(await readBotGuild());
      const setting = guild.settings.find((item) => item.key === input.key);
      if (!setting) throw new AppError('The bot does not read that setting.', 404, 'UNKNOWN_SETTING', true);
      if (input.value !== null) {
        const ok =
          setting.kind === 'role'
            ? // A role setting is a role the bot hands out or pings; never one with moderation or admin power.
              guild.roles.some(
                (role) => role.id === input.value && role.id !== guild.guildId && !role.managed && !role.elevated,
              )
            : guild.channels.some(
                (channel) =>
                  channel.id === input.value && (setting.kind === 'category') === (channel.type === 'category'),
              );
        if (!ok)
          throw new AppError(
            setting.kind === 'role' ? 'Pick a role from the list.' : 'Pick a channel from the list.',
            400,
            'UNKNOWN_TARGET',
            true,
          );
      }
      await setBotSetting({ key: input.key, value: input.value, expectedRevision: input.revision, actor });
      return { key: input.key, value: input.value ?? 'default' };
    }
    case 'restart':
      if (level !== 'owner') throw new AppError('Only an owner can restart the bot.', 403, 'OWNER_REQUIRED', true);
      await queueBotAction({ type: 'restart', params: {}, summary: 'Restart the bot', actor });
      return {};
  }
}

/** The portal's Bot page: status, module switches, panels, recent jobs, the server directory and setting overrides. */
export async function getAdminBot() {
  const { level } = await requireAdminApi();
  return json(await view(level));
}

/**
 * Every change on the Bot page: administrators only, after the step-up check, and audited (`admin.bot_<action>`).
 * Jobs (panel refreshes, announcements, restarts) are queued for the bot, which picks them up within 15 seconds.
 */
export async function postAdminBot(request: Request) {
  const { session, sessionId, level } = await requireAdminApi(request, 20);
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
