import '../../../lib/assert-server';
import { z } from 'zod';
import { NextResponse } from '../../../server/pages-api';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { lookupMarketHistory } from '../../market/server/history-lookup';
import { refuseBotRequest } from './auth';

/**
 * Observed market price history for the bot's `/market history`: the best match for the member's search, its current
 * lowest ask and hourly observed lows over the last five days, with a link to the market planner. Shared exchange data
 * only (names, grades, prices and stock); never seller IDs or names.
 */
const querySchema = z
  .object({
    userId: z.string().regex(/^\d{15,25}$/),
    q: z.string().trim().min(2).max(100),
    grade: z
      .string()
      .regex(/^[0-9]{1,2}$/)
      .optional(),
  })
  .strict();

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:market-history', limit: 60 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return answer({ error: 'Send userId and a search of 2 to 100 characters.' }, 400);
  const { userId, q, grade } = parsed.data;
  // A few lookups a minute per member, so one person cannot spend the Console budget for everyone.
  const limit = await checkRateLimit(`bot:v1:market-history:${userId}`, { limit: 6, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited', retryAfter: limit.retryAfter }, 429);
  let history;
  try {
    history = await lookupMarketHistory(q, grade === undefined ? null : Number(grade));
  } catch {
    return answer({ status: 'unavailable' });
  }
  if (!history.item) return answer({ status: 'not-found' });
  return answer({ status: 'ok', generatedAt: new Date().toISOString(), ...history });
}
