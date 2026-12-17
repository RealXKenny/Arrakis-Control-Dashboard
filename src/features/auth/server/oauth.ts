import '../../../lib/assert-server';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { getDiscordRedirectUri, getServerEnv } from '../../../config/env';
import { logger } from '../../../lib/logger';
import { safeNextPath } from '../schemas';
import { openSecret, sealSecret } from './password';
import { claimsFromAccessToken, discordConfig, sessionCookieOptions, startSession, SESSION_COOKIE } from './sign-in';
import { countryFrom } from './sign-in-alerts';

/**
 * Discord OAuth 2.0 authorization-code flow with PKCE (S256) and a state value bound to this browser (#36).
 *
 * `/api/auth/signin/discord` seals `{ state, verifier, next, expires }` with AUTH_SECRET into a short-lived httpOnly
 * cookie and sends the member to Discord. `/api/auth/callback/discord` (the same redirect URI Auth.js used, so the
 * Discord application needs no change) accepts the answer only when its `state` matches the sealed cookie, the cookie
 * has not expired, and Discord accepts the code together with the PKCE verifier. The cookie is cleared on every
 * callback, so it works once.
 */
export const OAUTH_COOKIE = 'arrakis_oauth';
const OAUTH_LIFETIME_MS = 10 * 60_000;
const STATE_SEAL_LABEL = 'discord-signin-state';
export const DISCORD_SCOPES = 'identify email guilds.members.read';

const base64url = (bytes: Buffer) => bytes.toString('base64url');
export const pkceChallenge = (verifier: string) => base64url(createHash('sha256').update(verifier).digest());

/** Production always uses APP_URL; development uses the browsed origin so authorize and token calls match. */
export function redirectUri(request: Request): string {
  const env = getServerEnv();
  const configured = getDiscordRedirectUri();
  if (env.NODE_ENV === 'production' && configured) return configured;
  return new URL('/api/auth/callback/discord', new URL(request.url).origin).toString();
}

function oauthCookie(value: string, maxAgeSeconds: number) {
  const secure = getServerEnv().NODE_ENV === 'production';
  return [
    `${OAUTH_COOKIE}=${value}`,
    'Path=/api/auth',
    `Max-Age=${maxAgeSeconds}`,
    'HttpOnly',
    'SameSite=Lax',
    ...(secure ? ['Secure'] : []),
  ].join('; ');
}

function readCookie(request: Request, name: string): string | undefined {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return undefined;
}

function redirect(location: string, cookies: string[] = []): Response {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' });
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return new Response(null, { status: 303, headers });
}

/** Origin for redirects back into the dashboard: APP_URL in production, the request's own origin otherwise. */
function appOrigin(request: Request): string {
  const env = getServerEnv();
  return env.NODE_ENV === 'production' && env.APP_URL ? new URL(env.APP_URL).origin : new URL(request.url).origin;
}

export function startDiscordSignIn(request: Request, now = Date.now()): Response {
  const { clientId } = discordConfig();
  const next = safeNextPath(new URL(request.url).searchParams.get('next'));
  const state = base64url(randomBytes(32));
  const verifier = base64url(randomBytes(48));
  const sealed = sealSecret(
    JSON.stringify({ state, verifier, next, expires: now + OAUTH_LIFETIME_MS }),
    STATE_SEAL_LABEL,
  );
  const authorize = new URL('https://discord.com/oauth2/authorize');
  authorize.search = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: DISCORD_SCOPES,
    redirect_uri: redirectUri(request),
    state,
    code_challenge: pkceChallenge(verifier),
    code_challenge_method: 'S256',
  }).toString();
  return redirect(authorize.toString(), [oauthCookie(encodeURIComponent(sealed), OAUTH_LIFETIME_MS / 1000)]);
}

type Pending = { state: string; verifier: string; next: string; expires: number };

function openPending(request: Request, now: number): Pending | null {
  const raw = readCookie(request, OAUTH_COOKIE);
  if (!raw || raw.length > 4096) return null;
  let opened: string | null;
  try {
    opened = openSecret(decodeURIComponent(raw), STATE_SEAL_LABEL);
  } catch {
    return null;
  }
  if (!opened) return null;
  try {
    const value = JSON.parse(opened) as Partial<Pending>;
    if (
      typeof value.state !== 'string' ||
      typeof value.verifier !== 'string' ||
      typeof value.next !== 'string' ||
      typeof value.expires !== 'number' ||
      value.expires < now
    )
      return null;
    return { state: value.state, verifier: value.verifier, next: safeNextPath(value.next), expires: value.expires };
  } catch {
    return null;
  }
}

const sameText = (a: string, b: string) => {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};

async function exchangeCode(code: string, verifier: string, request: Request) {
  const { clientId, clientSecret } = discordConfig();
  const response = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri(request),
      client_id: clientId,
      client_secret: clientSecret,
      code_verifier: verifier,
    }),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  const text = (await response.text()).slice(0, 64 * 1024);
  if (!response.ok)
    return { error: response.status >= 500 || response.status === 429 ? 'unavailable' : 'denied' } as const;
  try {
    const data = JSON.parse(text) as Record<string, unknown>;
    if (typeof data.access_token !== 'string' || !data.access_token || data.access_token.length > 4096)
      return { error: 'unavailable' } as const;
    return {
      accessToken: data.access_token,
      refreshToken:
        typeof data.refresh_token === 'string' && data.refresh_token.length <= 4096 ? data.refresh_token : undefined,
    };
  } catch {
    return { error: 'unavailable' } as const;
  }
}

/** Handles Discord's answer. Every outcome clears the one-time OAuth cookie and lands on a dashboard page. */
export async function finishDiscordSignIn(request: Request, now = Date.now()): Promise<Response> {
  const origin = appOrigin(request);
  const clear = oauthCookie('', 0);
  const fail = (code: string) => redirect(`${origin}/login?error=${code}`, [clear]);
  const params = new URL(request.url).searchParams;
  const pending = openPending(request, now);
  const state = params.get('state') ?? '';
  // A missing or mismatched state is a forged or replayed callback, or an expired attempt: never sign in.
  if (!pending || !state || state.length > 256 || !sameText(state, pending.state)) return fail('expired');
  if (params.get('error')) return fail(params.get('error') === 'access_denied' ? 'cancelled' : 'unavailable');
  const code = params.get('code') ?? '';
  if (!code || code.length > 512 || !/^[\w.~-]+$/.test(code)) return fail('unavailable');
  // RFC 9207: when Discord names its issuer, it must be Discord.
  const issuer = params.get('iss');
  if (issuer && issuer !== 'https://discord.com') return fail('unavailable');
  let tokens: Awaited<ReturnType<typeof exchangeCode>>;
  try {
    tokens = await exchangeCode(code, pending.verifier, request);
  } catch (error) {
    logger.warn('Discord token exchange failed', { reason: error instanceof Error ? error.name : '' });
    return fail('unavailable');
  }
  if ('error' in tokens) return fail(tokens.error ?? 'unavailable');
  const claims = await claimsFromAccessToken(tokens.accessToken, tokens.refreshToken);
  if (typeof claims === 'string') return fail(claims);
  const cookies: string[] = [clear];
  const jar = new Map<string, string>();
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key) jar.set(key, rest.join('='));
  }
  await startSession(
    claims,
    {
      get: (name) => (jar.has(name) ? { value: jar.get(name)! } : undefined),
      set: (name, value, options) => {
        cookies.push(
          [
            `${name}=${value}`,
            `Path=${options.path}`,
            `Max-Age=${options.maxAge}`,
            'HttpOnly',
            'SameSite=Lax',
            ...(options.secure ? ['Secure'] : []),
          ].join('; '),
        );
      },
    },
    {
      userAgent: request.headers.get('user-agent'),
      country: countryFrom((name) => request.headers.get(name)),
    },
  );
  return redirect(`${origin}/post-login?next=${encodeURIComponent(pending.next)}`, cookies);
}

export { SESSION_COOKIE, sessionCookieOptions };
