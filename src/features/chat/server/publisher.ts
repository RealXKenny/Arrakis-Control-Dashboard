import '../../../lib/assert-server';
import { createLogger } from '../../../lib/logger';
import { getChatConfig } from './config';
import { RabbitChatTransport } from './rabbitmq';

const log = createLogger('CHAT');
const globals = globalThis as typeof globalThis & {
  arrakisChatPublisher?: RabbitChatTransport;
  arrakisGuildChatPublisher?: RabbitChatTransport;
};

export function getChatPublisher(): RabbitChatTransport {
  const config = getChatConfig();
  if (!config) throw new Error('Live chat is not enabled.');
  if (!globals.arrakisChatPublisher) {
    globals.arrakisChatPublisher = new RabbitChatTransport(config, undefined, (level, message) => log[level](message));
    globals.arrakisChatPublisher.start();
    const stop = () => {
      void globals.arrakisChatPublisher?.stop();
    };
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
  }
  return globals.arrakisChatPublisher;
}

/**
 * Guild chat sends use their own connection, so a refused guild publish (for example a missing `chat.guild.*` write
 * permission, which closes the AMQP channel) never interrupts map chat sends.
 */
export function getGuildChatPublisher(): RabbitChatTransport {
  const config = getChatConfig();
  if (!config) throw new Error('Live chat is not enabled.');
  if (!globals.arrakisGuildChatPublisher) {
    globals.arrakisGuildChatPublisher = new RabbitChatTransport(config, undefined, (level, message) =>
      log[level](`Guild chat: ${message}`),
    );
    globals.arrakisGuildChatPublisher.start();
    const stop = () => {
      void globals.arrakisGuildChatPublisher?.stop();
    };
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
  }
  return globals.arrakisGuildChatPublisher;
}
