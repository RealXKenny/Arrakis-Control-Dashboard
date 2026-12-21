import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { getRedisClient } from '../../../lib/redis/client';
import { ADVENT_DAYS, adventYear, doorOpensAt, easternParts } from '../calendar';

/**
 * The last advent door reminder (bot #152). On December 24, from noon Eastern time until the last door opens at
 * midnight, every member who opened at least one door this year and did not turn the reminder off gets one DM through
 * the bot's reminders feed (`/api/v1/bot/reminders`, kind `advent-last-door`, one item per member, sent once by id).
 *
 * Openers are kept in a per-year set written when a door is first opened. Doors opened before the set existed are
 * found once by a bounded walk over that year's claim hashes. The opt-out is a set of Discord user ids with no year,
 * so it also covers next December.
 */
const root = (year: number) => `arrakis:advent:${year}`;
const openersKey = (year: number) => `${root(year)}:openers`;
const backfillKey = (year: number) => `${root(year)}:openers:backfilled`;
const OPT_OUT_KEY = 'arrakis:advent:last-door-reminder:off';
const RETAIN_SECONDS = 120 * 86_400;
const SEND_FROM_HOUR = 12;
/** The bot reads at most 500 feed items in total; this feed takes a rotating share and the bot sends each id once. */
const ITEMS_PER_READ = 200;
const BACKFILL_PAGES = 200;
const SNOWFLAKE = /^\d{15,25}$/;

const memory = { sets: new Map<string, Set<string>>(), markers: new Set<string>() };
export function resetLastDoorForTests() {
  memory.sets.clear();
  memory.markers.clear();
}

function set(key: string) {
  const existing = memory.sets.get(key) ?? new Set<string>();
  memory.sets.set(key, existing);
  return existing;
}

async function members(key: string): Promise<string[]> {
  const client = getRedisClient();
  if (!client) return [...set(key)];
  const reply = await client.command(['SMEMBERS', key]);
  return Array.isArray(reply) ? reply.map(String) : [];
}

/** Records that `owner` opened a door this `year`. Called after the first claim of a door. */
export async function recordOpener(year: number, owner: string): Promise<void> {
  const client = getRedisClient();
  if (!client) {
    set(openersKey(year)).add(owner);
    return;
  }
  await client.command(['SADD', openersKey(year), owner]);
  await client.expire(openersKey(year), RETAIN_SECONDS);
}

/** Members who opened a door before `recordOpener` existed: walks that year's claim hashes once. */
async function backfillOpeners(year: number): Promise<void> {
  const client = getRedisClient();
  if (!client) return;
  if ((await client.command(['SET', backfillKey(year), '1', 'EX', RETAIN_SECONDS, 'NX'])) !== 'OK') return;
  const prefix = `${root(year)}:member:`;
  let cursor = '0';
  for (let page = 0; page < BACKFILL_PAGES; page += 1) {
    const result = await client.scanPage(cursor, { match: `${prefix}*`, count: 500 });
    const owners = result.keys.map((key) => key.slice(prefix.length)).filter((owner) => SNOWFLAKE.test(owner));
    if (owners.length) await client.command(['SADD', openersKey(year), ...owners]);
    cursor = result.cursor;
    if (cursor === '0') break;
  }
  await client.expire(openersKey(year), RETAIN_SECONDS);
}

export async function lastDoorReminderOn(owner: string): Promise<boolean> {
  const client = getRedisClient();
  if (!client) return !set(OPT_OUT_KEY).has(owner);
  return Number(await client.command(['SISMEMBER', OPT_OUT_KEY, owner])) !== 1;
}

export async function setLastDoorReminder(owner: string, on: boolean): Promise<boolean> {
  const client = getRedisClient();
  if (!client) {
    if (on) set(OPT_OUT_KEY).delete(owner);
    else set(OPT_OUT_KEY).add(owner);
    return on;
  }
  await client.command([on ? 'SREM' : 'SADD', OPT_OUT_KEY, owner]);
  return on;
}

/** Whether `now` is inside the reminder window: December 24 from noon Eastern until the last door opens. */
export function lastDoorWindow(now: number): { year: number; until: number } | null {
  const year = adventYear(now);
  const parts = easternParts(now);
  const until = doorOpensAt(year, ADVENT_DAYS);
  if (parts.month !== 12 || parts.day !== ADVENT_DAYS - 1 || parts.hour < SEND_FROM_HOUR || now >= until) return null;
  return { year, until };
}

export type LastDoorReminderItem = {
  id: string;
  kind: 'advent-last-door';
  delivery: { mode: 'dm'; channelId: null };
  recipients: [string];
  title: string;
  text: string;
  startsAt: null;
  url: string;
  /** When the last door opens (ISO), so the bot can show it in each member's own time. */
  advent: { opensAt: string };
};

/** The reminder DMs due now, for `/api/v1/bot/reminders`. Empty outside the window or with the calendar off. */
export async function lastDoorReminderFeed(now = Date.now()): Promise<LastDoorReminderItem[]> {
  const window = lastDoorWindow(now);
  if (!window || !getServerEnv().ADVENT_CALENDAR) return [];
  await backfillOpeners(window.year);
  const off = new Set(await members(OPT_OUT_KEY));
  const recipients = (await members(openersKey(window.year)))
    .filter((owner) => SNOWFLAKE.test(owner) && !off.has(owner))
    .sort();
  // A different share each minute, so every member is reached within a few reads however many opened doors.
  const offset =
    recipients.length > ITEMS_PER_READ ? (Math.floor(now / 60_000) * ITEMS_PER_READ) % recipients.length : 0;
  const share = [...recipients.slice(offset), ...recipients.slice(0, offset)].slice(0, ITEMS_PER_READ);
  const url = new URL('/advent', getServerEnv().APP_URL ?? 'http://localhost:3000').toString();
  const opensAt = new Date(window.until).toISOString();
  return share.map((owner) => ({
    id: `advent:${window.year}:last-door:${owner}`,
    kind: 'advent-last-door',
    delivery: { mode: 'dm', channelId: null },
    recipients: [owner],
    title: 'The last advent door opens tonight',
    text: 'Door 25 opens at midnight Eastern time. Earlier doors you missed are still open until the end of December.',
    startsAt: null,
    url,
    advent: { opensAt },
  }));
}
