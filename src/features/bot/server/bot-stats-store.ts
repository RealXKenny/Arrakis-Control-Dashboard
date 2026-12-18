import '../../../lib/assert-server';
import { z } from 'zod';
import { getRedisClient } from '../../../lib/redis/client';

const KEY = 'arrakis:bot:v1:stats';

const count = z.number().int().min(0).max(100_000_000);
const days = z.array(count).length(14);
/** A command path or Apps command name, the same pattern the heartbeat's reply times use (#146). */
const commandName = z.string().regex(/^[\p{L}\p{N}][\p{L}\p{N} _'’.-]{0,63}$/u);

/**
 * Command uses over the bot's last 30 days (#142): every used command with its count, most used first, and the known
 * commands nobody used. Names and counts only. Optional: bots before 2.1.1 do not send it.
 */
const commandUsageSchema = z
  .object({
    days: z.number().int().min(1).max(90),
    since: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable(),
    total: count,
    used: z.array(z.object({ name: commandName, uses: count }).strict()).max(300),
    unused: z.array(commandName).max(300),
  })
  .strict();

/**
 * The bot's own numbers for the staff dashboards, sent every few minutes to `POST /api/v1/bot/stats`. Counts only:
 * no names, ids, channels or message text. A section is `null` when that bot feature is off or its read failed.
 * Unknown keys are dropped so a newer bot can add sections without breaking an older dashboard.
 */
export const botStatsSchema = z.object({
  version: z
    .string()
    .trim()
    .regex(/^\d{1,4}\.\d{1,4}\.\d{1,4}(?:-[0-9A-Za-z.-]{1,32})?$/),
  collectedAt: z.string().datetime({ offset: true }),
  members: z.object({ total: count, online: count.nullable() }).nullable(),
  tickets: z
    .object({
      open: count,
      unclaimed: count,
      opened24h: count,
      opened7d: count,
      closed7d: count,
      medianCloseHours7d: z.number().min(0).max(100_000).nullable(),
      openedPerDay: days,
      byCategory: z.array(z.object({ label: z.string().trim().min(1).max(80), value: count })).max(8),
    })
    .nullable(),
  suggestions: z.object({ posts: count, new7d: count, inProgress: count, implemented: count }).nullable(),
  giveaways: z.object({ active: count, activeEntries: count, ended30d: count }).nullable(),
  honeypot: z.object({ caught24h: count, caught7d: count, caught30d: count }).nullable(),
  applications: z.object({ pending: count, decided30d: count }).nullable(),
  reminders: z.object({ pending: count }).nullable(),
  levels: z.object({ members: count, active7d: count }).nullable(),
  messages: z.object({ archived24h: count, deleted24h: count, perDay: days }).nullable(),
  voiceRooms: z.object({ active: count }).nullable(),
  commandUsage: commandUsageSchema.nullable().optional(),
});

export type BotStatsInput = z.infer<typeof botStatsSchema>;
export type BotStats = BotStatsInput & { receivedAt: number };

export async function saveBotStats(input: BotStatsInput, now = Date.now()): Promise<void> {
  const redis = getRedisClient();
  if (!redis) throw new Error('Bot stats storage is unavailable');
  await redis.set(KEY, { ...input, receivedAt: now }, { ex: 7 * 86_400 });
}

export async function readBotStats(): Promise<BotStats | null> {
  const redis = getRedisClient();
  if (!redis) return null;
  const value = await redis.get<unknown>(KEY);
  if (!value || typeof value !== 'object') return null;
  const parsed = botStatsSchema.safeParse(value);
  const receivedAt = (value as { receivedAt?: unknown }).receivedAt;
  if (!parsed.success || typeof receivedAt !== 'number' || !Number.isFinite(receivedAt)) return null;
  return { ...parsed.data, receivedAt };
}
