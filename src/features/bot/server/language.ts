import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { LOCALES } from '../../../lib/i18n/locales';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { NextResponse } from '../../../server/pages-api';
import { listAccountLocales, loadAccountLocale, saveAccountLocale } from '../../language/server/locale';
import { refuseBotRequest } from './auth';

/**
 * The language a member picked, shared between the dashboard and the bot (bot #115, `/language`).
 *
 * It is the dashboard's account language (`arrakis:locale:v1`, one field per Discord user id, written by the footer
 * picker through `POST /api/v2/language`). The bot reads and changes it here, and a signed-in dashboard page prefers it
 * over the browser's cookie (`requestLocale`), so a choice made on either side shows on both. No dashboard account is
 * needed: the field is keyed by the Discord id the bot names, and the dashboard uses it once that member signs in.
 *
 * - `POST /api/v1/bot/language` `{ userId, action: 'status' | 'set' | 'clear', locale? }`: one member's own choice.
 *   `clear` goes back to following their Discord (and on the dashboard, their browser).
 * - `GET /api/v1/bot/languages`: every member's choice, for the bot's sync every few minutes, because the bot has to
 *   pick a reply's language synchronously while it answers (no lookup per interaction).
 */
const requestSchema = z
  .object({
    userId: z.string().regex(/^\d{15,25}$/),
    action: z.enum(['status', 'set', 'clear']),
    locale: z.enum(LOCALES).optional(),
  })
  .strict()
  .refine((value) => (value.action === 'set') === (value.locale !== undefined), 'locale goes with set only');

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

function languagePageUrl(): string {
  // The footer picker is on every page; the Portal is the page a member lands on.
  return new URL('/', getServerEnv().APP_URL ?? 'http://localhost:3000').toString();
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:language', limit: 120 });
  if (refused) return refused;
  const input = requestSchema.safeParse(req.body);
  if (!input.success) return answer({ error: 'Invalid language request.' }, 400);
  const { userId, action, locale } = input.data;
  // A member's own budget, so one member changing back and forth cannot use up the bot's shared budget.
  const limit = await checkRateLimit(`bot:v1:language:${userId}`, { limit: 10, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited', retryAfter: limit.retryAfter }, 429);
  try {
    if (action === 'status')
      return answer({ status: 'ok', locale: await loadAccountLocale(userId), url: languagePageUrl() });
    const chosen = action === 'set' ? locale! : null;
    await saveAccountLocale(userId, chosen);
    void recordAudit({
      event: 'language.account_changed',
      outcome: 'success',
      actor: userId,
      data: { locale: chosen ?? 'automatic', source: 'discord' },
    });
    return answer({ status: 'ok', locale: chosen, url: languagePageUrl() });
  } catch {
    return answer({ status: 'unavailable' });
  }
}

export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:languages', limit: 30 });
  if (refused) return refused;
  try {
    const { locales, complete } = await listAccountLocales();
    return answer({ status: 'ok', complete, locales });
  } catch {
    return answer({ status: 'unavailable' });
  }
}
