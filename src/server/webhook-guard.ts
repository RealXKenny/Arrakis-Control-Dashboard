import '../lib/assert-server';
import { createHash, randomUUID } from 'node:crypto';
import { getServerEnv } from '../config/env';
import { discordContainer } from '../lib/discord-components';
import { createLogger } from '../lib/logger';
import { getRedisClient } from '../lib/redis/client';
import { recordAudit } from '../lib/security/audit';
import { UNKNOWN_CLIENT_ADDRESS } from '../lib/security/rate-limit';
import { syncDiscordAnnouncement } from './integrations/discord-bot';
import { json } from './http';

/**
 * Abuse limits and staff alerts for the incoming webhooks (#119, January 2027 roadmap).
 *
 * The Ko-fi, GitHub release and Dune Docker webhooks are public URLs: anyone can post to them, and only a shared
 * secret tells a real delivery from a forged one. Each handler already had a per-address rate limit; this module adds
 * what happens when a caller keeps getting it wrong.
 *
 * - **Slow down.** Every refused delivery (wrong secret, stale or malformed delivery, oversized body, rate limited)
 *   is a strike against the caller's address for that webhook. {@link WEBHOOK_GUARD}.strikes strikes within
 *   `strikeWindowMs` put the address in a penalty box for `blockMs`: every request from it is answered 429 with
 *   `Retry-After` before the body is read or the secret is checked, so a guessing caller gets no further answers.
 *   Real senders are not affected: Ko-fi, GitHub and the Console send the right secret, and a forger cannot spend
 *   their budget because the limit is keyed by the forger's own address (the trusted-proxy address from
 *   `getClientAddress`, which a forged `X-Forwarded-For` cannot choose).
 * - **Log.** The first strike of a window, the strike that blocks an address and the start of an incident are
 *   logged, not every request, so an attacker cannot flood the logs.
 * - **One alert per incident.** An incident opens when an address is blocked or when one webhook sees
 *   `incidentRejections` refusals within `strikeWindowMs` from any mix of addresses (a spread-out attack). Opening
 *   is a Redis SET NX, so exactly one request across all dashboard instances raises the alert: one audit event
 *   (`webhook.abuse_incident`, in Staff > Audit log) and, when `WEBHOOK_ALERT_CHANNEL_ID` is set, one Discord post
 *   in that staff channel. Every later refusal keeps the incident open for another `incidentQuietMs`; only after
 *   that long without a refusal can a new incident (and a new alert) start.
 *
 * The caller whose address cannot be told (`unknown`, no trusted proxy entry) is never put in the penalty box,
 * because every request would then share that one address and a forger could lock out the real sender. Its
 * refusals still count towards an incident.
 *
 * Without Redis (development, tests) the same rules run in this process's memory.
 */

export type WebhookSource = 'kofi' | 'release' | 'dune-docker';
export type WebhookRejection = 'bad-secret' | 'stale' | 'malformed' | 'too-large' | 'rate-limited' | 'blocked';

export const WEBHOOK_GUARD = {
  /** Refusals from one address within the strike window that block it. */
  strikes: 5,
  strikeWindowMs: 10 * 60_000,
  /** How long a blocked address is refused without being looked at. */
  blockMs: 15 * 60_000,
  /** Refusals for one webhook, from any addresses, within the strike window that open an incident. */
  incidentRejections: 20,
  /** An incident ends after this long without a refusal. */
  incidentQuietMs: 60 * 60_000,
} as const;

const LABEL: Record<WebhookSource, string> = {
  kofi: 'Ko-fi donations',
  release: 'GitHub release',
  'dune-docker': 'Dune Docker updates',
};
const REASON: Record<WebhookRejection, string> = {
  'bad-secret': 'wrong or missing secret',
  stale: 'delivery too old',
  malformed: 'malformed delivery',
  'too-large': 'body too large',
  'rate-limited': 'too many requests',
  blocked: 'blocked address kept sending',
};

const log = createLogger('WEBHOOKS');

/** Addresses are hashed into keys so Redis holds no client addresses for these short-lived counters. */
function clientTag(client: string): string {
  return createHash('sha256').update(client).digest('hex').slice(0, 24);
}

/** One hash tag keeps every key of a webhook in one Redis Cluster slot, as the Lua script needs. */
export function webhookGuardKeys(source: WebhookSource, client: string) {
  const base = `arrakis:{webhook-guard:${source}}`;
  const tag = clientTag(client);
  return {
    strikes: `${base}:strikes:${tag}`,
    block: `${base}:block:${tag}`,
    total: `${base}:total`,
    incident: `${base}:incident`,
  };
}

/*
 * KEYS: strikes, block, total, incident. ARGV: strike window, strikes, block ms, incident rejections, incident quiet
 * ms, new incident id, whether this address may be blocked ("1"/"0").
 * Returns {strikes, newly blocked 0/1, webhook total, newly opened incident 0/1}.
 */
const REJECT_SCRIPT = `-- webhook-guard-reject
local strikes = redis.call('INCR', KEYS[1])
if redis.call('PTTL', KEYS[1]) < 0 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
local blocked = 0
if ARGV[7] == '1' and strikes >= tonumber(ARGV[2]) then
  if redis.call('SET', KEYS[2], '1', 'PX', ARGV[3], 'NX') then blocked = 1 end
end
local total = redis.call('INCR', KEYS[3])
if redis.call('PTTL', KEYS[3]) < 0 then redis.call('PEXPIRE', KEYS[3], ARGV[1]) end
local opened = 0
if blocked == 1 or total >= tonumber(ARGV[4]) then
  if redis.call('SET', KEYS[4], ARGV[6], 'PX', ARGV[5], 'NX') then opened = 1 end
end
if opened == 0 then redis.call('PEXPIRE', KEYS[4], ARGV[5]) end
return {strikes, blocked, total, opened}
`;

type Counter = { count: number; resetAt: number };
type MemoryState = {
  counters: Map<string, Counter>;
  until: Map<string, number>;
};
const globals = globalThis as typeof globalThis & { arrakisWebhookGuard?: MemoryState };
function memory(): MemoryState {
  return (globals.arrakisWebhookGuard ??= { counters: new Map(), until: new Map() });
}

/** Forgets the in-memory counters (tests). */
export function resetWebhookGuardForTests(): void {
  delete globals.arrakisWebhookGuard;
}

function bump(state: MemoryState, key: string, windowMs: number, now: number): number {
  const current = state.counters.get(key);
  const counter = !current || current.resetAt <= now ? { count: 0, resetAt: now + windowMs } : current;
  counter.count += 1;
  state.counters.set(key, counter);
  if (state.counters.size > 10_000)
    for (const [entry, value] of state.counters) if (value.resetAt <= now) state.counters.delete(entry);
  return counter.count;
}

/** Sets an expiry once (NX), like the Lua SET ... NX PX: true when it was not set before. */
function claimUntil(state: MemoryState, key: string, ms: number, now: number): boolean {
  if ((state.until.get(key) ?? 0) > now) return false;
  state.until.set(key, now + ms);
  return true;
}

type Outcome = { strikes: number; blocked: boolean; total: number; opened: boolean };

async function count(source: WebhookSource, client: string, now: number): Promise<Outcome> {
  const keys = webhookGuardKeys(source, client);
  const blockable = client !== UNKNOWN_CLIENT_ADDRESS;
  const redis = getRedisClient();
  if (redis) {
    const result = await redis.eval(
      REJECT_SCRIPT,
      [keys.strikes, keys.block, keys.total, keys.incident],
      [
        WEBHOOK_GUARD.strikeWindowMs,
        WEBHOOK_GUARD.strikes,
        WEBHOOK_GUARD.blockMs,
        WEBHOOK_GUARD.incidentRejections,
        WEBHOOK_GUARD.incidentQuietMs,
        randomUUID(),
        blockable ? '1' : '0',
      ],
    );
    if (!Array.isArray(result) || result.length !== 4) throw new Error('Invalid webhook guard response');
    const [strikes, blocked, total, opened] = result.map(Number);
    return { strikes, blocked: blocked === 1, total, opened: opened === 1 };
  }
  const state = memory();
  const strikes = bump(state, keys.strikes, WEBHOOK_GUARD.strikeWindowMs, now);
  const blocked =
    blockable && strikes >= WEBHOOK_GUARD.strikes && claimUntil(state, keys.block, WEBHOOK_GUARD.blockMs, now);
  const total = bump(state, keys.total, WEBHOOK_GUARD.strikeWindowMs, now);
  let opened = false;
  if (blocked || total >= WEBHOOK_GUARD.incidentRejections)
    opened = claimUntil(state, keys.incident, WEBHOOK_GUARD.incidentQuietMs, now);
  if (!opened && (state.until.get(keys.incident) ?? 0) > now)
    state.until.set(keys.incident, now + WEBHOOK_GUARD.incidentQuietMs);
  return { strikes, blocked, total, opened };
}

/**
 * Seconds a blocked address must still wait, or 0 when it may be served. Storage errors let the request through to
 * the handler's own checks (which still refuse a wrong secret), so an outage of the counters cannot stop real
 * deliveries.
 */
export async function webhookPenalty(source: WebhookSource, client: string, now = Date.now()): Promise<number> {
  if (client === UNKNOWN_CLIENT_ADDRESS) return 0;
  const key = webhookGuardKeys(source, client).block;
  try {
    const redis = getRedisClient();
    if (redis) {
      const ttl = Number(await redis.command(['PTTL', key]));
      return Number.isFinite(ttl) && ttl > 0 ? Math.ceil(ttl / 1000) : 0;
    }
    const until = memory().until.get(key) ?? 0;
    return until > now ? Math.ceil((until - now) / 1000) : 0;
  } catch {
    return 0;
  }
}

/** The answer for a blocked address: no detail beyond when to come back. */
export function webhookBlockedResponse(retryAfterSeconds: number): Response {
  const response = json({ ok: false, error: 'Too many refused requests. Try again later.' }, 429);
  response.headers.set('Retry-After', String(Math.max(1, retryAfterSeconds)));
  return response;
}

/** Staff alert text: what happened and what to check, never the caller's full address or any payload. */
export function incidentMessage(source: WebhookSource, reason: WebhookRejection, outcome: Outcome): string[] {
  return [
    `# Webhook abuse: ${LABEL[source]}`,
    [
      outcome.blocked
        ? `One address was refused ${outcome.strikes} times in ${WEBHOOK_GUARD.strikeWindowMs / 60_000} minutes and is blocked for ${WEBHOOK_GUARD.blockMs / 60_000} minutes.`
        : `This webhook refused ${outcome.total} requests in ${WEBHOOK_GUARD.strikeWindowMs / 60_000} minutes.`,
      `Latest reason: ${REASON[reason]}.`,
      `No further alert is sent until this webhook has been quiet for ${WEBHOOK_GUARD.incidentQuietMs / 60_000} minutes.`,
    ].join('\n'),
    'Check Staff > Audit log (search `webhook.`) for the details. If the secret may have leaked, rotate it in the sender and in the dashboard settings.',
  ];
}

async function alertStaff(source: WebhookSource, reason: WebhookRejection, outcome: Outcome, client: string) {
  await recordAudit({
    event: 'webhook.abuse_incident',
    outcome: 'denied',
    ip: client === UNKNOWN_CLIENT_ADDRESS ? undefined : client,
    data: { source, reason, refused: outcome.total, strikes: outcome.strikes, blocked: outcome.blocked },
  });
  const channel = getServerEnv().WEBHOOK_ALERT_CHANNEL_ID;
  if (!channel) return;
  // A fresh state key per incident: the announcement helper then posts once (its nonce and lease stop doubles).
  const result = await syncDiscordAnnouncement(
    `arrakis:{webhook-guard:${source}}:alert:${randomUUID()}`,
    channel,
    discordContainer(incidentMessage(source, reason, outcome), [], 0xd9534f),
  );
  if (result.status !== 'sent' && result.status !== 'unconfigured')
    log.warn('The webhook abuse alert could not be posted to Discord.', { source, outcome: result.status });
}

/**
 * Counts a refused webhook request and returns the response to send. Logging and the staff alert never delay or
 * change that response, and a failure to count is logged and ignored (the request is refused either way).
 */
export async function refuseWebhook(
  source: WebhookSource,
  client: string,
  reason: WebhookRejection,
  response: Response,
  now = Date.now(),
): Promise<Response> {
  let outcome: Outcome;
  try {
    outcome = await count(source, client, now);
  } catch (error) {
    log.warn('Webhook abuse counters are unavailable.', {
      source,
      reason: error instanceof Error ? error.message : 'error',
    });
    return response;
  }
  if (outcome.strikes === 1 && reason !== 'blocked')
    log.warn(`Refused a ${LABEL[source]} webhook request: ${REASON[reason]}.`, { source, client: clientTag(client) });
  if (outcome.blocked) {
    log.warn(`Blocked an address on the ${LABEL[source]} webhook after ${outcome.strikes} refused requests.`, {
      source,
      client: clientTag(client),
      minutes: WEBHOOK_GUARD.blockMs / 60_000,
    });
    void recordAudit({
      event: 'webhook.client_blocked',
      outcome: 'denied',
      ip: client === UNKNOWN_CLIENT_ADDRESS ? undefined : client,
      data: { source, reason, strikes: outcome.strikes },
    });
  }
  if (outcome.opened) {
    log.error(`Webhook abuse incident on ${LABEL[source]}: ${REASON[reason]}.`, { source, refused: outcome.total });
    void alertStaff(source, reason, outcome, client).catch((error) =>
      log.warn('The webhook abuse alert failed.', { source, reason: error instanceof Error ? error.message : 'error' }),
    );
  }
  return response;
}
