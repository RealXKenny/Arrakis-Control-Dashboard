import '../../../lib/assert-server';
import { z } from 'zod';
import { getRedisClient } from '../../../lib/redis/client';
import { BOT_METRICS_HOURS, summarizeBotSamples, type BotMetricsView, type BotSample } from '../bot-metrics';

const KEY = 'arrakis:status:v1:bot-heartbeat';
/** One sample per check-in for the Service status page's 24-hour bot chart (#95), scored by receive time. */
const SAMPLES = 'arrakis:status:v1:bot-samples';
const SAMPLE_WINDOW_MS = (BOT_METRICS_HOURS + 1) * 3_600_000;
/** Check-ins come once a minute; this bounds the set even if a misconfigured bot sends faster (12/min limit). */
const MAX_SAMPLES = 3_000;

const replyMs = z.number().int().min(0).max(900_000).nullable();
/** One reply-time summary (#146): how many commands, median and 95th percentile, and how many took under a second. */
const replyStats = {
  count: z.number().int().min(0).max(10_000_000),
  p50Ms: replyMs,
  p95Ms: replyMs,
  underOneSecond: z.number().int().min(0).max(10_000_000),
};

/** What the bot reports about itself each minute. Health flags and numbers only; no names, ids or messages. */
export const botHeartbeatSchema = z
  .object({
    version: z
      .string()
      .trim()
      .regex(/^\d{1,4}\.\d{1,4}\.\d{1,4}(?:-[0-9A-Za-z.-]{1,32})?$/),
    intervalSeconds: z.number().int().min(10).max(3600),
    startedAt: z.string().datetime({ offset: true }),
    gateway: z.object({ ready: z.boolean(), pingMs: z.number().int().min(0).max(600_000).nullable() }),
    database: z.object({ configured: z.boolean(), healthy: z.boolean().nullable() }),
    chatBridge: z.object({ configured: z.boolean(), connected: z.boolean() }),
    music: z.object({ configured: z.boolean(), connected: z.boolean() }),
    eventLoopP99Ms: z.number().int().min(0).max(600_000).optional(),
    memoryMb: z.number().int().min(0).max(1_000_000).optional(),
    // Bot 2.1.1+ (#95): commands run and command errors since the bot started (running totals, reset by a restart).
    commands: z
      .object({
        total: z.number().int().min(0).max(1_000_000_000_000),
        errors: z.number().int().min(0).max(1_000_000_000_000),
      })
      .strict()
      .optional(),
    // Bot 2.1.1+ (#146): how long commands took over the last hour, overall and for the most used commands. Command
    // names and numbers only. Shown on the Discord bot page (`/admin/bot`).
    replies: z
      .object({
        windowMinutes: z.number().int().min(1).max(1440),
        ...replyStats,
        commands: z
          .array(
            z
              .object({
                name: z.string().regex(/^[\p{L}\p{N}][\p{L}\p{N} _'’.-]{0,63}$/u),
                ...replyStats,
              })
              .strict(),
          )
          .max(25),
      })
      .strict()
      .optional(),
  })
  .strict();

export type BotHeartbeatInput = z.infer<typeof botHeartbeatSchema>;
export type BotHeartbeat = BotHeartbeatInput & { receivedAt: number };

export async function saveBotHeartbeat(input: BotHeartbeatInput, now = Date.now()): Promise<void> {
  const redis = getRedisClient();
  if (!redis) throw new Error('Status storage is unavailable');
  // Dev note: the bot calls home once a minute, which is more than most of us manage.
  await redis.set(KEY, { ...input, receivedAt: now }, { ex: 7 * 86_400 });
  // The 24-hour history is best effort: a failure here must not refuse the check-in the status board depends on.
  try {
    const sample: BotSample = {
      at: now,
      startedAt: input.startedAt,
      pingMs: input.gateway.pingMs,
      memoryMb: input.memoryMb ?? null,
      eventLoopP99Ms: input.eventLoopP99Ms ?? null,
      commands: input.commands?.total ?? null,
      errors: input.commands?.errors ?? null,
    };
    await redis.zadd(SAMPLES, { score: now, member: sample });
    await redis.zremrangebyscore(SAMPLES, 0, now - SAMPLE_WINDOW_MS);
    await redis.command(['ZREMRANGEBYRANK', SAMPLES, 0, -(MAX_SAMPLES + 1)]);
    await redis.expire(SAMPLES, Math.ceil(SAMPLE_WINDOW_MS / 1000));
  } catch {
    // Dev note: missing one dot on the chart beats missing the bot on the board.
  }
}

const sampleSchema = z.object({
  at: z.number().int().min(0),
  startedAt: z.string().max(40),
  pingMs: z.number().int().min(0).nullable(),
  memoryMb: z.number().int().min(0).nullable(),
  eventLoopP99Ms: z.number().int().min(0).nullable(),
  commands: z.number().int().min(0).nullable(),
  errors: z.number().int().min(0).nullable(),
});

/** The bot's stored samples (the last 25 hours, so the first hour of the chart has a baseline), oldest first. */
export async function readBotSamples(now = Date.now()): Promise<BotSample[]> {
  const redis = getRedisClient();
  if (!redis) return [];
  const values = await redis.zrange<unknown[]>(SAMPLES, now - SAMPLE_WINDOW_MS, now, {
    byScore: true,
    limit: MAX_SAMPLES,
  });
  return values.flatMap((value) => {
    const parsed = sampleSchema.safeParse(value);
    return parsed.success ? [parsed.data as BotSample] : [];
  });
}

/** The last 24 hours of bot metrics for the Service status page; null when the bot never checked in. */
export async function readBotMetrics(now = Date.now()): Promise<BotMetricsView | null> {
  const samples = await readBotSamples(now);
  return samples.length ? summarizeBotSamples(samples, now) : null;
}

export async function readBotHeartbeat(): Promise<BotHeartbeat | null> {
  const redis = getRedisClient();
  if (!redis) return null;
  const value = await redis.get<unknown>(KEY);
  if (!value || typeof value !== 'object') return null;
  const parsed = botHeartbeatSchema.safeParse(
    Object.fromEntries(Object.entries(value).filter(([key]) => key !== 'receivedAt')),
  );
  const receivedAt = (value as { receivedAt?: unknown }).receivedAt;
  if (!parsed.success || typeof receivedAt !== 'number' || !Number.isFinite(receivedAt)) return null;
  return { ...parsed.data, receivedAt };
}
