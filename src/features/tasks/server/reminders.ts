import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { getRedisClient } from '../../../lib/redis/client';
import { dueSummary, easternMoment, goalSummary } from '../reminders';
import { readPersonalTasks } from './store';

/** Discord IDs of members who asked for task reminders. */
const OPT_IN_KEY = 'arrakis:personal-tasks:remind';
const MEMBERS_PER_READ = 200;
const SEND_FROM_HOUR = 9;

export async function taskRemindersOn(userId: string): Promise<boolean> {
  return Number(await getRedisClient()!.command(['SISMEMBER', OPT_IN_KEY, userId])) === 1;
}

export async function setTaskReminders(userId: string, on: boolean): Promise<void> {
  await getRedisClient()!.command([on ? 'SADD' : 'SREM', OPT_IN_KEY, userId]);
}

/** Feed items for the bot, from 9 AM Eastern. The bot sends each id once, so one a day and one goals summary a week. */
export async function taskReminderFeed(now = Date.now()) {
  const { day, hour, monday } = easternMoment(now);
  const client = getRedisClient();
  if (!client || hour < SEND_FROM_HOUR) return [];
  const reply = await client.command(['SMEMBERS', OPT_IN_KEY]);
  const members = (Array.isArray(reply) ? reply.map(String) : []).filter((id) => /^\d{15,25}$/.test(id));
  const url = new URL('/tasks', getServerEnv().APP_URL ?? 'http://localhost:3000').toString();
  const items = [];
  for (const userId of members.sort().slice(0, MEMBERS_PER_READ)) {
    const record = await readPersonalTasks(userId).catch(() => null);
    if (!record) continue;
    for (const [id, title, text] of [
      [`task-due:${userId}:${day}`, 'Tasks due', dueSummary(record.tasks, day)],
      [`task-goals:${userId}:${day}`, 'Your goals this week', monday ? goalSummary(record.tasks) : null],
    ] as const) {
      if (!text) continue;
      items.push({
        id,
        kind: 'task-due' as const,
        delivery: { mode: 'dm' as const, channelId: null },
        recipients: [userId],
        title,
        text,
        startsAt: null,
        url,
      });
    }
  }
  return items;
}
