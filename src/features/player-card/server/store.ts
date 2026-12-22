import '../../../lib/assert-server';
import { randomBytes } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import { playerCardKeys } from '../../../lib/redis/keys';
import { CARD_SECTIONS, CARD_SLUG, DEFAULT_SECTIONS, type CardSections } from '../model';

/** The stored card: who it belongs to and what it shows. The character is the one linked when last checked. */
export type CardRecord = {
  owner: string;
  slug: string;
  sections: CardSections;
  character: { name: string; pawnId: string; controllerId?: string };
  createdAt: number;
  updatedAt: number;
};

const RETENTION_SECONDS = 180 * 86_400;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const USER = /^\d{15,25}$/;

const globals = globalThis as typeof globalThis & { arrakisPlayerCards?: Map<string, unknown> };
const memory = (globals.arrakisPlayerCards ??= new Map());

export function newSlug(): string {
  // 62 does not divide 256 evenly; dropping bytes of 248 and above keeps every character equally likely.
  let out = '';
  while (out.length < 16)
    for (const byte of randomBytes(24)) if (byte < 248 && out.length < 16) out += ALPHABET[byte % 62];
  return out;
}

function cleanSections(value: unknown): CardSections {
  const raw = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(
    CARD_SECTIONS.map((section) => [
      section,
      typeof raw[section] === 'boolean' ? raw[section] : DEFAULT_SECTIONS[section],
    ]),
  ) as CardSections;
}

function cleanRecord(value: unknown): CardRecord | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const character =
    raw.character && typeof raw.character === 'object' ? (raw.character as Record<string, unknown>) : {};
  if (typeof raw.owner !== 'string' || !USER.test(raw.owner)) return null;
  if (typeof raw.slug !== 'string' || !CARD_SLUG.test(raw.slug)) return null;
  if (typeof character.name !== 'string' || typeof character.pawnId !== 'string') return null;
  return {
    owner: raw.owner,
    slug: raw.slug,
    sections: cleanSections(raw.sections),
    character: {
      name: character.name.slice(0, 200),
      pawnId: character.pawnId.slice(0, 40),
      // Game badges are recorded under either character id (#194).
      ...(typeof character.controllerId === 'string' ? { controllerId: character.controllerId.slice(0, 40) } : {}),
    },
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : 0,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
  };
}

async function get(key: string): Promise<unknown> {
  const redis = getRedisClient();
  return redis ? redis.get<unknown>(key) : (memory.get(key) ?? null);
}

export async function readOwnCard(owner: string): Promise<CardRecord | null> {
  if (!USER.test(owner)) return null;
  return cleanRecord(await get(playerCardKeys.owner(owner)));
}

/** The card behind a public link, only while that link is still the owner's current one. */
export async function readCardBySlug(slug: string): Promise<CardRecord | null> {
  if (!CARD_SLUG.test(slug)) return null;
  const pointer = await get(playerCardKeys.slug(slug));
  const ownerId = pointer && typeof pointer === 'object' ? (pointer as { owner?: unknown }).owner : null;
  if (typeof ownerId !== 'string') return null;
  const record = await readOwnCard(ownerId);
  return record && record.slug === slug ? record : null;
}

/** Saves the card and its link. A new slug replaces the old link, which stops working at once. */
export async function saveCard(record: CardRecord, previousSlug?: string | null): Promise<void> {
  const redis = getRedisClient();
  // Stored as `{ owner }`: a bare all-digit string would be decoded as a (lossy) number.
  const pointer = { owner: record.owner };
  if (!redis) {
    if (previousSlug && previousSlug !== record.slug) memory.delete(playerCardKeys.slug(previousSlug));
    memory.set(playerCardKeys.owner(record.owner), structuredClone(record));
    memory.set(playerCardKeys.slug(record.slug), pointer);
    return;
  }
  if (previousSlug && previousSlug !== record.slug) await redis.del(playerCardKeys.slug(previousSlug));
  await redis.set(playerCardKeys.owner(record.owner), record, { ex: RETENTION_SECONDS });
  await redis.set(playerCardKeys.slug(record.slug), pointer, { ex: RETENTION_SECONDS });
}

/** Turns the card off: the link stops working and nothing about it is kept. */
export async function deleteCard(owner: string): Promise<boolean> {
  const record = await readOwnCard(owner);
  if (!record) return false;
  const redis = getRedisClient();
  if (!redis) {
    memory.delete(playerCardKeys.owner(owner));
    memory.delete(playerCardKeys.slug(record.slug));
    return true;
  }
  await redis.del(playerCardKeys.slug(record.slug));
  await redis.del(playerCardKeys.owner(owner));
  return true;
}

/** Test hook. */
export function resetPlayerCards(): void {
  memory.clear();
}
