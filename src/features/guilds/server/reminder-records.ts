import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import type { StoredOperation } from '../operations';
import { operationGuildIdSchema } from '../operations';

/** Discord reminder settings and records (#29); the feed itself is in `discord-reminders.ts`. */
const ROOT = 'arrakis:{guilds}:discord-reminders:v1';
export const SETTINGS = `${ROOT}:settings`;
export const membersKey = (guildId: string) => `${ROOT}:members:${guildId}`;
export const changesKey = (guildId: string) => `${ROOT}:changes:${guildId}`;
const MEMBER_TTL = 90 * 86_400;
/** Reminders are only sent within this long after they fell due. */
export const REMINDER_WINDOW_MS = 15 * 60_000;
/** Changes and poll announcements stay in the feed this long. */
export const ANNOUNCE_WINDOW_MS = 2 * 3_600_000;
export const MAX_RECIPIENTS = 100;

export const reminderSettingsSchema = z
  .object({
    enabled: z.boolean(),
    minutes: z
      .array(z.number().int().min(5).max(2_880))
      .max(3)
      .refine((values) => new Set(values).size === values.length),
    delivery: z.enum(['dm', 'channel']),
    channelId: z
      .string()
      .regex(/^\d{15,25}$/)
      .nullable(),
    changes: z.boolean(),
    polls: z.boolean(),
  })
  .strict()
  .refine((value) => value.delivery === 'dm' || value.channelId !== null, { path: ['channelId'] })
  .refine((value) => !value.polls || value.delivery === 'channel', { path: ['polls'] });
export type ReminderSettings = z.infer<typeof reminderSettingsSchema>;
export type StoredSettings = ReminderSettings & { guildName: string | null; updatedAt: string };

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: false,
  minutes: [60, 10],
  delivery: 'dm',
  channelId: null,
  changes: true,
  polls: false,
};

export function redis() {
  const client = getRedisClient();
  if (!client) throw new AppError('Discord reminders need Redis.', 503, 'REMINDERS_UNAVAILABLE', true);
  return client;
}

export function parseSettings(raw: unknown): StoredSettings | null {
  try {
    const value = JSON.parse(String(raw)) as StoredSettings;
    const parsed = reminderSettingsSchema.safeParse({
      enabled: value.enabled,
      minutes: value.minutes,
      delivery: value.delivery,
      channelId: value.channelId,
      changes: value.changes,
      polls: value.polls,
    });
    return parsed.success
      ? { ...parsed.data, guildName: value.guildName ?? null, updatedAt: String(value.updatedAt) }
      : null;
  } catch {
    return null;
  }
}

export async function readReminderSettings(guildId: string): Promise<ReminderSettings> {
  const stored = parseSettings(await redis().command(['HGET', SETTINGS, guildId]));
  if (!stored) return DEFAULT_REMINDER_SETTINGS;
  const { guildName: _name, updatedAt: _at, ...settings } = stored;
  return settings;
}

/** Remembers which Discord account uses a game guild member ID. Never throws. */
export async function rememberGuildMember(guildId: string, memberId: string, discordUserId: string): Promise<void> {
  if (!/^\d{15,25}$/.test(discordUserId) || !operationGuildIdSchema.safeParse(memberId).success) return;
  try {
    const client = getRedisClient();
    if (!client) return;
    await client.command(['HSET', membersKey(guildId), memberId, discordUserId]);
    await client.expire(membersKey(guildId), MEMBER_TTL);
  } catch {
    // Reminders are a convenience; the operation request goes on.
  }
}

/**
 * Called after an operation changes. Records a time or meeting-point change, or a cancellation, for the sign-ups of
 * guilds that opted in (for a guild event, #128, for every member: see `everyone`). Never throws.
 */
export async function recordOperationChange(
  guildId: string,
  before: StoredOperation | undefined,
  after: StoredOperation | null,
  now = Date.now(),
): Promise<void> {
  try {
    const client = getRedisClient();
    if (!client || !before || before.status !== 'scheduled' || Date.parse(before.startsAt) < now) return;
    const settings = parseSettings(await client.command(['HGET', SETTINGS, guildId]));
    if (!settings?.enabled || !settings.changes) return;
    let kind: 'operation-changed' | 'operation-cancelled';
    const details: string[] = [];
    if (!after || after.status === 'cancelled') kind = 'operation-cancelled';
    else {
      kind = 'operation-changed';
      if (after.startsAt !== before.startsAt) details.push('time');
      if (after.meetingPoint !== before.meetingPoint) details.push('meeting point');
      if (details.length === 0) return;
    }
    const entry = {
      id: `${kind}:${guildId}:${before.id}:${now}`,
      kind,
      operationId: before.id,
      title: (after ?? before).title,
      startsAt: (after ?? before).startsAt,
      meetingPoint: (after ?? before).meetingPoint,
      changed: details,
      memberIds: before.signups.map((signup) => signup.memberId).slice(0, MAX_RECIPIENTS),
      // Guild events (#128) are announced to the whole guild; the feed resolves who that is when it is read.
      ...(before.calendar || after?.calendar ? { everyone: true } : {}),
      at: now,
    };
    await client.command(['LPUSH', changesKey(guildId), JSON.stringify(entry)]);
    await client.command(['LTRIM', changesKey(guildId), 0, 49]);
    await client.expire(changesKey(guildId), 86_400);
  } catch {
    // Never block the operation change on a reminder record.
  }
}

export async function saveReminderSettings(guildId: string, settings: ReminderSettings): Promise<ReminderSettings> {
  const stored: StoredSettings = {
    ...settings,
    minutes: [...settings.minutes].sort((a, b) => b - a),
    guildName: null,
    updatedAt: new Date().toISOString(),
  };
  await redis().command(['HSET', SETTINGS, guildId, JSON.stringify(stored)]);
  return readReminderSettings(guildId);
}
