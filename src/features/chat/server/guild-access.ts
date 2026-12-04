import '../../../lib/assert-server';
import type { DashboardSession } from '../../auth/server/session-store';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { GUILD_CHAT_SERVER_PREFIX, guildChatServer, type ChatServer } from '../contracts';
import { getChatServer, type ChatConfig } from './config';
import { consoleGuildRequest, findPlayerGameGuild, idText } from './guild-directory';

/**
 * Who may read and write guild chat (#27). A member gets their own game guild's chat only: their linked character
 * must be on that guild's Console roster, matched by player ID (never by name). The answer is cached for a minute
 * per member, and a Console outage means no guild chat rather than a guess.
 */
const CACHE_MS = 60_000;
const MAX_CACHED = 500;

const cache = new Map<string, { at: number; server: Promise<ChatServer | null> }>();

async function lookUpGuildChat(session: DashboardSession): Promise<ChatServer | null> {
  const player = await getLinkedPlayer(
    {
      guildId: session.guildId,
      channelId: 'dashboard',
      userId: session.user.id,
      username: session.user.username,
      roleIds: session.roleIds,
      interactionId: `chat-guild-${Date.now()}`,
      commandName: 'chat',
    },
    { timeout: 3_000 },
  );
  if (!player?.linked) return null;
  const ids = [player.pawnId, player.controllerId].map(idText).filter((id): id is string => id !== null);
  const guild = await findPlayerGameGuild(consoleGuildRequest(), ids);
  return guild ? guildChatServer(guild.id, guild.name) : null;
}

/** The member's own guild chat destination, or null when guild chat is off, they aren't linked or have no guild. */
export function viewerGuildChatServer(
  session: DashboardSession,
  config: Pick<ChatConfig, 'guild'> | null,
  lookUp: (session: DashboardSession) => Promise<ChatServer | null> = lookUpGuildChat,
): Promise<ChatServer | null> {
  if (!config?.guild) return Promise.resolve(null);
  const now = Date.now();
  const cached = cache.get(session.user.id);
  if (cached && now - cached.at < CACHE_MS) return cached.server;
  const server = lookUp(session).catch(() => null);
  cache.delete(session.user.id);
  cache.set(session.user.id, { at: now, server });
  if (cache.size > MAX_CACHED) cache.delete(cache.keys().next().value!);
  return server;
}

/** Forget a member's cached guild, so the next check asks the Console again. */
export function forgetViewerGuild(userId: string): void {
  cache.delete(userId);
}

/** A destination this member may use: a configured map or Proximity, or their own guild's chat. */
export async function resolveChatServer(
  serverId: string,
  config: ChatConfig | null,
  session: DashboardSession | undefined,
): Promise<ChatServer | null> {
  if (!config) return null;
  if (config.guild && serverId.startsWith(GUILD_CHAT_SERVER_PREFIX)) {
    if (!session) return null;
    const own = await viewerGuildChatServer(session, config);
    return own?.id === serverId ? own : null;
  }
  return getChatServer(serverId, config);
}

export function clearGuildChatAccessForTests(): void {
  cache.clear();
}
