import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { unwrappedShareKeys } from '../../../lib/redis/keys';
import { CARD_SLUG } from '../../player-card/model';
import { newSlug } from '../../player-card/server/store';
import type { PersonalRecap } from '../model';

/**
 * A member's own year behind an unguessable link, only after they ask for one. What is stored is a snapshot taken
 * when they pressed the button, so opening the link never reads the game server. Other players' names are left out.
 */
export type SharedRecord = { owner: string; slug: string; recap: PersonalRecap; createdAt: number };

const RETENTION_SECONDS = 180 * 86_400;
const globals = globalThis as typeof globalThis & { arrakisWrappedShares?: Map<string, unknown> };
const memory = (globals.arrakisWrappedShares ??= new Map());

async function get(key: string): Promise<unknown> {
  const redis = getRedisClient();
  return redis ? redis.get<unknown>(key) : (memory.get(key) ?? null);
}
async function set(key: string, value: unknown): Promise<void> {
  const redis = getRedisClient();
  if (redis) await redis.set(key, value, { ex: RETENTION_SECONDS });
  else memory.set(key, structuredClone(value));
}
async function remove(key: string): Promise<void> {
  const redis = getRedisClient();
  if (redis) await redis.del(key);
  else memory.delete(key);
}

/** The recap as a visitor may see it. */
export const publicRecap = (recap: PersonalRecap): PersonalRecap => ({
  ...recap,
  tracking: null,
  dungeons: recap.dungeons && {
    ...recap.dungeons,
    fastest: recap.dungeons.fastest && { ...recap.dungeons.fastest, party: [] },
  },
});

export async function readOwnShare(owner: string): Promise<SharedRecord | null> {
  const value = (await get(unwrappedShareKeys.owner(owner))) as SharedRecord | null;
  return value && value.owner === owner && CARD_SLUG.test(value.slug) && value.recap ? value : null;
}

/** Creates the link, or refreshes the snapshot behind the one the member already has. */
export async function saveShare(owner: string, recap: PersonalRecap, now = Date.now()): Promise<SharedRecord> {
  const current = await readOwnShare(owner);
  const record = { owner, slug: current?.slug ?? newSlug(), recap: publicRecap(recap), createdAt: now };
  await set(unwrappedShareKeys.owner(owner), record);
  // An object, not a bare string: an all-digit id would be decoded as a lossy number.
  await set(unwrappedShareKeys.slug(record.slug), { owner });
  return record;
}

export async function deleteShare(owner: string): Promise<void> {
  const current = await readOwnShare(owner);
  if (current) await remove(unwrappedShareKeys.slug(current.slug));
  await remove(unwrappedShareKeys.owner(owner));
}

/** The snapshot behind a link, or null when the link is unknown or turned off. Never throws. */
export async function readShare(slug: string): Promise<SharedRecord | null> {
  if (!CARD_SLUG.test(slug)) return null;
  try {
    const pointer = (await get(unwrappedShareKeys.slug(slug))) as { owner?: unknown } | null;
    if (typeof pointer?.owner !== 'string') return null;
    const record = await readOwnShare(pointer.owner);
    return record?.slug === slug ? record : null;
  } catch {
    return null;
  }
}
