/**
 * Bot switches staff can flip from the portal (`/admin/bot`). Browser-safe: the catalog, the ids the bot API accepts
 * and the shapes the admin page reads. The bot asks for the switches itself (`POST /api/v1/bot/control`); the
 * dashboard never calls the bot. A paused module keeps its configuration and data; only its message handling stops.
 */
export const BOT_MODULES = [
  {
    id: 'chatbot',
    label: 'Chatbot',
    description: 'Answers members who ping the bot and replies on its own in public channels.',
  },
  {
    id: 'ticket-assistant',
    label: 'Ticket helper',
    description: 'Answers the opener inside new support tickets before staff arrive.',
  },
  {
    id: 'leveling',
    label: 'Community XP',
    description: 'Awards XP and level roles for chat messages.',
  },
  {
    id: 'suggestions',
    label: 'Suggestion assistant',
    description: 'Summarizes suggestion threads and tags posts.',
  },
  {
    id: 'music-requests',
    label: 'Music request channel',
    description: 'Plays songs typed into the music request channel. Slash commands keep working.',
  },
  {
    id: 'honeypot',
    label: 'Honeypot',
    description: 'Softbans accounts that post in the trap channel. Pausing lets spam bots through.',
  },
] as const;

export type BotModuleId = (typeof BOT_MODULES)[number]['id'];

export const BOT_MODULE_IDS = BOT_MODULES.map((module) => module.id) as BotModuleId[];

export function isBotModuleId(value: unknown): value is BotModuleId {
  return typeof value === 'string' && (BOT_MODULE_IDS as string[]).includes(value);
}

/** The switches as staff left them. `revision` grows by one on every change. */
export type BotSwitches = {
  revision: number;
  paused: BotModuleId[];
  /**
   * When each paused module was paused (epoch ms). Switches saved before 2.0.43 have none; readers fall back to
   * `updatedAt`, the latest moment it could have been paused.
   */
  pausedAt?: Partial<Record<BotModuleId, number>>;
  updatedAt: number | null;
  updatedBy: string | null;
};

/** When a paused module was paused: its own time, else the last change to the switches. */
export function modulePausedAt(switches: BotSwitches, module: BotModuleId): number | null {
  return switches.pausedAt?.[module] ?? switches.updatedAt;
}

/** What the bot last reported: which modules it has set up (from its env) and which are paused right now. */
export type BotControlReport = {
  version: string;
  appliedRevision: number;
  modules: Array<{ id: BotModuleId; configured: boolean; running: boolean }>;
  /** Settings revision the bot started with, and the newest one it has saved (applies on restart). */
  settings: { appliedRevision: number; savedRevision: number } | null;
  receivedAt: number;
};

/** A Discord channel as the bot sees it in the community server. Names and ids only. */
export type BotChannel = {
  id: string;
  name: string;
  type: 'text' | 'announcement' | 'forum' | 'voice' | 'stage' | 'category';
  parentId: string | null;
  position: number;
};

/** `elevated`: the role carries moderation or server-management permissions, so no role setting may point at it. */
export type BotRole = {
  id: string;
  name: string;
  color: number;
  position: number;
  managed: boolean;
  elevated: boolean;
};

/** Most channels a list setting holds (#57); the bot (`botSettingsCatalog` `MAX_SETTING_CHANNELS`) keeps the same limit. */
export const MAX_SETTING_CHANNELS = 25;

/**
 * A channel or role setting the bot reads from its environment (`*_CHANNEL_ID`, `*_ROLE_ID`, `*_CATEGORY_ID`, or a
 * channel list `*_CHANNEL_IDS`).
 */
export type BotSettingInfo = {
  key: string;
  /** `channels`: up to 25 channel ids separated by commas (#57), such as the chatbot channels. */
  kind: 'channel' | 'role' | 'category' | 'channels';
  group: string;
  label: string;
  /** What the running bot uses now (environment, or an override applied at its last start). */
  value: string | null;
};

/** The bot's server as it last reported it (`POST /api/v1/bot/guild`, about every five minutes). */
export type BotGuildDirectory = {
  guildId: string;
  channels: BotChannel[];
  roles: BotRole[];
  panels: string[];
  settings: BotSettingInfo[];
  receivedAt: number;
};

/** Pictures, GIFs and videos an announcement may carry, and the size of each. */
export const ANNOUNCEMENT_FILE_LIMIT = 4;
export const ANNOUNCEMENT_FILE_MAX_BYTES = 50 * 1024 * 1024;
export const ANNOUNCEMENT_FILE_TYPES = 'image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime';
/** An uploaded file's id: a random UUID and the extension its content was recognised as. */
export const ANNOUNCEMENT_FILE_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|gif|webp|mp4|webm|mov)$/;

/** Link buttons an announcement may carry: one Discord action row. */
export const ANNOUNCEMENT_BUTTON_LIMIT = 5;

/** A link button under an announcement, as staff typed it. Sent to the bot as `params.buttons` (a JSON array). */
export type AnnouncementButton = { label: string; url: string };

/**
 * The label of the bot's Translate button on announcements (bot 2.0.32), in every language the bot speaks. Members who
 * press it get a private AI translation in their Discord language. Must match `TRANSLATE_LABEL` in the bot.
 */
export const ANNOUNCEMENT_TRANSLATE_LABEL = 'Translate · Übersetzen · Traduire';

/**
 * Discord counts button labels toward a card's text, so they come out of the message's 3,500 characters, the
 * Translate button's label included when it is on.
 */
export function buttonLabelLength(buttons: ReadonlyArray<AnnouncementButton>, translate = false): number {
  const links = buttons.reduce((total, button) => total + button.label.trim().length, 0);
  return links + (translate ? ANNOUNCEMENT_TRANSLATE_LABEL.length : 0);
}

export const BOT_ACTION_TYPES = ['refresh-panel', 'refresh-all-panels', 'announce', 'restart'] as const;
export type BotActionType = (typeof BOT_ACTION_TYPES)[number];

/** One job for the bot. The bot is handed each job once; a job it never reports back on stays "sent". */
export type BotAction = {
  id: string;
  type: BotActionType;
  params: Record<string, string>;
  /** Short words for the page, such as the panel label or announcement title. */
  summary: string;
  status: 'queued' | 'sent' | 'done' | 'failed';
  result: string | null;
  createdAt: number;
  createdBy: string;
  sentAt: number | null;
  finishedAt: number | null;
};

/** Channel and role overrides staff set on the page. They apply when the bot next starts. */
export type BotSettingOverrides = {
  revision: number;
  values: Record<string, string>;
  updatedAt: number | null;
  updatedBy: string | null;
};

export const EMPTY_SETTINGS: BotSettingOverrides = { revision: 0, values: {}, updatedAt: null, updatedBy: null };

/** One pause or resume from the audit log, for the Bot page's history. `actor` is a Discord user id. */
export type BotPauseChange = { at: number; module: BotModuleId; paused: boolean; actor: string | null };

/** How many pause changes the Bot page lists. */
export const PAUSE_HISTORY_LIMIT = 50;

/**
 * One change to the bot's settings made on the Bot page (#153): a module paused or resumed, or a channel/role override
 * set or cleared. `before` and `after` are `'paused'`/`'running'` for a module and a Discord id (or null for the
 * environment default) for a setting. `undoOf` names the change this one undid. `actor` is a Discord user id.
 */
export type BotSettingsChange = {
  id: string;
  at: number;
  actor: string;
  kind: 'module' | 'setting';
  /** The module id or the setting key. */
  target: string;
  before: string | null;
  after: string | null;
  undoOf: string | null;
};

/** How many settings changes the Bot page lists (the store keeps `SETTINGS_HISTORY_KEEP`). */
export const SETTINGS_HISTORY_LIMIT = 50;
export const SETTINGS_HISTORY_KEEP = 200;

/**
 * The value a change would be undone from: undo is offered only while the target still has the value the change set,
 * so undoing never silently throws away a newer change. Pure, shared by the page and the server.
 */
export function currentSettingValue(
  change: Pick<BotSettingsChange, 'kind' | 'target'>,
  switches: Pick<BotSwitches, 'paused'>,
  settings: Pick<BotSettingOverrides, 'values'>,
): string | null {
  if (change.kind === 'module') return switches.paused.includes(change.target as BotModuleId) ? 'paused' : 'running';
  return settings.values[change.target] ?? null;
}

/**
 * An announcement staff scheduled on the Bot page (#152). At `postAt` the `scheduled-announcements` worker queues it as
 * an ordinary `announce` job (`params` are that job's params), which the bot picks up within 15 seconds.
 * `posting` is the short moment between taking it and queueing the job; `queued` names the job in `jobId`.
 */
export type ScheduledAnnouncement = {
  id: string;
  params: Record<string, string>;
  /** Title and channel, as on the jobs list: "Title → #channel". */
  summary: string;
  postAt: number;
  createdAt: number;
  createdBy: string;
  status: 'scheduled' | 'posting' | 'queued' | 'failed' | 'cancelled';
  jobId: string | null;
  /** Why it failed, or who cancelled it. */
  result: string | null;
  finishedAt: number | null;
};

/** Schedule at least this far ahead; anything sooner is simply sent now. */
export const SCHEDULE_MIN_LEAD_MS = 60_000;
/** And at most this far ahead. */
export const SCHEDULE_MAX_LEAD_MS = 30 * 86_400_000;
/** How many announcements may wait at once. */
export const SCHEDULED_ANNOUNCEMENT_LIMIT = 20;
/** Posted, failed and cancelled ones stay listed this long. */
export const SCHEDULED_ANNOUNCEMENT_KEEP_MS = 7 * 86_400_000;

/** One reading for the admin page. */
export type BotControlView = {
  switches: BotSwitches;
  /** The last PAUSE_HISTORY_LIMIT pauses and resumes, newest first; empty when the audit log is not kept in Redis. */
  pauseHistory: BotPauseChange[];
  /** The last SETTINGS_HISTORY_LIMIT changes made on this page, newest first, each with an undo (#153). */
  settingsHistory: BotSettingsChange[];
  /** Announcements waiting for their time, then the recently finished ones, soonest first (#152). */
  scheduledAnnouncements: ScheduledAnnouncement[];
  report: BotControlReport | null;
  guild: BotGuildDirectory | null;
  actions: BotAction[];
  settings: BotSettingOverrides;
  /** Whether this viewer may restart the bot (owner tier). */
  canRestart: boolean;
  heartbeat: {
    version: string;
    startedAt: string;
    receivedAt: number;
    intervalSeconds: number;
    gateway: { ready: boolean; pingMs: number | null };
    database: { configured: boolean; healthy: boolean | null };
    chatBridge: { configured: boolean; connected: boolean };
    music: { configured: boolean; connected: boolean };
    eventLoopP99Ms?: number;
    memoryMb?: number;
    /** Command reply times over the bot's last hour (#146); absent from bots older than 2.1.1. */
    replies?: BotReplyTimes;
  } | null;
  /** Command usage over 30 days (#142); null until a bot from 2.1.1 with a database has sent it. */
  commandUsage: BotCommandUsage | null;
  checkedAt: number;
};

/**
 * Command uses over the bot's last 30 days (#142), from its five-minute stats feed: used commands by count (most used
 * first) and known commands nobody used. `since` is the first day with counts when the bot has counted for less than
 * the whole window.
 */
export type BotCommandUsage = {
  days: number;
  since: string | null;
  total: number;
  used: Array<{ name: string; uses: number }>;
  unused: string[];
  /** When the dashboard received this reading. */
  receivedAt: number;
};

/** Commands shown in the Command usage table; the rest are listed under a closed details box. */
export const COMMAND_USAGE_TOP = 15;

/** A command's share of all uses in the window (0 to 1), or null when nothing was used. */
export function commandUsageShare(uses: number, total: number): number | null {
  return total > 0 ? Math.min(1, Math.max(0, uses / total)) : null;
}

/** One reply-time summary from the bot's check-in (#146). */
export type BotReplyStats = { count: number; p50Ms: number | null; p95Ms: number | null; underOneSecond: number };
export type BotReplyTimes = BotReplyStats & {
  windowMinutes: number;
  commands: Array<BotReplyStats & { name: string }>;
};

/** The roadmap goal (#146): 95% of command replies within one second. */
export const REPLY_GOAL_SHARE = 0.95;

/** Share of replies under one second, or null with nothing measured. */
export function replyShareUnderOneSecond(stats: BotReplyStats): number | null {
  return stats.count > 0 ? stats.underOneSecond / stats.count : null;
}

export const EMPTY_SWITCHES: BotSwitches = { revision: 0, paused: [], updatedAt: null, updatedBy: null };
