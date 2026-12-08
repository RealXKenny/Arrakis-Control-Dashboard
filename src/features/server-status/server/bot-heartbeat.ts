import '../../../lib/assert-server';
import { z } from 'zod';
import { getRedisClient } from '../../../lib/redis/client';

const KEY = 'arrakis:status:v1:bot-heartbeat';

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
  })
  .strict();

export type BotHeartbeatInput = z.infer<typeof botHeartbeatSchema>;
export type BotHeartbeat = BotHeartbeatInput & { receivedAt: number };

export async function saveBotHeartbeat(input: BotHeartbeatInput, now = Date.now()): Promise<void> {
  const redis = getRedisClient();
  if (!redis) throw new Error('Status storage is unavailable');
  // Dev note: the bot calls home once a minute, which is more than most of us manage.
  await redis.set(KEY, { ...input, receivedAt: now }, { ex: 7 * 86_400 });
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
