import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import { staffKeys } from '../../../lib/redis/keys';
import {
  LARGE_TRADE_PATTERN,
  restrictionActive,
  type GrantableTier,
  type Restriction,
  type SiteSettings,
  type StaffGrant,
  type StaffNote,
} from '../model';
import { cleanPageTiers } from '../pages';
import { isFeatureSwitchId } from '../feature-switches';

/**
 * Staff state. Each family is one small single-key JSON record under the `{staff}` tag; staff writes are rare and
 * human-paced, so a plain read-modify-write is enough. Without Redis (development) the records live in memory.
 */
const MAX_GRANTS = 100;
const MAX_RESTRICTIONS = 2000;
const MAX_NOTES = 50;
const NOTE_TTL_SECONDS = 365 * 24 * 60 * 60;
const SETTINGS_CACHE_MS = 10_000;

const memory = ((globalThis as typeof globalThis & { arrakisStaffMemory?: Map<string, unknown> }).arrakisStaffMemory ??=
  new Map<string, unknown>());

async function read<T>(key: string): Promise<T | null> {
  const redis = getRedisClient();
  if (!redis) return (memory.get(key) as T | undefined) ?? null;
  return redis.get<T>(key);
}

async function write(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
  const redis = getRedisClient();
  if (!redis) {
    memory.set(key, structuredClone(value));
    return;
  }
  await redis.set(key, value, ttlSeconds ? { ex: ttlSeconds } : {});
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const userId = /^\d{15,25}$/;

/* ---------------------------------------------------------------- settings */

let settingsCache: { at: number; value: SiteSettings } | null = null;

function cleanSettings(value: unknown): SiteSettings {
  if (!isRecord(value)) return {};
  const out: SiteSettings = {};
  const a = value.announcement;
  if (isRecord(a) && typeof a.text === 'string' && typeof a.by === 'string' && typeof a.at === 'number')
    out.announcement = {
      text: a.text.slice(0, 300),
      tone: a.tone === 'warn' ? 'warn' : 'info',
      by: a.by,
      at: a.at,
      ...(typeof a.until === 'number' ? { until: a.until } : {}),
    };
  const m = value.maintenance;
  if (isRecord(m) && typeof m.message === 'string' && typeof m.by === 'string' && typeof m.at === 'number')
    out.maintenance = { message: m.message.slice(0, 300), by: m.by, at: m.at };
  const l = value.lockdown;
  if (isRecord(l) && typeof l.reason === 'string' && typeof l.by === 'string' && typeof l.at === 'number')
    out.lockdown = { reason: l.reason.slice(0, 300), by: l.by, at: l.at };
  if (value.requireTwoStep === true) out.requireTwoStep = true;
  if (typeof value.largeTradeSolaris === 'string' && LARGE_TRADE_PATTERN.test(value.largeTradeSolaris))
    out.largeTradeSolaris = value.largeTradeSolaris;
  const tiers = cleanPageTiers(value.pageTiers);
  if (Object.keys(tiers).length > 0) out.pageTiers = tiers;
  const off = value.featuresOff;
  if (isRecord(off)) {
    const kept: NonNullable<SiteSettings['featuresOff']> = {};
    for (const [id, entry] of Object.entries(off))
      if (isFeatureSwitchId(id) && isRecord(entry) && typeof entry.by === 'string' && typeof entry.at === 'number')
        kept[id] = { by: entry.by, at: entry.at };
    if (Object.keys(kept).length > 0) out.featuresOff = kept;
  }
  return out;
}

/** Site settings with a 10-second in-process cache. A storage failure reads as "nothing set". */
export async function readSiteSettings(options: { fresh?: boolean } = {}): Promise<SiteSettings> {
  if (!options.fresh && settingsCache && Date.now() - settingsCache.at < SETTINGS_CACHE_MS) return settingsCache.value;
  try {
    const value = cleanSettings(await read<unknown>(staffKeys.settings));
    settingsCache = { at: Date.now(), value };
    return value;
  } catch {
    return settingsCache?.value ?? {};
  }
}

export async function updateSiteSettings(change: (current: SiteSettings) => SiteSettings): Promise<SiteSettings> {
  const next = cleanSettings(change(await readSiteSettings({ fresh: true })));
  await write(staffKeys.settings, next);
  settingsCache = { at: Date.now(), value: next };
  return next;
}

/** Test hook: forget the cached settings. */
export function resetStaffCaches(): void {
  settingsCache = null;
}

/* ------------------------------------------------------------------ grants */

function cleanGrants(value: unknown): Record<string, StaffGrant> {
  if (!isRecord(value)) return {};
  const out: Record<string, StaffGrant> = {};
  for (const [id, grant] of Object.entries(value).slice(0, MAX_GRANTS)) {
    if (!userId.test(id) || !isRecord(grant)) continue;
    if (grant.level !== 'moderator' && grant.level !== 'admin') continue;
    if (typeof grant.by !== 'string' || typeof grant.at !== 'number') continue;
    out[id] = {
      level: grant.level,
      by: grant.by,
      at: grant.at,
      ...(typeof grant.note === 'string' && grant.note ? { note: grant.note.slice(0, 200) } : {}),
    };
  }
  return out;
}

export async function readGrants(): Promise<Record<string, StaffGrant>> {
  return cleanGrants(await read<unknown>(staffKeys.grants));
}

/** One member's dashboard grant. Authorization reads this fresh every time (no cache), so revoking takes effect now. */
export async function readGrant(discordId: string): Promise<StaffGrant | null> {
  if (!userId.test(discordId)) return null;
  return (await readGrants())[discordId] ?? null;
}

export async function setGrant(discordId: string, level: GrantableTier, by: string, note?: string): Promise<void> {
  if (!userId.test(discordId)) throw new Error('Invalid member');
  const grants = await readGrants();
  if (!grants[discordId] && Object.keys(grants).length >= MAX_GRANTS) throw new Error('Too many staff grants');
  grants[discordId] = { level, by, at: Date.now(), ...(note ? { note: note.slice(0, 200) } : {}) };
  await write(staffKeys.grants, grants);
}

export async function removeGrant(discordId: string): Promise<boolean> {
  const grants = await readGrants();
  if (!grants[discordId]) return false;
  delete grants[discordId];
  await write(staffKeys.grants, grants);
  return true;
}

/* ------------------------------------------------------------ restrictions */

function cleanRestrictions(value: unknown, now = Date.now()): Record<string, Restriction> {
  if (!isRecord(value)) return {};
  const out: Record<string, Restriction> = {};
  for (const [id, entry] of Object.entries(value)) {
    if (!userId.test(id) || !isRecord(entry)) continue;
    if (entry.kind !== 'timeout' && entry.kind !== 'ban') continue;
    if (typeof entry.reason !== 'string' || typeof entry.by !== 'string' || typeof entry.at !== 'number') continue;
    const restriction: Restriction = {
      kind: entry.kind,
      reason: entry.reason.slice(0, 300),
      by: entry.by,
      at: entry.at,
      ...(typeof entry.until === 'number' ? { until: entry.until } : {}),
    };
    // Expired timeouts drop out on the next read or write.
    if (restrictionActive(restriction, now)) out[id] = restriction;
  }
  return out;
}

export async function readRestrictions(): Promise<Record<string, Restriction>> {
  return cleanRestrictions(await read<unknown>(staffKeys.restrictions));
}

export async function readRestriction(discordId: string): Promise<Restriction | null> {
  if (!userId.test(discordId)) return null;
  return (await readRestrictions())[discordId] ?? null;
}

/** Whether this member may sign in. Fails open on a storage error: sessions need the same storage anyway. */
export async function isRestricted(discordId: string): Promise<boolean> {
  try {
    return Boolean(await readRestriction(discordId));
  } catch {
    return false;
  }
}

export async function setRestriction(discordId: string, restriction: Restriction): Promise<void> {
  if (!userId.test(discordId)) throw new Error('Invalid member');
  const all = await readRestrictions();
  if (!all[discordId] && Object.keys(all).length >= MAX_RESTRICTIONS) throw new Error('Too many restrictions');
  all[discordId] = restriction;
  await write(staffKeys.restrictions, all);
}

export async function clearRestriction(discordId: string): Promise<boolean> {
  const all = await readRestrictions();
  if (!all[discordId]) return false;
  delete all[discordId];
  await write(staffKeys.restrictions, all);
  return true;
}

/* ------------------------------------------------------------------- notes */

function cleanNotes(value: unknown): StaffNote[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (note): note is StaffNote =>
        isRecord(note) &&
        typeof note.id === 'string' &&
        typeof note.by === 'string' &&
        typeof note.at === 'number' &&
        typeof note.text === 'string',
    )
    .slice(0, MAX_NOTES);
}

export async function readNotes(discordId: string): Promise<StaffNote[]> {
  if (!userId.test(discordId)) return [];
  return cleanNotes(await read<unknown>(staffKeys.notes(discordId)));
}

export async function addNote(discordId: string, by: string, text: string): Promise<StaffNote[]> {
  if (!userId.test(discordId)) throw new Error('Invalid member');
  const notes = [{ id: randomUUID(), by, at: Date.now(), text: text.slice(0, 1000) }, ...(await readNotes(discordId))];
  const kept = notes.slice(0, MAX_NOTES);
  await write(staffKeys.notes(discordId), kept, NOTE_TTL_SECONDS);
  return kept;
}

export async function removeNote(discordId: string, noteId: string): Promise<StaffNote[]> {
  const kept = (await readNotes(discordId)).filter((note) => note.id !== noteId);
  await write(staffKeys.notes(discordId), kept, NOTE_TTL_SECONDS);
  return kept;
}
