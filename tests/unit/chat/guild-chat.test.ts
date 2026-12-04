import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

const mocks = vi.hoisted(() => ({
  publish: vi.fn(),
  publishGuild: vi.fn(),
  append: vi.fn(),
  setDelivery: vi.fn(),
  find: vi.fn(),
  limit: vi.fn(),
  linked: vi.fn(),
  console: vi.fn(),
  config: { guild: true } as Record<string, unknown>,
}));
vi.mock('../../../src/features/chat/server/publisher', () => ({
  getChatPublisher: () => ({ publish: mocks.publish }),
  getGuildChatPublisher: () => ({ publishGuild: mocks.publishGuild, waitUntilReady: async () => true }),
}));
vi.mock('../../../src/features/chat/server/history', () => ({
  appendChatMessage: mocks.append,
  setChatDelivery: mocks.setDelivery,
  findChatMessageByEvent: mocks.find,
}));
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.limit }));
vi.mock('../../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: mocks.linked }));
vi.mock('../../../src/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../src/config/env')>();
  return {
    ...actual,
    getServerEnv: () => ({ LOG_LEVEL: 'INFO', DUNE_API_URL: 'https://console.test', DUNE_API_KEY: 'key' }),
  };
});
vi.mock('../../../src/server/integrations/dune', () => ({
  DuneConsoleClient: class {
    request(_method: string, path: string, options?: { query?: unknown }) {
      return mocks.console(path, options?.query);
    }
  },
}));
vi.mock('../../../src/features/chat/server/config', () => {
  const servers = [{ id: 'hagga-basin', label: 'Hagga Basin', map: 'HaggaBasin.0' }];
  Object.assign(mocks.config, {
    funcomId: 'ArrakisControl#0001',
    username: '5E121CE000000001',
    servers,
    messageMaxChars: 100,
    sendRateLimit: 10,
    serverSendRateLimit: 60,
    sendRateWindowMs: 10_000,
  });
  return {
    getChatConfig: () => mocks.config,
    getChatServer: (id: string) => servers.find((server) => server.id === id) ?? null,
  };
});

import {
  clearGuildChatAccessForTests,
  resolveChatServer,
  viewerGuildChatServer,
} from '../../../src/features/chat/server/guild-access';
import { findPlayerGameGuild, listGameGuilds } from '../../../src/features/chat/server/guild-directory';
import { sendChatMessage } from '../../../src/features/chat/server/send';
import { ChatPublishError } from '../../../src/features/chat/server/rabbitmq';
import {
  decodeGuildChat,
  decodeMapChat,
  encodeGuildChat,
  encodeMapChat,
  guildChatExchange,
} from '../../../src/features/chat/server/protocol';
import { guildChatServer, guildChatServerId, parseChatMessage } from '../../../src/features/chat/contracts';
import type { ChatConfig } from '../../../src/features/chat/server/config';

const session = (id = 'member') =>
  ({
    user: { id, username: 'member' },
    guildId: 'discord',
    roleIds: [],
    expiresAt: Date.now() + 60_000,
  }) as DashboardSession;

/** Console with guild 16 (Desert Walker, player 7) and guild 17 (player 8, same name). */
function consoleWithGuilds() {
  mocks.console.mockImplementation(async (path: string) => {
    if (path === '/api/guilds')
      return {
        rows: [
          { guild_id: 16, guild_name: 'Sand Riders' },
          { guild_id: 17, guild_name: 'Others' },
        ],
      };
    if (path === '/api/guilds/16/members') return { rows: [{ player_id: 7, character_name: 'Desert Walker' }] };
    if (path === '/api/guilds/17/members') return { rows: [{ player_id: 8, character_name: 'Desert Walker' }] };
    throw new Error(`unexpected ${path}`);
  });
}

function guildCopy(text: string, gameGuildId = '16', funcomId = 'Player#1') {
  return {
    body: encodeGuildChat(funcomId, text).body,
    properties: {
      type: 'text_chat',
      userId: '5E121CE000000099',
      headers: { redirect_exchange: Buffer.from(`chat.guild.${gameGuildId}`) },
    },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  clearGuildChatAccessForTests();
  mocks.config.guild = true;
  mocks.limit.mockResolvedValue({ allowed: true, remaining: 9, retryAfter: 10 });
  mocks.append.mockImplementation(async (input) => ({ message: { ...input, streamId: '1000-0' }, inserted: true }));
  mocks.setDelivery.mockImplementation(async (message, delivery) => ({ ...message, delivery }));
  mocks.find.mockResolvedValue(null);
  mocks.publishGuild.mockResolvedValue(undefined);
  mocks.linked.mockResolvedValue({ linked: true, pawnId: 7, controllerId: 'c7', characterName: 'Desert Walker' });
  consoleWithGuilds();
});

describe('guild chat wire format', () => {
  it('decodes Guild copies redirected to chat.guild.<id> and nothing else', () => {
    const copy = guildCopy('hello guild');
    expect(decodeGuildChat(copy.body, copy.properties)).toMatchObject({
      gameGuildId: '16',
      sender: '5E121CE000000099',
      funcomId: 'Player#1',
      text: 'hello guild',
    });
    expect(decodeGuildChat(copy.body, { ...copy.properties, headers: { redirect_exchange: 'chat.proximity' } })).toBe(
      null,
    );
    expect(decodeGuildChat(copy.body, { ...copy.properties, type: 'other' })).toBeNull();
    expect(decodeGuildChat(encodeMapChat('Player#1', 'map').body, copy.properties)).toBeNull();
    // Map decoding never takes a guild message for map chat.
    expect(decodeMapChat(copy.body)).toBeNull();
  });

  it('encodes guild chat like the game: Guild channel and no sub-channel field', () => {
    const payload = JSON.parse(JSON.parse(encodeGuildChat('A#1', 'hi', undefined, 'ID1').body.toString()).content);
    expect(payload).toMatchObject({ m_Id: 'ID1', m_ChannelType: 'Guild', m_Message: { m_UnlocalizedMessage: 'hi' } });
    expect('m_SubChannelId' in payload).toBe(false);
    expect(guildChatExchange('16')).toBe('chat.guild.16');
    expect(() => guildChatExchange('16.#')).toThrow();
  });

  it('names destinations guild-<id> and accepts guild messages in history', () => {
    expect(guildChatServerId('16')).toBe('guild-16');
    expect(guildChatServerId('Ab_1')).toBeNull();
    expect(guildChatServer('16', 'Sand Riders')).toMatchObject({ id: 'guild-16', label: 'Guild chat · Sand Riders' });
    expect(
      parseChatMessage({
        id: 'x',
        streamId: '1-0',
        serverId: 'guild-16',
        senderName: 'A',
        source: 'game',
        channel: 'guild',
        content: 'hi',
        timestamp: new Date().toISOString(),
        correlationId: 'x',
      })?.channel,
    ).toBe('guild');
  });
});

describe('guild chat access', () => {
  it('finds the member guild by player ID only, never by a shared name', async () => {
    const request = (path: string) => mocks.console(path);
    expect(await findPlayerGameGuild(request, ['7'])).toEqual({ id: '16', name: 'Sand Riders' });
    expect(await findPlayerGameGuild(request, ['9'])).toBeNull();
    expect(await listGameGuilds(request)).toHaveLength(2);
  });

  it('gives a member only their own guild chat', async () => {
    const config = mocks.config as unknown as ChatConfig;
    expect(await viewerGuildChatServer(session(), config)).toMatchObject({ id: 'guild-16', gameGuildId: '16' });
    expect(await resolveChatServer('guild-16', config, session())).toMatchObject({ id: 'guild-16' });
    expect(await resolveChatServer('guild-17', config, session())).toBeNull();
    expect(await resolveChatServer('guild-16', config, undefined)).toBeNull();
    expect(await resolveChatServer('hagga-basin', config, session())).toMatchObject({ id: 'hagga-basin' });
    // Cached for a minute: one Console walk for all of the above.
    expect(mocks.linked).toHaveBeenCalledTimes(1);
  });

  it('shows no guild chat when it is off, the member is unlinked or the Console is down', async () => {
    const config = mocks.config as unknown as ChatConfig;
    expect(await viewerGuildChatServer(session('a'), { guild: false })).toBeNull();
    mocks.linked.mockResolvedValueOnce({ linked: false });
    expect(await viewerGuildChatServer(session('b'), config)).toBeNull();
    mocks.console.mockRejectedValue(new Error('down'));
    expect(await viewerGuildChatServer(session('c'), config)).toBeNull();
  });
});

describe('sending to guild chat', () => {
  it('publishes to the member guild exchange and records it as guild chat', async () => {
    const result = await sendChatMessage(session(), 'guild-16', 'hello guild');
    expect(result.message).toMatchObject({ serverId: 'guild-16', channel: 'guild', delivery: 'published' });
    expect(mocks.publish).not.toHaveBeenCalled();
    const [exchange, , body] = mocks.publishGuild.mock.calls[0]!;
    expect(exchange).toBe('chat.guild.16');
    expect(JSON.parse(JSON.parse(body.toString()).content)).toMatchObject({
      m_ChannelType: 'Guild',
      m_Message: { m_UnlocalizedMessage: '[Dashboard] member: hello guild' },
    });
  });

  it('does not resend when the broker refuses the guild publish', async () => {
    mocks.publishGuild.mockRejectedValue(new ChatPublishError('RabbitMQ refused the publish.', 'failed', false));
    const result = await sendChatMessage(session(), 'guild-16', 'hello guild');
    expect(result.message.delivery).toBe('failed');
    expect(mocks.publishGuild).toHaveBeenCalledTimes(1);
  });

  it('tells the member when nobody in the guild is online to receive it', async () => {
    mocks.publishGuild.mockRejectedValue(
      new ChatPublishError('Nobody in the guild is online in game to receive it.', 'failed', false),
    );
    const result = await sendChatMessage(session(), 'guild-16', 'hello guild');
    expect(result.error).toBe(
      'Nobody in the guild is online in game to receive it. You can send it again deliberately.',
    );
    expect(mocks.publishGuild).toHaveBeenCalledTimes(1);
  });

  it("refuses another guild's chat", async () => {
    await expect(sendChatMessage(session(), 'guild-17', 'hi')).rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.publishGuild).not.toHaveBeenCalled();
  });
});
