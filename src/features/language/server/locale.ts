import '../../../lib/assert-server';
import { cookies, headers } from 'next/headers';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { LOCALE_COOKIE, LOCALES, isLocale, resolveLocale, type Locale } from '../../../lib/i18n/locales';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { checkRateLimit, getClientAddress } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json } from '../../../server/http';
import { currentSession } from '../../auth/server/session';

/**
 * Dashboard language (#34). The picker sets a cookie on this browser and, when signed in, saves the choice on the
 * account. Since bot #115 the account choice is shared with the Discord bot (`/language`, `POST /api/v1/bot/language`),
 * so for a signed-in member it wins over this browser's cookie: a language picked in Discord shows on the dashboard too.
 * Order: account (signed in), cookie, the browser's `Accept-Language`, English.
 */
const log = createLogger('LANGUAGE');
const ACCOUNTS = 'arrakis:locale:v1';
/** The most account languages one listing returns (the bot's sync, `GET /api/v1/bot/languages`). */
export const ACCOUNT_LOCALE_LIST_LIMIT = 50_000;
const YEAR = 365 * 86_400;

/**
 * A member's account language, or null when they never picked one. Throws when Redis is missing or the read fails, so
 * the bot's `/language` (#115) can say "unavailable" instead of wrongly showing "Automatic".
 */
export async function loadAccountLocale(userId: string): Promise<Locale | null> {
  const redis = getRedisClient();
  if (!redis) throw new Error('Redis is not configured.');
  const value = await redis.command(['HGET', ACCOUNTS, userId]);
  return isLocale(value) ? value : null;
}

/** `loadAccountLocale` for page rendering: never throws, and a missing store or failed read reads as no choice. */
export async function readAccountLocale(userId: string): Promise<Locale | null> {
  try {
    return await loadAccountLocale(userId);
  } catch {
    return null;
  }
}

/** Languages several members picked on the dashboard, by Discord user id. Members who never picked one are left out. */
export async function readAccountLocales(userIds: readonly string[]): Promise<Record<string, Locale>> {
  const ids = [...new Set(userIds)].filter((id) => /^\d{15,25}$/.test(id)).slice(0, 1000);
  if (ids.length === 0) return {};
  try {
    const values = await getRedisClient()?.command(['HMGET', ACCOUNTS, ...ids]);
    const out: Record<string, Locale> = {};
    if (Array.isArray(values))
      values.forEach((value, index) => {
        if (isLocale(value)) out[ids[index]!] = value;
      });
    return out;
  } catch {
    return {};
  }
}

/**
 * Saves (or, with null, removes) a member's account language. Used by the bot's `/language` (#115); the dashboard
 * picker writes the same field in `postLocale`. Throws when Redis is missing or refuses, so the caller can say so.
 */
export async function saveAccountLocale(userId: string, locale: Locale | null): Promise<void> {
  const redis = getRedisClient();
  if (!redis) throw new Error('Redis is not configured.');
  await redis.command(locale ? ['HSET', ACCOUNTS, userId, locale] : ['HDEL', ACCOUNTS, userId]);
}

/**
 * Every account language, by Discord user id, for the bot's periodic sync. Read with HSCAN so a large hash never
 * blocks Redis in one call; stops at `ACCOUNT_LOCALE_LIST_LIMIT` entries (`complete: false`). Fields that are not a
 * Discord id or a known language are skipped. Throws when Redis is missing or a read fails.
 */
export async function listAccountLocales(
  limit = ACCOUNT_LOCALE_LIST_LIMIT,
): Promise<{ locales: Record<string, Locale>; complete: boolean }> {
  const redis = getRedisClient();
  if (!redis) throw new Error('Redis is not configured.');
  const locales: Record<string, Locale> = {};
  let count = 0;
  let cursor = '0';
  do {
    const reply = (await redis.command(['HSCAN', ACCOUNTS, cursor, 'COUNT', 1000])) as [string, unknown[]];
    if (!Array.isArray(reply) || !Array.isArray(reply[1])) throw new Error('Unexpected HSCAN reply.');
    cursor = String(reply[0]);
    const flat = reply[1];
    for (let index = 0; index + 1 < flat.length; index += 2) {
      const field = String(flat[index]);
      const value = flat[index + 1];
      // HSCAN may return a field twice across pages; the object keeps one copy and the count follows it.
      if (!/^\d{15,25}$/.test(field) || !isLocale(value) || field in locales) continue;
      if (count >= limit) return { locales, complete: false };
      locales[field] = value;
      count += 1;
    }
  } while (cursor !== '0');
  return { locales, complete: true };
}

/** The language for this request. Never throws: a storage hiccup falls back to the cookie and browser languages. */
export async function requestLocale(userId?: string | null): Promise<Locale> {
  try {
    const [store, requestHeaders] = await Promise.all([cookies(), headers()]);
    const cookie = store.get(LOCALE_COOKIE)?.value ?? null;
    // The account choice is shared with the bot (#115), so it wins over this browser's cookie when signed in.
    const account = userId ? await readAccountLocale(userId) : null;
    return resolveLocale({ cookie: account ?? cookie, account, acceptLanguage: requestHeaders.get('accept-language') });
  } catch {
    return 'en';
  }
}

const bodySchema = z.object({ locale: z.enum(LOCALES) }).strict();

/** POST /api/v2/language: `{ locale }`. Works signed out (cookie only). */
export async function postLocale(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await currentSession().catch(() => null);
  const address = getClientAddress({
    headers: { 'x-forwarded-for': request.headers.get('x-forwarded-for') ?? undefined },
  });
  const limit = await checkRateLimit(`language:${session?.user.id ?? address}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed) throw new AppError('Too many language changes. Wait a minute.', 429, 'RATE_LIMITED', true);
  const bytes = await readBoundedBody(request, 256);
  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(JSON.parse(new TextDecoder().decode(bytes ?? new Uint8Array())));
  } catch {
    throw new AppError(`Choose one of: ${LOCALES.join(', ')}.`, 400, 'INVALID_LOCALE', true);
  }
  let saved = false;
  if (session) {
    try {
      const redis = getRedisClient();
      if (redis) {
        await redis.command(['HSET', ACCOUNTS, session.user.id, parsed.locale]);
        saved = true;
      }
    } catch (error) {
      log.warn('Could not save the account language; the browser keeps it.', { error });
    }
  }
  const store = await cookies();
  store.set(LOCALE_COOKIE, parsed.locale, {
    path: '/',
    maxAge: YEAR,
    sameSite: 'lax',
    httpOnly: false,
    secure: new URL(request.url).protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https',
  });
  return json({ ok: true, locale: parsed.locale, account: saved });
}
