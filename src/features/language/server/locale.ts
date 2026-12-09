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
 * account so another device starts in it too. Order: cookie, account, the browser's `Accept-Language`, English.
 */
const log = createLogger('LANGUAGE');
const ACCOUNTS = 'arrakis:locale:v1';
const YEAR = 365 * 86_400;

export async function readAccountLocale(userId: string): Promise<Locale | null> {
  try {
    const value = await getRedisClient()?.command(['HGET', ACCOUNTS, userId]);
    return isLocale(value) ? value : null;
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

/** The language for this request. Never throws: a storage hiccup falls back to the browser's languages. */
export async function requestLocale(userId?: string | null): Promise<Locale> {
  try {
    const [store, requestHeaders] = await Promise.all([cookies(), headers()]);
    const cookie = store.get(LOCALE_COOKIE)?.value ?? null;
    const account = !isLocale(cookie) && userId ? await readAccountLocale(userId) : null;
    return resolveLocale({ cookie, account, acceptLanguage: requestHeaders.get('accept-language') });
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
