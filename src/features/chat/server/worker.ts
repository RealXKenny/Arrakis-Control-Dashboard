import '../../../lib/assert-server';
import 'dotenv/config';
import { createServer, type Server } from 'node:http';
import { pathToFileURL } from 'node:url';
import { getRedisClient } from '../../../lib/redis/client';
import { createLogger } from '../../../lib/logger';
import { appendChatMessage } from './history';
import { getChatConfig } from './config';
import { ChatPlayerNames } from './player-names';
import {
  decodeGameChat,
  decodeGuildChat,
  decodeProximityChat,
  guildChatExchange,
  PROXIMITY_EXCHANGE,
} from './protocol';
import { guildChatServerId, PROXIMITY_CHAT_SERVER } from '../contracts';
import { listConsoleGameGuilds } from './guild-directory';
import { parseDiscordRelay } from '../discord-relay';
import { PermanentChatMessageError, RabbitChatTransport } from './rabbitmq';
import type { ConsumeMessage } from 'amqplib';
import { createBridgeMetricsReporter } from './metrics-log';

const log = createLogger('CHAT BRIDGE');

export async function runChatBridge(): Promise<() => Promise<void>> {
  const config = getChatConfig();
  if (!config) {
    log.info('Live chat is disabled; Chat Bridge is not starting.');
    return async () => undefined;
  }
  const redis = getRedisClient();
  if (!redis) throw new Error('Chat Bridge requires REDIS_URL.');
  await redis.command(['PING']);
  const names = new ChatPlayerNames();
  const counters = {
    received: 0,
    persisted: 0,
    duplicates: 0,
    echoes: 0,
    unverifiedRelays: 0,
    rejected: 0,
    lastMessageAt: 0,
  };
  let relayHintLogged = false;
  const transport = new RabbitChatTransport(
    config,
    async (routingKey, amqpMessage) => {
      counters.received += 1;
      const server = config.servers.find((entry) => entry.map === routingKey);
      const chat = decodeGameChat(amqpMessage.content, Boolean(config.proximity));
      if (!server || !chat) {
        counters.rejected += 1;
        throw new PermanentChatMessageError('Invalid or unconfigured map chat event.');
      }
      // Discord relays are always map chat; a proximity message is never treated as one.
      const relay = chat.proximity ? null : parseDiscordRelay(chat.sender, chat.text, config.discordBotFuncomId);
      if (chat.sender === config.funcomId && !relay) {
        // A [Discord] line from our own persona is the bot's relay that CHAT_DISCORD_BOT_FUNCOM_ID did not verify
        // (unset or a different ID while both apps share one persona). It stays out of history either way; this
        // only stops it being counted as one of our own sends, and says once how to show it. When the setting
        // already names this persona, the line was a malformed relay, so it stays an echo and the hint stays quiet.
        if (!chat.proximity && config.discordBotFuncomId !== config.funcomId && chat.text.startsWith('[Discord] ')) {
          counters.unverifiedRelays += 1;
          if (!relayHintLogged) {
            relayHintLogged = true;
            log.warn(
              "Discord relays from this bridge's own persona are not shown in Live Chat: set CHAT_DISCORD_BOT_FUNCOM_ID to the Discord bot's Funcom ID.",
            );
          }
          return;
        }
        counters.echoes += 1;
        return;
      }
      const resolvedName = relay?.senderName ?? (await names.resolve(chat.sender));
      const timestamp = chat.timestamp ?? new Date().toISOString();
      const result = await appendChatMessage({
        id: chat.id,
        serverId: server.id,
        senderId: chat.sender,
        senderName:
          relay?.senderName ?? (resolvedName === chat.sender ? (chat.displayName ?? chat.sender) : resolvedName),
        source: relay ? 'discord' : 'game',
        ...(chat.proximity ? { channel: 'proximity' as const } : {}),
        content: chat.text,
        relayContent: relay?.content,
        timestamp,
        correlationId: chat.id,
        externalEventId: chat.id,
      });
      if (result.inserted) counters.persisted += 1;
      else counters.duplicates += 1;
      counters.lastMessageAt = Date.now();
    },
    (level, message) => log[level](message),
  );

  // Proximity chat lives on chat.proximity; pick it up from chat.intercept through a filter that passes nothing else.
  const proximityTransport = config.proximity
    ? new RabbitChatTransport(
        config,
        async (_routingKey, amqpMessage) => {
          const chat = decodeProximityChat(amqpMessage.content, amqpMessage.properties);
          if (!chat) return;
          if (chat.sender === config.username || chat.funcomId === config.funcomId) {
            counters.echoes += 1;
            return;
          }
          counters.received += 1;
          const resolved = chat.funcomId ? await names.resolve(chat.funcomId) : undefined;
          const result = await appendChatMessage({
            id: chat.id,
            serverId: PROXIMITY_CHAT_SERVER.id,
            senderId: chat.funcomId ?? chat.sender,
            senderName: resolved && resolved !== chat.funcomId ? resolved : (chat.displayName ?? chat.sender),
            source: 'game',
            channel: 'proximity',
            content: chat.text,
            timestamp: chat.timestamp ?? new Date().toISOString(),
            correlationId: chat.id,
            externalEventId: chat.id,
          });
          if (result.inserted) counters.persisted += 1;
          else counters.duplicates += 1;
          counters.lastMessageAt = Date.now();
        },
        (level, message) => log[level](message),
        { exchanges: [PROXIMITY_EXCHANGE] },
      )
    : undefined;

  // Guild chat (#27): one exact chat.intercept filter binding per game guild, so whispers never enter the queue.
  // The guild list comes from the Console and is re-read every 10 minutes; a changed list restarts the listener.
  let guildTransport: RabbitChatTransport | undefined;
  let guildExchanges = '';
  let guildRefresh: Promise<void> | undefined;
  const receiveGuild = async (_routingKey: string, amqpMessage: ConsumeMessage) => {
    const chat = decodeGuildChat(amqpMessage.content, amqpMessage.properties);
    const serverId = chat ? guildChatServerId(chat.gameGuildId) : null;
    if (!chat || !serverId) return;
    if (chat.sender === config.username || chat.funcomId === config.funcomId) {
      counters.echoes += 1;
      return;
    }
    counters.received += 1;
    const resolved = chat.funcomId ? await names.resolve(chat.funcomId) : undefined;
    const result = await appendChatMessage({
      id: chat.id,
      serverId,
      senderId: chat.funcomId ?? chat.sender,
      senderName: resolved && resolved !== chat.funcomId ? resolved : (chat.displayName ?? chat.sender),
      source: 'game',
      channel: 'guild',
      content: chat.text,
      timestamp: chat.timestamp ?? new Date().toISOString(),
      correlationId: chat.id,
      externalEventId: chat.id,
    });
    if (result.inserted) counters.persisted += 1;
    else counters.duplicates += 1;
    counters.lastMessageAt = Date.now();
  };
  const refreshGuilds = () =>
    (guildRefresh ??= (async () => {
      let exchanges: string[];
      try {
        const guilds = await listConsoleGameGuilds();
        exchanges = guilds
          .filter((guild) => guildChatServerId(guild.id))
          .slice(0, 500)
          .map((guild) => guildChatExchange(guild.id))
          .sort();
      } catch {
        log.warn(
          'Guild chat could not read the Console guild list (DUNE_API_URL, DUNE_API_KEY); it keeps the guilds it already listens to.',
        );
        return;
      }
      if (closing || exchanges.join() === guildExchanges) return;
      guildExchanges = exchanges.join();
      const previous = guildTransport;
      guildTransport = undefined;
      await previous?.stop();
      if (!exchanges.length || closing) return;
      guildTransport = new RabbitChatTransport(config, receiveGuild, (level, message) => log[level](message), {
        exchanges,
      });
      guildTransport.start();
      log.info(`Guild chat listens to ${exchanges.length} guild(s).`);
    })().finally(() => {
      guildRefresh = undefined;
    }));
  const guildTimer = config.guild ? setInterval(() => void refreshGuilds(), 10 * 60_000) : undefined;
  guildTimer?.unref();

  let closing = false;
  const healthServer: Server = createServer((request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Type', 'application/json');
    if (request.url === '/health') {
      response.writeHead(closing ? 503 : 200);
      response.end(JSON.stringify({ ok: !closing }));
      return;
    }
    if (request.url === '/ready') {
      void redis.command(['PING']).then(
        () => {
          const ready = transport.ready && !closing;
          response.writeHead(ready ? 200 : 503);
          response.end(JSON.stringify({ ready, rabbitmq: transport.ready, redis: true }));
        },
        () => {
          response.writeHead(503);
          response.end(JSON.stringify({ ready: false, rabbitmq: transport.ready, redis: false }));
        },
      );
      return;
    }
    if (request.url === '/metrics') {
      response.writeHead(200);
      response.end(JSON.stringify({ ...counters, ...transport.metrics, uptimeSeconds: process.uptime() }));
      return;
    }
    response.writeHead(404);
    response.end(JSON.stringify({ error: 'Not found' }));
  });
  await new Promise<void>((resolve, reject) => {
    healthServer.once('error', reject);
    healthServer.listen(config.healthPort, config.healthHost, () => resolve());
  });
  transport.start();
  proximityTransport?.start();
  if (config.guild) void refreshGuilds();
  const reportMetrics = createBridgeMetricsReporter(log);
  const metricsTimer = setInterval(() => {
    reportMetrics({
      ...counters,
      ...transport.metrics,
      ready: transport.ready,
    });
  }, 60_000);
  metricsTimer.unref();
  log.info('Chat Bridge started', {
    servers: config.servers.length,
    queue: 'broker-generated exclusive',
    healthPort: config.healthPort,
  });

  return async () => {
    if (closing) return;
    closing = true;
    clearInterval(metricsTimer);
    if (guildTimer) clearInterval(guildTimer);
    await guildRefresh;
    await Promise.all([transport.stop(), proximityTransport?.stop(), guildTransport?.stop()]);
    await new Promise<void>((resolve) => healthServer.close(() => resolve()));
    redis.close();
    log.info('Chat Bridge stopped cleanly.');
  };
}

async function main() {
  const stop = await runChatBridge();
  const shutdown = () => {
    // Bounded shutdown: a wedged broker or Redis connection cannot hold the process open forever.
    setTimeout(() => {
      log.warn('Chat Bridge shutdown timed out; exiting.');
      process.exit(1);
    }, 15_000).unref();
    void stop().then(
      () => {
        process.exitCode = 0;
      },
      (error: unknown) => {
        log.error('Chat Bridge shutdown failed', error);
        process.exitCode = 1;
      },
    );
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error: unknown) => {
    log.fatal('Chat Bridge failed to start', error);
    process.exitCode = 1;
  });
