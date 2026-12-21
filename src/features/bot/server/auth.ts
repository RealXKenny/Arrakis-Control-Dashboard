import '../../../lib/assert-server';
import { timingSafeEqual } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { checkRateLimit } from '../../../lib/security/rate-limit';

/**
 * Bearer `BOT_API_TOKEN` check shared by every `/api/v1/bot/*` route. Returns a response to send when the request is
 * refused, or null when the bot may go on. A service credential never stands in for a browser session.
 */
export async function refuseBotRequest(
  req: { headers: Record<string, unknown> },
  budget: { key: string; limit: number },
) {
  const expected = getServerEnv().BOT_API_TOKEN;
  if (!expected) return NextResponse.json({ error: 'Bot API is disabled.', code: 'BOT_API_DISABLED' }, { status: 503 });
  const authorization = req.headers.authorization;
  const match =
    typeof authorization === 'string' && authorization.length <= 263 ? /^Bearer ([^\s]+)$/.exec(authorization) : null;
  // Compare token bytes directly; only their length, never a matching prefix, affects timing.
  const provided = Buffer.from(match?.[1] ?? '', 'utf8');
  const configured = Buffer.from(expected, 'utf8');
  const valid = provided.length === configured.length && timingSafeEqual(provided, configured);
  if (!match || !valid) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      {
        status: 401,
        headers: { 'WWW-Authenticate': 'Bearer realm="arrakis-bot"' },
      },
    );
  }
  // Separate credential budget remains shared across workers and bot source addresses.
  const limit = await checkRateLimit(budget.key, { limit: budget.limit, windowMs: 60_000 });
  if (!limit.allowed)
    return NextResponse.json(
      {
        error: limit.storageUnavailable
          ? 'Request protection is temporarily unavailable.'
          : 'Bot request budget exhausted.',
        code: limit.storageUnavailable ? 'RATE_LIMIT_UNAVAILABLE' : 'RATE_LIMITED',
      },
      {
        status: limit.storageUnavailable ? 503 : 429,
        headers: { 'Retry-After': String(limit.retryAfter) },
      },
    );
  return null;
}
