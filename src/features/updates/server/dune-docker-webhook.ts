import '../../../lib/assert-server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { checkRateLimit, getClientAddress } from '../../../lib/security/rate-limit';
import { json } from '../../../server/http';
import { refuseWebhook, webhookBlockedResponse, webhookPenalty } from '../../../server/webhook-guard';
import { providerUrl } from '../../../server/integrations/dunedocker/transport';

/**
 * Dune Docker (RedBlink Console) "Generic JSON" webhook. When the Console's own update check finds a new game build
 * or a new Dune Docker release, it posts here, and the dashboard tells the Console to install it right away.
 *
 * The Console signs the exact raw body: `x-dunedocker-signature: sha256=<hex HMAC-SHA256>`; `sentAt` is covered by
 * the signature, and `id` stays the same across retries ("consoleUpdate:v1.4.76", "gameUpdate:<build>").
 *
 * Console API keys can never start an update (the Console keeps `updates` read-only for keys), so installing signs
 * in like the Console's own page: POST /api/auth/login with the admin password, then the apply route with the session
 * cookie and CSRF token, then sign out.
 */

export type DuneUpdateKind = 'game' | 'console';

const EVENT_KIND: Record<string, DuneUpdateKind> = { gameUpdate: 'game', consoleUpdate: 'console' };
const APPLY_ROUTE: Record<DuneUpdateKind, string> = {
  game: '/api/updates/apply-game',
  console: '/api/updates/apply-stack',
};
const LABEL: Record<DuneUpdateKind, string> = { game: 'Game update', console: 'Dune Docker update' };
const MAX_WEBHOOK_BYTES = 64_000;
/** A delivery signed more than this long ago (or ahead) is refused, so a captured message cannot be replayed later. */
const MAX_CLOCK_SKEW_MS = 10 * 60_000;
const SEEN_KEY = 'arrakis:updates:dune-docker:';
const SEEN_TTL_SECONDS = 30 * 24 * 3_600;
const CONSOLE_TIMEOUT_MS = 8_000;
const PRIVATE_HOST = /^(localhost$|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$|[^.]+$)/i;

const log = createLogger('UPDATES');
const globals = globalThis as typeof globalThis & { arrakisDuneDockerSeen?: Map<string, number> };

/** The Console signs the raw body with HMAC-SHA256; compare in constant time, and only well-formed signatures. */
export function validDuneDockerSignature(secret: string, body: Uint8Array, header: string | null): boolean {
  if (!header || !/^sha256=[0-9a-f]{64}$/.test(header)) return false;
  const expected = createHmac('sha256', secret).update(body).digest();
  return timingSafeEqual(expected, Buffer.from(header.slice(7), 'hex'));
}

/** Which update kinds DUNE_AUTO_UPDATE turns on ("game,console" by default, "off" for none). */
export function autoUpdateKinds(setting: string | undefined): Set<DuneUpdateKind> {
  const value = (setting ?? 'game,console').trim().toLowerCase();
  if (!value || value === 'off' || value === 'false') return new Set();
  return new Set(
    value
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry): entry is DuneUpdateKind => entry === 'game' || entry === 'console'),
  );
}

/** Version text from the payload, reduced to something safe to log. */
function printable(value: unknown): string {
  return typeof value === 'string'
    ? value
        .replace(/[^\w.+:-]/g, '')
        .slice(0, 60)
        .replace(/\n/g, '')
    : '';
}

function clientOf(request: Request): string {
  return getClientAddress({ headers: { 'x-forwarded-for': request.headers.get('x-forwarded-for') ?? undefined } });
}

async function readBody(request: Request): Promise<Uint8Array | null> {
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_WEBHOOK_BYTES) return null;
  const body = new Uint8Array(await request.arrayBuffer());
  return body.byteLength > MAX_WEBHOOK_BYTES ? null : body;
}

/** Claims a delivery id; false when it was handled before (the Console retries with the same id). */
async function claim(id: string): Promise<boolean> {
  const redis = getRedisClient();
  if (redis) return (await redis.set(`${SEEN_KEY}${id}`, Date.now(), { ex: SEEN_TTL_SECONDS, nx: true })) !== null;
  const seen = (globals.arrakisDuneDockerSeen ??= new Map());
  if (seen.has(id)) return false;
  seen.set(id, Date.now());
  return true;
}

async function release(id: string): Promise<void> {
  const redis = getRedisClient();
  if (redis) await redis.del(`${SEEN_KEY}${id}`);
  else globals.arrakisDuneDockerSeen?.delete(id);
}

function sessionCookie(response: Response): string | null {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const lines = headers.getSetCookie?.() ?? [response.headers.get('set-cookie') ?? ''];
  for (const line of lines) {
    const match = /(?:^|,\s*)asc_session=([^;,\s]+)/.exec(line);
    if (match) return `asc_session=${match[1]}`;
  }
  return null;
}

/** The admin password is sent to the Console, so only over HTTPS or to a private/loopback address. */
export function consoleAllowsPassword(base: string): boolean {
  try {
    const url = new URL(base);
    return url.protocol === 'https:' || (url.protocol === 'http:' && PRIVATE_HOST.test(url.hostname));
  } catch {
    return false;
  }
}

/**
 * Signs in to the Console, asks it to install the update, and signs out. Returns the Console's task id when it gave
 * one. The Console itself runs the update as a task (and holds a game update behind its restart queue when players
 * are online, if that queue is on).
 */
export async function applyDuneDockerUpdate(
  kind: DuneUpdateKind,
  fetchImpl: typeof fetch = fetch,
): Promise<{ taskId: string | null }> {
  const env = getServerEnv();
  const base = env.DUNE_API_URL;
  const password = env.DUNE_ADMIN_PASSWORD;
  if (!base || !password) throw new Error('DUNE_API_URL and DUNE_ADMIN_PASSWORD are needed to install updates.');
  if (!consoleAllowsPassword(base))
    throw new Error('DUNE_API_URL must use https:// (or a private address) before the admin password is sent.');
  const call = (route: string, init: RequestInit) =>
    fetchImpl(providerUrl(base, route), {
      ...init,
      method: 'POST',
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(CONSOLE_TIMEOUT_MS),
    });

  const login = await call('/api/auth/login', {
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (!login.ok) throw new Error(`Console sign-in failed (HTTP ${login.status}).`);
  const csrf = ((await login.json().catch(() => ({}))) as { csrfToken?: unknown }).csrfToken;
  const cookie = sessionCookie(login);
  if (!cookie || typeof csrf !== 'string') throw new Error('Console sign-in gave no session.');
  const session = {
    'content-type': 'application/json',
    accept: 'application/json',
    cookie,
    'x-csrf-token': csrf,
  };
  try {
    const applied = await call(APPLY_ROUTE[kind], { headers: session, body: '{}' });
    const answer = (await applied.json().catch(() => ({}))) as { task?: { id?: unknown }; error?: unknown };
    if (!applied.ok) {
      const reason = typeof answer.error === 'string' ? `: ${printable(answer.error.replace(/\s+/g, '_'))}` : '';
      throw new Error(`Console refused the update (HTTP ${applied.status})${reason}.`);
    }
    return { taskId: typeof answer.task?.id === 'string' ? printable(answer.task.id) : null };
  } finally {
    // A Dune Docker update restarts the Console, so a failed sign-out is expected and harmless.
    await call('/api/auth/logout', { headers: session, body: '{}' }).catch(() => undefined);
  }
}

type Delivery = {
  source?: unknown;
  id?: unknown;
  event?: unknown;
  sentAt?: unknown;
  data?: { installed?: unknown; latest?: unknown };
};

export async function duneDockerWebhook(request: Request, fetchImpl: typeof fetch = fetch): Promise<Response> {
  const env = getServerEnv();
  const secret = env.DUNE_WEBHOOK_SECRET;
  if (!secret) return json({ ok: false, error: 'Dune Docker webhook is not configured.' }, 404);
  // Abuse limits (#119): a blocked address is answered before the body is read, and every refusal up to the
  // signature and age checks counts against the caller. The Console sends only on a new build, so 10 a minute is ample.
  const client = clientOf(request);
  const penalty = await webhookPenalty('dune-docker', client);
  if (penalty) return refuseWebhook('dune-docker', client, 'blocked', webhookBlockedResponse(penalty));
  if (!(await checkRateLimit(`${client}:updates:dune-docker`, { limit: 10, windowMs: 60_000 })).allowed)
    return refuseWebhook('dune-docker', client, 'rate-limited', json({ ok: false, error: 'Too many requests.' }, 429));
  const body = await readBody(request);
  if (!body)
    return refuseWebhook('dune-docker', client, 'too-large', json({ ok: false, error: 'Payload too large.' }, 413));
  if (!validDuneDockerSignature(secret, body, request.headers.get('x-dunedocker-signature')))
    return refuseWebhook('dune-docker', client, 'bad-secret', json({ ok: false, error: 'Invalid signature.' }, 401));
  let payload: Delivery;
  try {
    payload = JSON.parse(Buffer.from(body).toString('utf8')) as Delivery;
  } catch {
    return json({ ok: false, error: 'Invalid JSON.' }, 400);
  }
  if (!payload || typeof payload !== 'object' || payload.source !== 'dune-docker')
    return json({ ok: false, error: 'Not a Dune Docker webhook.' }, 400);
  const sentAt = Date.parse(String(payload.sentAt ?? ''));
  if (!Number.isFinite(sentAt) || Math.abs(Date.now() - sentAt) > MAX_CLOCK_SKEW_MS) {
    // A correctly signed but old delivery is a replay or a clock problem: logged every time, and counted (#119).
    log.warn('Rejected a Dune Docker webhook sent too long ago (check both clocks).');
    return refuseWebhook('dune-docker', client, 'stale', json({ ok: false, error: 'Delivery is too old.' }, 401));
  }
  if (payload.event === 'test') {
    log.info('Dune Docker webhook test received.');
    return json({ ok: true });
  }
  const kind = typeof payload.event === 'string' ? EVENT_KIND[payload.event] : undefined;
  if (!kind) return json({ ok: true, ignored: true }, 202);
  const latest = printable(payload.data?.latest) || 'unknown';
  const installed = printable(payload.data?.installed) || 'unknown';
  if (!autoUpdateKinds(env.DUNE_AUTO_UPDATE).has(kind)) {
    log.info(`${LABEL[kind]} ${latest} is available; automatic install is off (DUNE_AUTO_UPDATE).`);
    return json({ ok: true, applied: false, reason: 'disabled' }, 202);
  }
  const id = typeof payload.id === 'string' && /^[\w.:+-]{1,120}$/.test(payload.id) ? payload.id : `${kind}:${latest}`;
  if (!(await claim(id))) return json({ ok: true, applied: false, reason: 'duplicate' });
  try {
    const { taskId } = await applyDuneDockerUpdate(kind, fetchImpl);
    log.info(
      `${LABEL[kind]} ${installed} -> ${latest}: the Console is installing it${taskId ? ` (task ${taskId})` : ''}.`,
    );
    return json({ ok: true, applied: true, kind, version: latest, taskId });
  } catch (error) {
    // Released so the Console's retry (same id) can try again.
    await release(id);
    log.error(`${LABEL[kind]} ${latest} could not be started: ${error instanceof Error ? error.message : 'error'}`);
    return json({ ok: false, error: 'The Console did not start the update.' }, 502);
  }
}
