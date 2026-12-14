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
  updatedAt: number | null;
  updatedBy: string | null;
};

/** What the bot last reported: which modules it has set up (from its env) and which are paused right now. */
export type BotControlReport = {
  version: string;
  appliedRevision: number;
  modules: Array<{ id: BotModuleId; configured: boolean; running: boolean }>;
  receivedAt: number;
};

/** One reading for the admin page. */
export type BotControlView = {
  switches: BotSwitches;
  report: BotControlReport | null;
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
  } | null;
  checkedAt: number;
};

export const EMPTY_SWITCHES: BotSwitches = { revision: 0, paused: [], updatedAt: null, updatedBy: null };
