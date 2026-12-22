import '../../../lib/assert-server';
import { timingSafeEqual } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { checkRateLimit, getClientAddress } from '../../../lib/security/rate-limit';
import { json } from '../../../server/http';
import { refuseWebhook, webhookBlockedResponse, webhookPenalty } from '../../../server/webhook-guard';
import { easternMidnight, easternParts } from '../../../lib/time/eastern';

/**
 * Ko-fi webhook (Kenny, 2.0.40): Ko-fi posts every completed payment here, and the bot thanks the supporter in Discord
 * from the `/api/v1/bot/donations` feed.
 *
 * Ko-fi sends `application/x-www-form-urlencoded` with one `data` field holding the payment as JSON. It is not signed:
 * the only proof that it came from Ko-fi is `verification_token`, the plain-text token from Ko-fi's API page
 * (`KOFI_VERIFICATION_TOKEN`). Ko-fi retries with the same `message_id` until it gets a 200, so each id is kept once.
 *
 * Only what a thank-you needs is kept. The supporter's email, shipping address, Ko-fi transaction id and shop item
 * codes are never stored. When the supporter chose a private payment (`is_public` false) their name, message and
 * Discord account are dropped too, as Ko-fi requires; the amount still counts toward the month's totals.
 */

export type DonationKind = 'tip' | 'subscription' | 'commission' | 'shop';

export type KofiDonation = {
  /** Ko-fi's `message_id`, the same across retries. */
  id: string;
  receivedAt: string;
  kind: DonationKind;
  /** Decimal text with up to two places, as Ko-fi sends it ("5.00"). */
  amount: string;
  currency: string;
  public: boolean;
  /** Null when the payment is private or Ko-fi sent no name. */
  name: string | null;
  message: string | null;
  /** Membership tier name for subscriptions. */
  tier: string | null;
  /** True on the first payment of a new membership. */
  firstPayment: boolean;
  /** The supporter's Discord user id when they connected Discord on Ko-fi and the payment is public. */
  discordUserId: string | null;
  /** Ko-fi's "Send a test" button: announced as a test, never counted. */
  test: boolean;
};

const KIND: Record<string, DonationKind> = {
  Donation: 'tip',
  Tip: 'tip',
  Subscription: 'subscription',
  Commission: 'commission',
  'Shop Order': 'shop',
};
/** Ko-fi's test payments all carry this placeholder transaction id. */
const TEST_TRANSACTION_ID = '00000000-1111-2222-3333-444444444444';
const MAX_WEBHOOK_BYTES = 64_000;
const MESSAGE_ID = /^[A-Za-z0-9-]{8,80}$/;
const AMOUNT = /^\d{1,9}(?:\.\d{1,2})?$/;
const CURRENCY = /^[A-Z]{3}$/;
const DISCORD_ID = /^\d{17,20}$/;
const MAX_NAME = 64;
const MAX_MESSAGE = 300;

const DONATIONS_KEY = 'arrakis:kofi:donations';
const SEEN_KEY = 'arrakis:kofi:seen:';
const SEEN_TTL_SECONDS = 30 * 86_400;
/** Donations are kept for 400 days (month totals and a year back), then dropped. */
const KEEP_MS = 400 * 86_400_000;
/** What the bot feed serves: payments from the last two days, newest last. */
export const FEED_WINDOW_MS = 2 * 86_400_000;
const FEED_LIMIT = 50;
const MONTH_LIMIT = 5_000;

const log = createLogger('KOFI');
const globals = globalThis as typeof globalThis & { arrakisKofiDonations?: KofiDonation[] };

/** Plain one-line text: control and zero-width characters out, whitespace collapsed, bounded. */
function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const text = value
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return null;
  return [...text].slice(0, max).join('');
}

/** Constant-time token check; only the length, never a matching prefix, affects timing. */
export function validKofiToken(expected: string, provided: unknown): boolean {
  if (typeof provided !== 'string' || provided.length > 256) return false;
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(provided, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

export type ParsedKofi =
  { ok: true; donation: KofiDonation } | { ok: false; status: number; error: string; ignored?: boolean };

/** Turns Ko-fi's `data` object into the record that is kept; the token has already been checked. */
export function parseKofiPayment(payload: Record<string, unknown>, receivedAt: number): ParsedKofi {
  const id = typeof payload.message_id === 'string' && MESSAGE_ID.test(payload.message_id) ? payload.message_id : null;
  if (!id) return { ok: false, status: 400, error: 'Missing message_id.' };
  const kind = typeof payload.type === 'string' ? KIND[payload.type] : undefined;
  // An unknown future type is answered 200 so Ko-fi stops retrying, and simply not announced.
  if (!kind) return { ok: false, status: 200, error: 'Payment type not handled.', ignored: true };
  const amount = typeof payload.amount === 'string' ? payload.amount.trim() : '';
  const currency = typeof payload.currency === 'string' ? payload.currency.trim().toUpperCase() : '';
  if (!AMOUNT.test(amount) || !CURRENCY.test(currency)) return { ok: false, status: 400, error: 'Invalid amount.' };
  const isPublic = payload.is_public !== false;
  const discord = typeof payload.discord_userid === 'string' ? payload.discord_userid.trim() : '';
  return {
    ok: true,
    donation: {
      id,
      receivedAt: new Date(receivedAt).toISOString(),
      kind,
      amount,
      currency,
      public: isPublic,
      name: isPublic ? cleanText(payload.from_name, MAX_NAME) : null,
      message: isPublic ? cleanText(payload.message, MAX_MESSAGE) : null,
      tier: kind === 'subscription' ? cleanText(payload.tier_name, MAX_NAME) : null,
      firstPayment: kind === 'subscription' && payload.is_first_subscription_payment === true,
      discordUserId: isPublic && DISCORD_ID.test(discord) ? discord : null,
      test: payload.kofi_transaction_id === TEST_TRANSACTION_ID,
    },
  };
}

/** Keeps a payment once. False when this `message_id` was already kept (a Ko-fi retry). */
export async function recordDonation(donation: KofiDonation): Promise<boolean> {
  const redis = getRedisClient();
  const at = Date.parse(donation.receivedAt);
  if (!redis) {
    const list = (globals.arrakisKofiDonations ??= []);
    if (list.some((entry) => entry.id === donation.id)) return false;
    list.push(donation);
    while (list.length && Date.parse(list[0].receivedAt) < at - KEEP_MS) list.shift();
    return true;
  }
  const claimed = await redis.set(`${SEEN_KEY}${donation.id}`, at, { ex: SEEN_TTL_SECONDS, nx: true });
  if (claimed === null) return false;
  try {
    await redis.zadd(DONATIONS_KEY, { score: at, member: donation });
    await redis.zremrangebyscore(DONATIONS_KEY, 0, at - KEEP_MS);
  } catch (error) {
    // Let Ko-fi's retry try again rather than lose the payment.
    await redis.del(`${SEEN_KEY}${donation.id}`).catch(() => undefined);
    throw error;
  }
  return true;
}

/** Kept payments received between `from` and `to` (ms), oldest first. */
export async function readDonations(from: number, to: number, limit: number): Promise<KofiDonation[]> {
  const redis = getRedisClient();
  if (!redis)
    return (globals.arrakisKofiDonations ?? [])
      .filter((entry) => {
        const at = Date.parse(entry.receivedAt);
        return at >= from && at <= to;
      })
      .slice(-limit);
  // Newest `limit` first from Redis, then put back in time order.
  const newest = await redis.zrange<KofiDonation[]>(DONATIONS_KEY, from, to, {
    byScore: true,
    reverse: true,
    limit,
  });
  return newest.reverse();
}

/** Whole cents of a decimal amount ("5" -> 500, "5.5" -> 550). */
function cents(amount: string): number {
  const [whole, fraction = ''] = amount.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export type MonthTotals = {
  /** Start of the current calendar month, UTC. */
  since: string;
  /** Real (not test) payments this month. */
  count: number;
  /** One total per currency, largest first. */
  totals: Array<{ currency: string; amount: string }>;
};

export function monthTotals(donations: readonly KofiDonation[], now: number): MonthTotals {
  const eastern = easternParts(now);
  const since = easternMidnight(eastern.year, eastern.month, 1);
  const sums = new Map<string, number>();
  let count = 0;
  for (const donation of donations) {
    if (donation.test || Date.parse(donation.receivedAt) < since) continue;
    count += 1;
    sums.set(donation.currency, (sums.get(donation.currency) ?? 0) + cents(donation.amount));
  }
  const totals = [...sums.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([currency, value]) => ({
      currency,
      amount: `${Math.floor(value / 100)}.${String(value % 100).padStart(2, '0')}`,
    }));
  return { since: new Date(since).toISOString(), count, totals };
}

const SUPPORTER_CACHE_MS = 5 * 60_000;
const supporterCache = globals as typeof globals & { arrakisKofiSupporters?: { at: number; ids: Set<string> } };

/**
 * Discord accounts that supported on Ko-fi in the kept history (400 days): real payments only, and only public ones,
 * since private payments never keep a Discord account. Read at most every five minutes.
 */
export async function kofiSupporterIds(now = Date.now()): Promise<ReadonlySet<string>> {
  const hit = supporterCache.arrakisKofiSupporters;
  if (hit && now - hit.at < SUPPORTER_CACHE_MS) return hit.ids;
  const ids = new Set<string>();
  for (const donation of await readDonations(now - KEEP_MS, now, MONTH_LIMIT))
    if (!donation.test && donation.discordUserId) ids.add(donation.discordUserId);
  supporterCache.arrakisKofiSupporters = { at: now, ids };
  return ids;
}

/** Test hook. */
export function resetKofiSupporterCache(): void {
  delete supporterCache.arrakisKofiSupporters;
}

/** The bot feed: recent payments to thank, and this month's totals. */
export async function donationFeed(now = Date.now()): Promise<{ donations: KofiDonation[]; month: MonthTotals }> {
  const eastern = easternParts(now);
  const monthStart = easternMidnight(eastern.year, eastern.month, 1);
  const from = Math.min(monthStart, now - FEED_WINDOW_MS);
  const all = await readDonations(from, now, MONTH_LIMIT);
  return {
    donations: all.filter((entry) => Date.parse(entry.receivedAt) >= now - FEED_WINDOW_MS).slice(-FEED_LIMIT),
    month: monthTotals(all, now),
  };
}

async function readForm(request: Request): Promise<URLSearchParams | null> {
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_WEBHOOK_BYTES) return null;
  const body = await request.arrayBuffer();
  if (body.byteLength > MAX_WEBHOOK_BYTES) return null;
  return new URLSearchParams(Buffer.from(body).toString('utf8'));
}

export async function kofiWebhook(request: Request, now: () => number = Date.now): Promise<Response> {
  const expected = getServerEnv().KOFI_VERIFICATION_TOKEN;
  if (!expected) return json({ ok: false, error: 'Ko-fi webhook is not configured.' }, 404);
  const client = getClientAddress({
    headers: { 'x-forwarded-for': request.headers.get('x-forwarded-for') ?? undefined },
  });
  // Abuse limits (#119): a blocked address is answered before anything else is read, and every refusal up to the
  // token check counts against the caller. Ko-fi sends one post per payment, so 20 a minute is ample.
  const penalty = await webhookPenalty('kofi', client);
  if (penalty) return refuseWebhook('kofi', client, 'blocked', webhookBlockedResponse(penalty));
  if (!(await checkRateLimit(`${client}:support:kofi`, { limit: 20, windowMs: 60_000 })).allowed)
    return refuseWebhook('kofi', client, 'rate-limited', json({ ok: false, error: 'Too many requests.' }, 429));
  const type = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/x-www-form-urlencoded')
    return refuseWebhook('kofi', client, 'malformed', json({ ok: false, error: 'Expected a form post.' }, 415));
  const form = await readForm(request);
  if (!form) return refuseWebhook('kofi', client, 'too-large', json({ ok: false, error: 'Payload too large.' }, 413));
  let payload: unknown;
  try {
    payload = JSON.parse(form.get('data') ?? '');
  } catch {
    return refuseWebhook('kofi', client, 'malformed', json({ ok: false, error: 'Invalid data.' }, 400));
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload))
    return refuseWebhook('kofi', client, 'malformed', json({ ok: false, error: 'Invalid data.' }, 400));
  const data = payload as Record<string, unknown>;
  if (!validKofiToken(expected, data.verification_token))
    return refuseWebhook('kofi', client, 'bad-secret', json({ ok: false, error: 'Invalid verification token.' }, 401));
  const parsed = parseKofiPayment(data, now());
  if (!('donation' in parsed)) {
    if (parsed.ignored) return json({ ok: true, ignored: true });
    return json({ ok: false, error: parsed.error }, parsed.status);
  }
  const { donation } = parsed;
  const kept = await recordDonation(donation);
  if (kept)
    log.info(
      `Ko-fi ${donation.test ? 'test ' : ''}${donation.kind} received: ${donation.amount} ${donation.currency}${donation.public ? '' : ' (private)'}.`,
    );
  return json({ ok: true, duplicate: !kept });
}
