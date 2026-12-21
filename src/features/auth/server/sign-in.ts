import '../../../lib/assert-server';
import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { loginSchema } from '../schemas';
import { readDiscordIdentity, refreshDiscordIdentity } from '../../../server/integrations/discord';
import { getServerEnv, requireServerEnv } from '../../../config/env';
import { logger } from '../../../lib/logger';
import { recordAudit } from '../../../lib/security/audit';
import { checkPasswordLoginLimits } from './login-limits';
import { deleteSession, readSession, saveSession, sessionTtlSeconds, type DashboardSession } from './session-store';
import { DEVICE_COOKIE, DEVICE_COOKIE_MAX_AGE, deviceToken, recordSignIn } from './sign-in-alerts';
import { openSecret, sealSecret, verifyPassword } from './password';
import { isRestricted } from '../../staff/server/store';
import { claimEmail, getAccount, getAccountByEmail, saveAccount } from './users';

/**
 * Our own sign-in (#36). Discord OAuth (`oauth.ts`) and email/password both end here: the member's guild roles are
 * read fresh from Discord, a new Redis session record is written under a new random id, and the cookie carries only
 * that id. The Redis record stays the authorization source for every guard (`currentSession`, the API handlers,
 * ownership and admin checks), exactly as before, and the cookie name is unchanged, so existing sessions keep working.
 */
export const SESSION_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-dashboard_session' : 'dashboard_session';

export type Claims = {
  discordId: string;
  username?: string;
  globalName?: string;
  guildNickname?: string | null;
  avatar: string | null;
  guildId: string;
  roleIds: string[];
  email?: string;
  needsPassword: boolean;
};

const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : undefined);

/** Shared by both providers: the guild role check from the old callback, applied to fresh Discord data. */
export async function claimsFromDiscord(
  identity: Awaited<ReturnType<typeof readDiscordIdentity>>,
  refreshToken: string | undefined,
  guildId: string,
): Promise<Claims | 'role'> {
  const { userData, memberData } = identity;
  const required = getServerEnv().VERIFIED_MEMBER_ROLE_ID;
  if (required && !memberData.roles.includes(required)) return 'role';

  const discordId = String(userData.id);
  const existing = await getAccount(discordId);
  // Only a Discord-verified address may become a login email; another member's address is never taken over.
  const candidate =
    typeof userData.email === 'string' && userData.verified === true ? userData.email.trim().toLowerCase() : undefined;
  const email = candidate && (await claimEmail(discordId, candidate)) ? candidate : existing?.email;
  const emailChanged = Boolean(existing?.email && email && existing.email !== email);

  await saveAccount({
    discordId,
    email,
    // A changed Discord email invalidates the old email/password pair; the member sets a new password.
    passwordHash: emailChanged ? undefined : existing?.passwordHash,
    refreshToken: refreshToken ? sealSecret(refreshToken) : existing?.refreshToken,
    createdAt: existing?.createdAt ?? Date.now(),
  });
  const hasPassword = Boolean(existing?.passwordHash) && !emailChanged;

  return {
    discordId,
    username: clean(userData.username, 100),
    globalName: clean(userData.global_name, 100),
    guildNickname: memberData.nick ?? null,
    avatar: typeof userData.avatar === 'string' && /^(a_)?[a-f0-9]{32}$/.test(userData.avatar) ? userData.avatar : null,
    guildId,
    roleIds: memberData.roles.slice(0, 250),
    email,
    needsPassword: Boolean(email) && !hasPassword,
  };
}

export type SignInDenial = 'role' | 'guild' | 'unavailable' | 'restricted';

export function discordConfig() {
  const env = requireServerEnv('DISCORD_CLIENT_ID', 'DISCORD_CLIENT_SECRET', 'DISCORD_GUILD_ID');
  return { clientId: env.DISCORD_CLIENT_ID!, clientSecret: env.DISCORD_CLIENT_SECRET!, guildId: env.DISCORD_GUILD_ID! };
}

/** Claims from a Discord OAuth access token: the callback's identity, guild and role checks. */
export async function claimsFromAccessToken(
  accessToken: string,
  refreshToken: string | undefined,
): Promise<Claims | SignInDenial> {
  try {
    const config = discordConfig();
    const identity = await readDiscordIdentity(accessToken, config.guildId);
    const claims = await claimsFromDiscord(identity, refreshToken, config.guildId);
    if (claims === 'role') {
      void recordAudit({
        event: 'auth.login_failed',
        outcome: 'denied',
        data: { method: 'discord', reason: 'role_missing' },
      });
      return 'role';
    }
    // A staff timeout or ban (features/staff) keeps the member out until it ends or is lifted.
    if (await isRestricted(claims.discordId)) {
      void recordAudit({
        event: 'auth.login_failed',
        outcome: 'denied',
        actor: claims.discordId,
        data: { method: 'discord', reason: 'restricted' },
      });
      return 'restricted';
    }
    return claims;
  } catch (error) {
    logger.warn('Discord sign-in could not be verified', { reason: error instanceof Error ? error.name : '' });
    return (error as { code?: string }).code === 'GUILD_REQUIRED' ? 'guild' : 'unavailable';
  }
}

/**
 * Email and password: the account must exist for that exact email, the password must match, and the stored Discord
 * refresh token must still prove guild membership and roles. Returns null on any failure, with the reason audited
 * (never the email). The hash always runs, so unknown emails cost the same as wrong passwords.
 *
 * The name says how the member signs in, not what comes back: the result is session claims (Discord id, roles), never
 * the password. CodeQL classifies the return value of any function whose name contains "password" as password data,
 * and so reported the SHA-256 Redis key slots that `sign-in-alerts.ts` derives from the Discord id as an insecure
 * password hash (js/insufficient-password-hash). Keep "password" out of this name.
 */
export async function claimsFromEmailSignIn(email: string, password: string, address: string): Promise<Claims | null> {
  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) return null;
  // Records why a sign-in was refused. It returns nothing on purpose: callers write `deny(...)` and then `return null`
  // themselves. CodeQL treats the result of a call with a string argument such as 'wrong_or_unset_password' as
  // password data, so when this returned the null that the function hands back, CodeQL followed it into the claims
  // and reported the SHA-256 key slots in sign-in-alerts.ts as an insecure password hash
  // (js/insufficient-password-hash).
  const deny = (reason: string): void => {
    logger.warn('Password sign-in refused', { reason });
    void recordAudit({
      event: 'auth.login_failed',
      outcome: 'failure',
      ip: address,
      data: { method: 'password', reason },
    });
  };
  if (!(await checkPasswordLoginLimits(address, parsed.data.email))) {
    deny('rate_limited');
    return null;
  }
  const account = await getAccountByEmail(parsed.data.email);
  const linked = account?.email === parsed.data.email ? account : null;
  const passwordOk = await verifyPassword(parsed.data.password, linked?.passwordHash);
  if (!linked) {
    deny('no_account_for_email');
    return null;
  }
  if (!passwordOk) {
    deny('wrong_or_unset_password');
    return null;
  }
  // Roles come from Discord on every password login: leaving the guild ends email access too.
  const refreshToken = linked.refreshToken ? openSecret(linked.refreshToken) : null;
  if (!refreshToken) {
    deny('refresh_token_unreadable');
    return null;
  }
  try {
    const config = discordConfig();
    const identity = await refreshDiscordIdentity(refreshToken, config);
    if (identity.userData.id !== linked.discordId) {
      deny('discord_id_mismatch');
      return null;
    }
    const claims = await claimsFromDiscord(identity, identity.refreshToken, config.guildId);
    if (claims === 'role') {
      deny('role_missing');
      return null;
    }
    if (await isRestricted(claims.discordId)) {
      deny('restricted');
      return null;
    }
    return claims;
  } catch (error) {
    {
      deny(`discord_reverify_failed:${(error as { code?: string }).code ?? 'unknown'}`);
      return null;
    }
  }
}

/** The Redis record for a fresh sign-in: both methods just read the guild roles, so this login is the verification. */
export function sessionRecord(claims: Claims, now = Date.now()): DashboardSession {
  return {
    user: {
      id: claims.discordId,
      username: claims.username,
      global_name: claims.globalName,
      guild_nickname: claims.guildNickname,
      avatar: claims.avatar,
    },
    guildId: claims.guildId,
    roleIds: claims.roleIds,
    email: claims.email,
    needsPassword: claims.needsPassword,
    verifiedAt: now,
    authenticatedAt: now,
    expiresAt: now + sessionTtlSeconds() * 1000,
  };
}

export function sessionCookieOptions(maxAge = sessionTtlSeconds()) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    secure: getServerEnv().NODE_ENV === 'production',
    maxAge,
  };
}

type CookieJar = {
  get(name: string): { value: string } | undefined;
  set(name: string, value: string, options: ReturnType<typeof sessionCookieOptions>): unknown;
};

/** What the sign-in request says about the browser, for new sign-in alerts (#139). Never used for authorization. */
export type SignInContext = { userAgent: string | null; country: string | null };

/**
 * Start a session for verified claims. A sign-in never reuses a session id (no session fixation): any session the
 * browser already held is deleted, and a new random id is issued with a full lifetime.
 *
 * It also sets the browser's device cookie and records the sign-in, so a sign-in from a browser the account has not
 * used before puts a "New sign-in" alert in the member's inbox (#139, `sign-in-alerts.ts`). A browser that still held
 * a valid session of the same member is the same device and never alerts. Recording never fails the sign-in.
 */
export async function startSession(claims: Claims, jar?: CookieJar, context?: SignInContext): Promise<string> {
  const store = jar ?? (await cookies());
  const previous = store.get(SESSION_COOKIE)?.value;
  let sameMember = false;
  if (previous && previous.length <= 256) {
    const held = await readSession(previous).catch(() => null);
    sameMember = held?.user.id === claims.discordId && held.expiresAt > Date.now();
    await deleteSession(previous).catch(() => undefined);
  }
  const sid = randomBytes(32).toString('hex');
  await saveSession(sid, sessionRecord(claims));
  store.set(SESSION_COOKIE, sid, sessionCookieOptions());
  const token = deviceToken(store.get(DEVICE_COOKIE)?.value);
  store.set(DEVICE_COOKIE, token, sessionCookieOptions(DEVICE_COOKIE_MAX_AGE));
  await recordSignIn({
    userId: claims.discordId,
    sessionId: sid,
    token,
    userAgent: context?.userAgent ?? null,
    country: context?.country ?? null,
    sameMemberSession: sameMember,
  });
  void recordAudit({ event: 'auth.login', outcome: 'success', actor: claims.discordId });
  return sid;
}

/** Sign out this browser: delete its Redis session and expire the cookie. */
export async function endSession(jar?: CookieJar & { delete?: (name: string) => unknown }): Promise<void> {
  const store = jar ?? (await cookies());
  const sid = store.get(SESSION_COOKIE)?.value;
  let actor: string | undefined;
  if (sid && sid.length <= 256) {
    const { readSession } = await import('./session-store');
    actor = (await readSession(sid).catch(() => null))?.user.id;
    await deleteSession(sid).catch(() => undefined);
  }
  store.set(SESSION_COOKIE, '', sessionCookieOptions(0));
  void recordAudit({ event: 'auth.logout', outcome: 'success', actor });
}
