import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  env: {
    AUTH_SECRET: 'test-secret-test-secret-test-secret-1234',
    NODE_ENV: 'test',
    LOG_LEVEL: 'FATAL',
  } as Record<string, unknown>,
}));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => mocks.env,
  requireServerEnv: () => mocks.env,
  getDiscordRedirectUri: () => 'https://dashboard.example/api/auth/callback/discord',
}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (mocks.jar.has(name) ? { value: mocks.jar.get(name)! } : undefined),
    set: (name: string, value: string, options: { maxAge?: number }) => {
      if (options.maxAge === 0) mocks.jar.delete(name);
      else mocks.jar.set(name, value);
    },
  }),
}));

import {
  countryFrom,
  DEVICE_COOKIE,
  deviceToken,
  readSignInAlerts,
  recordSignIn,
  signInInboxAlerts,
} from '../../../src/features/auth/server/sign-in-alerts';
import { SESSION_COOKIE, startSession, type Claims } from '../../../src/features/auth/server/sign-in';
import { publicDeviceId } from '../../../src/features/auth/server/session-devices';
import { sessionDigest, type DashboardSession } from '../../../src/features/auth/server/session-store';
import { inboxAlertSchema } from '../../../src/features/inbox/model';

const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0';
const SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
let user = 0;
const nextUser = () => `9${String(++user).padStart(17, '0')}`;
const claimsFor = (discordId: string): Claims => ({
  discordId,
  username: 'nav',
  avatar: null,
  guildId: 'g',
  roleIds: [],
  needsPassword: false,
});
const sessionFor = (id: string) =>
  ({ user: { id, username: 'nav' }, guildId: 'g', roleIds: [], expiresAt: Date.now() + 60_000 }) as DashboardSession;
const sign = (userId: string, token: string, extra: Partial<Parameters<typeof recordSignIn>[0]> = {}) =>
  recordSignIn({
    userId,
    sessionId: `sid-${Math.random()}`,
    token,
    userAgent: FIREFOX,
    country: null,
    sameMemberSession: false,
    ...extra,
  });

beforeEach(() => {
  mocks.jar.clear();
  delete mocks.env.SIGN_IN_COUNTRY_HEADER;
});

describe('new sign-in alerts (#139)', () => {
  it('does not alert for the first browser, then alerts once per new browser and never for repeats', async () => {
    const id = nextUser();
    const laptop = deviceToken(undefined);
    const phone = deviceToken(undefined);
    expect(await sign(id, laptop)).toBe('first');
    expect(await sign(id, laptop)).toBe('known');
    expect(await sign(id, phone, { userAgent: SAFARI, country: 'DE' })).toBe('new');
    expect(await sign(id, phone, { userAgent: SAFARI })).toBe('known');
    const alerts = await readSignInAlerts(id);
    expect(alerts).toEqual([expect.objectContaining({ device: 'Safari on iPhone', country: 'DE' })]);
  });

  it('treats a browser that still held a session of the same member as known', async () => {
    const id = nextUser();
    await sign(id, deviceToken(undefined));
    expect(await sign(id, deviceToken(undefined), { sameMemberSession: true })).toBe('known');
    expect(await readSignInAlerts(id)).toEqual([]);
  });

  it('binds the device cookie to the member: another account on the same browser is new for that account', async () => {
    const first = nextUser();
    const second = nextUser();
    const shared = deviceToken(undefined);
    await sign(first, shared);
    await sign(second, deviceToken(undefined));
    expect(await sign(second, shared)).toBe('new');
    expect(await sign(first, shared)).toBe('known');
  });

  it('keeps a well-formed device cookie and replaces anything else', () => {
    const token = deviceToken(undefined);
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(deviceToken(token)).toBe(token);
    expect(deviceToken('short')).not.toBe('short');
    expect(deviceToken('x'.repeat(43) + '!')).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it('reads the country only from the configured header, and never XX or Tor', () => {
    const headers = new Map([
      ['cf-ipcountry', 'de'],
      ['x-country', 'FR'],
    ]);
    const read = (name: string) => headers.get(name) ?? null;
    expect(countryFrom(read)).toBeNull();
    mocks.env.SIGN_IN_COUNTRY_HEADER = 'cf-ipcountry';
    expect(countryFrom(read)).toBe('DE');
    headers.set('cf-ipcountry', 'XX');
    expect(countryFrom(read)).toBeNull();
    headers.set('cf-ipcountry', 'T1');
    expect(countryFrom(read)).toBeNull();
    headers.set('cf-ipcountry', 'Germany');
    expect(countryFrom(read)).toBeNull();
  });

  it('shows alerts from the last 14 days only', async () => {
    const id = nextUser();
    const now = Date.now();
    await sign(id, deviceToken(undefined), { now: now - 20 * 86_400_000 });
    await sign(id, deviceToken(undefined), { now: now - 15 * 86_400_000 });
    await sign(id, deviceToken(undefined), { now: now - 86_400_000 });
    expect((await readSignInAlerts(id, now)).length).toBe(1);
  });

  it('turns alerts into inbox alerts that link to that sign-in on the Sessions page', async () => {
    const id = nextUser();
    await sign(id, deviceToken(undefined));
    await recordSignIn({
      userId: id,
      sessionId: 'the-new-session',
      token: deviceToken(undefined),
      userAgent: SAFARI,
      country: 'DE',
      sameMemberSession: false,
      now: Date.UTC(2026, 11, 17, 9, 30),
    });
    const source = await signInInboxAlerts(sessionFor(id), Date.UTC(2026, 11, 18));
    expect(source.status).toBe('checked');
    const [alert] = source.alerts;
    expect(inboxAlertSchema.parse(alert)).toBeTruthy();
    expect(alert).toMatchObject({
      category: 'account',
      mention: true,
      title: 'New sign-in on Safari on iPhone',
      href: `/sessions?device=${publicDeviceId(sessionDigest('the-new-session'))}`,
    });
    expect(alert!.detail).toContain('2026-12-17 04:30:00 ET, from Germany (approximate)');
  });

  it('startSession sets the device cookie and alerts only for a browser new to the member', async () => {
    const id = nextUser();
    const context = { userAgent: FIREFOX, country: null };
    await startSession(claimsFor(id), undefined, context);
    const token = mocks.jar.get(DEVICE_COOKIE)!;
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    // Same browser signs out and back in: the cookie stays, no alert.
    mocks.jar.delete(SESSION_COOKIE);
    await startSession(claimsFor(id), undefined, context);
    expect(mocks.jar.get(DEVICE_COOKIE)).toBe(token);
    expect(await readSignInAlerts(id)).toEqual([]);
    // A second browser (no device cookie) is new.
    mocks.jar.clear();
    await startSession(claimsFor(id), undefined, { userAgent: SAFARI, country: null });
    expect(await readSignInAlerts(id)).toEqual([expect.objectContaining({ device: 'Safari on iPhone' })]);
  });

  it('a second browser that still holds the member’s session does not alert', async () => {
    const id = nextUser();
    await startSession(claimsFor(id), undefined, { userAgent: FIREFOX, country: null });
    // Same browser lost only its device cookie but still holds the session.
    mocks.jar.delete(DEVICE_COOKIE);
    await startSession(claimsFor(id), undefined, { userAgent: FIREFOX, country: null });
    expect(await readSignInAlerts(id)).toEqual([]);
  });
});
