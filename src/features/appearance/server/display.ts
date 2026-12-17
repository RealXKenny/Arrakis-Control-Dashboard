import '../../../lib/assert-server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { checkRateLimit, getClientAddress } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json } from '../../../server/http';
import { currentSession } from '../../auth/server/session';
import {
  DEFAULT_DISPLAY,
  DISPLAY_COOKIE,
  MOTION_CHOICES,
  TEXT_SIZES,
  parseDisplay,
  serializeDisplay,
  type DisplayPreference,
} from '../display';

/**
 * Text size and reduced motion (#174, #175), saved per Discord account in one Redis hash (`arrakis:display:v1`,
 * field = Discord user ID, value = `<textSize>.<motion>`, no expiry, like the account language) and in a cookie on the
 * browser. Signed in, the account wins so a change on one device reaches the others on their next page; if the account
 * cannot be read the cookie is used. Signed out, only the cookie. Reads never throw: a storage failure shows defaults.
 */
const log = createLogger('APPEARANCE');
export const DISPLAY_ACCOUNTS = 'arrakis:display:v1';
const YEAR = 365 * 86_400;

export async function readAccountDisplay(userId: string): Promise<DisplayPreference | null | undefined> {
  try {
    const redis = getRedisClient();
    if (!redis) return undefined;
    return parseDisplay(await redis.command(['HGET', DISPLAY_ACCOUNTS, userId]));
  } catch {
    // undefined = "could not read", which falls back to the cookie; null = "never chose", which also does.
    return undefined;
  }
}

/** The display settings for this request. Never throws. */
export async function requestDisplay(userId?: string | null): Promise<DisplayPreference> {
  try {
    const store = await cookies();
    const cookie = parseDisplay(store.get(DISPLAY_COOKIE)?.value);
    const account = userId ? await readAccountDisplay(userId) : null;
    return account ?? cookie ?? DEFAULT_DISPLAY;
  } catch {
    return DEFAULT_DISPLAY;
  }
}

const bodySchema = z.object({ textSize: z.enum(TEXT_SIZES), motion: z.enum(MOTION_CHOICES) }).strict();

/**
 * `POST /api/v2/appearance/display` `{ textSize, motion }`: same origin, 256-byte body, 20 changes a minute per
 * account (or address when signed out). Saves on the account when signed in, and always in the cookie. Answers
 * `{ ok, textSize, motion, account }`, where `account` says whether it reached the account.
 */
export async function postDisplay(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await currentSession().catch(() => null);
  const address = getClientAddress({
    headers: { 'x-forwarded-for': request.headers.get('x-forwarded-for') ?? undefined },
  });
  const limit = await checkRateLimit(`display:${session?.user.id ?? address}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed) throw new AppError('Too many display changes. Wait a minute.', 429, 'RATE_LIMITED', true);
  const bytes = await readBoundedBody(request, 256);
  let parsed: DisplayPreference;
  try {
    parsed = bodySchema.parse(JSON.parse(new TextDecoder().decode(bytes ?? new Uint8Array())));
  } catch {
    throw new AppError('Choose a text size and a motion setting.', 400, 'INVALID_DISPLAY', true);
  }
  const value = serializeDisplay(parsed);
  let saved = false;
  if (session) {
    try {
      const redis = getRedisClient();
      if (redis) {
        await redis.command(['HSET', DISPLAY_ACCOUNTS, session.user.id, value]);
        saved = true;
      }
    } catch (error) {
      log.warn('Could not save the display settings on the account; this browser keeps them.', { error });
    }
  }
  const store = await cookies();
  store.set(DISPLAY_COOKIE, value, {
    path: '/',
    maxAge: YEAR,
    sameSite: 'lax',
    httpOnly: true,
    secure: new URL(request.url).protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https',
  });
  return json({ ok: true, ...parsed, account: saved });
}
