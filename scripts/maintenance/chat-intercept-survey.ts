/**
 * Guild and party chat survey (#27): listens to chat.intercept for a while and prints the *shape* of each kind of chat
 * copy (destination exchange, channel type, field names), never message text, names or IDs. Share the report so guild
 * and party chat can be decoded. Uses the Live Chat settings from .env (RABBITMQ_URL, TLS settings, CHAT_* values).
 *
 *   npm run chat:survey                      # listen for 10 minutes, print a report every minute
 *   npm run chat:survey -- --minutes=30      # 1 to 60 minutes
 *   npm run chat:survey -- --out=survey.json # also write the final report as JSON
 *
 * Ask a few players to write in guild and party chat while it runs.
 */
import { writeFileSync } from 'node:fs';
import { connect } from 'amqplib';
import { getChatConfig } from '../../src/features/chat/server/config';
import { describeInterceptCopy, InterceptSurvey } from '../../src/features/chat/server/intercept-survey';

try {
  process.loadEnvFile('.env');
} catch {
  // No .env file: rely on the process environment.
}

const option = (name: string) =>
  process.argv
    .slice(2)
    .find((arg) => arg.startsWith(`--${name}=`))
    ?.slice(name.length + 3);

async function main(): Promise<number> {
  const minutes = Math.max(1, Math.min(60, Number(option('minutes') ?? 10) || 10));
  const out = option('out');
  const config = getChatConfig();
  if (!config) throw new Error('Set CHAT_ENABLED=true and the Live Chat settings (RABBITMQ_URL, CHAT_SERVERS, ...).');
  const connection = await connect(config.url, { timeout: 10_000, ...config.tls });
  const channel = await connection.createChannel();
  await channel.checkExchange('chat.intercept');
  const queue = await channel.assertQueue('', {
    exclusive: true,
    autoDelete: true,
    durable: false,
    arguments: { 'x-max-length': 1000, 'x-message-ttl': 60_000 },
  });
  await channel.bindQueue(queue.queue, 'chat.intercept', '#');
  const survey = new InterceptSurvey();
  await channel.consume(
    queue.queue,
    (message) => {
      if (!message) return;
      survey.add(describeInterceptCopy(message.content, message.properties, message.fields.routingKey));
    },
    { noAck: true },
  );
  console.log(`Listening to chat.intercept for ${minutes} minute(s). Only message shapes are recorded.`);
  const progress = setInterval(() => console.log(`\n${survey.report()}`), 60_000);
  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, minutes * 60_000);
    process.once('SIGINT', () => {
      clearTimeout(timer);
      resolve();
    });
  });
  clearInterval(progress);
  await connection.close().catch(() => undefined);
  console.log(`\nFinal report\n\n${survey.report()}`);
  if (out) {
    writeFileSync(out, `${JSON.stringify(survey.toJSON(), null, 2)}\n`);
    console.log(`\nWrote ${out}`);
  }
  return 0;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
