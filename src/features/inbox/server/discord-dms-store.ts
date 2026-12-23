import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { AppError } from '../../../lib/errors';
import { activeSnoozes, DM_SNOOZE_DAYS, normalizeDmOff, type DiscordDmKind, type DmSnoozes } from '../discord-dms';

/**
 * Discord DM settings (#85), one hash field per Discord user ID: `{ off, updatedAt }`. A member with every kind on
 * has no field at all, so the hash only holds people who changed something. No expiry: unlike inbox preferences
 * these must keep working for members who never open the dashboard, and an opt-out must never quietly lapse.
 * Field values are a few dozen bytes; one hash in one slot works the same on standalone and Cluster.
 */
const DMS = 'arrakis:discord-dms:v1';
const SNOWFLAKE = /^\d{15,25}$/;
/** The reminders feed reads at most this many recipients at once (its own items are bounded well below this). */
const MAX_BATCH = 1000;

interface DmSettings {
  off: DiscordDmKind[];
  updatedAt: string | null;
  /** Present only while something is snoozed. */
  snoozed?: DmSnoozes;
}

const unavailable = () =>
  new AppError('Discord DM settings are unavailable. Try again shortly.', 503, 'DM_SETTINGS_UNAVAILABLE', true);

function redis() {
  const client = getRedisClient();
  if (!client) throw unavailable();
  return client;
}

function parse(value: unknown): DmSettings {
  if (typeof value !== 'string' || value === '') return { off: [], updatedAt: null };
  try {
    const raw = JSON.parse(value) as { off?: unknown; updatedAt?: unknown; snoozed?: unknown };
    const off = normalizeDmOff(raw.off);
    if (!off) throw new Error('not a list');
    const snoozed = activeSnoozes(raw.snoozed);
    return {
      off,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
      ...(Object.keys(snoozed).length ? { snoozed } : {}),
    };
  } catch {
    // A damaged field must not silently turn every DM back on: treat it as unreadable.
    throw unavailable();
  }
}

/** One member's settings. Throws 503 when Redis can't be read. */
export async function readDmSettings(userId: string): Promise<DmSettings> {
  if (!SNOWFLAKE.test(userId)) throw unavailable();
  let value: unknown;
  try {
    value = await redis().command(['HGET', DMS, userId]);
  } catch {
    throw unavailable();
  }
  return parse(value);
}

/**
 * Saves the kinds a member turned off. Last write wins: the setting is a small set of switches that the member
 * changes from one place at a time, and both writers send the complete list, so there is nothing to merge.
 * A running snooze is kept.
 */
export async function saveDmSettings(userId: string, off: readonly DiscordDmKind[]): Promise<DmSettings> {
  const { snoozed } = await readDmSettings(userId);
  return write(userId, normalizeDmOff(off) ?? [], snoozed);
}

/** Holds one kind of DM back for a week, or wakes it again. */
export async function snoozeDmKind(userId: string, kind: DiscordDmKind, days: 0 | typeof DM_SNOOZE_DAYS) {
  const current = await readDmSettings(userId);
  const snoozed: DmSnoozes = { ...current.snoozed };
  if (days === 0) delete snoozed[kind];
  else snoozed[kind] = new Date(Date.now() + days * 86_400_000).toISOString();
  return write(userId, current.off, Object.keys(snoozed).length ? snoozed : undefined);
}

async function write(userId: string, off: DiscordDmKind[], snoozed?: DmSnoozes): Promise<DmSettings> {
  const updatedAt = new Date().toISOString();
  const keep = off.length > 0 || Boolean(snoozed);
  const value = { off, updatedAt, ...(snoozed ? { snoozed } : {}) };
  try {
    if (keep) await redis().command(['HSET', DMS, userId, JSON.stringify(value)]);
    else await redis().command(['HDEL', DMS, userId]);
  } catch {
    throw unavailable();
  }
  return { off, updatedAt: keep ? updatedAt : null, ...(snoozed ? { snoozed } : {}) };
}

/**
 * The kinds each of these members turned off, for the reminders feed. Members with nothing off are absent from the
 * map. Throws when Redis can't be read or any field is damaged, so the caller can hold DMs back rather than send
 * ones a member may have turned off.
 */
export async function readDmOffMany(userIds: readonly string[]): Promise<Map<string, ReadonlySet<DiscordDmKind>>> {
  const ids = [...new Set(userIds)].filter((id) => SNOWFLAKE.test(id)).slice(0, MAX_BATCH);
  const out = new Map<string, ReadonlySet<DiscordDmKind>>();
  if (ids.length === 0) return out;
  let values: unknown;
  try {
    values = await redis().command(['HMGET', DMS, ...ids]);
  } catch {
    throw unavailable();
  }
  if (!Array.isArray(values)) throw unavailable();
  values.forEach((value, index) => {
    const { off, snoozed } = parse(value);
    const held = [...off, ...(Object.keys(snoozed ?? {}) as DiscordDmKind[])];
    if (held.length) out.set(ids[index]!, new Set(held));
  });
  return out;
}

export type { DmSettings };

interface FeedItem {
  kind: string;
  recipients: string[];
  delivery?: { mode: string } | null;
}

/**
 * Leaves out of the reminders feed every DM recipient who turned that kind of DM off (#85), and drops DM items left
 * with nobody. Channel posts and kinds that are not optional DMs pass unchanged. When the settings can't be read the
 * optional DM items are held back (`held: true`): the feed is polled every minute and these items stay due for their
 * window, so they go out once Redis answers, while a DM a member turned off is never sent by mistake.
 */
export async function applyDmSettings<T extends FeedItem>(
  items: readonly T[],
  kindOf: (itemKind: string) => DiscordDmKind | null,
): Promise<{ items: T[]; held: boolean }> {
  const optional = (item: T) => item.delivery?.mode === 'dm' && kindOf(item.kind) !== null;
  if (!items.some(optional)) return { items: [...items], held: false };
  let off: Map<string, ReadonlySet<DiscordDmKind>>;
  try {
    off = await readDmOffMany(items.filter(optional).flatMap((item) => item.recipients));
  } catch {
    return { items: items.filter((item) => !optional(item)), held: true };
  }
  const out: T[] = [];
  for (const item of items) {
    if (!optional(item)) {
      out.push(item);
      continue;
    }
    const kind = kindOf(item.kind)!;
    const recipients = item.recipients.filter((id) => !off.get(id)?.has(kind));
    if (recipients.length) out.push(recipients.length === item.recipients.length ? item : { ...item, recipients });
  }
  return { items: out, held: false };
}
