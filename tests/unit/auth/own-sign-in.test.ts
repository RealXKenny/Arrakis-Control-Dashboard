import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  refresh: vi.fn(),
  accounts: new Map<string, Record<string, unknown>>(),
  audit: vi.fn(),
  jar: new Map<string, string>(),
  env: {
    AUTH_SECRET: 'test-secret-test-secret-test-secret-1234',
    DISCORD_CLIENT_ID: 'client-id',
    DISCORD_CLIENT_SECRET: 'client-secret',
    DISCORD_GUILD_ID: '999',
    APP_URL: 'https://dashboard.example',
    NODE_ENV: 'test',
    LOG_LEVEL: 'FATAL',
  } as Record<string, unknown>,
}));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/server/integrations/discord', () => ({
  readDiscordIdentity: mocks.identity,
  refreshDiscordIdentity: mocks.refresh,
}));
vi.mock('../../../src/features/auth/server/users', () => ({
  getAccount: async (id: string) => mocks.accounts.get(id) ?? null,
  getAccountByEmail: async (email: string) => [...mocks.accounts.values()].find((a) => a.email === email) ?? null,
  saveAccount: async (account: Record<string, unknown>) => void mocks.accounts.set(String(account.discordId), account),
  claimEmail: async () => true,
}));
vi.mock('../../../src/features/auth/server/login-limits', () => ({ checkPasswordLoginLimits: async () => true }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (mocks.jar.has(name) ? { value: mocks.jar.get(name)! } : undefined),
    set: (name: string, value: string, options: { maxAge?: number }) => {
      if (options.maxAge === 0) mocks.jar.delete(name);
      else mocks.jar.set(name, value);
    },
  }),
}));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => mocks.env,
  requireServerEnv: () => mocks.env,
  getDiscordRedirectUri: () => 'https://dashboard.example/api/auth/callback/discord',
}));

import {
  finishDiscordSignIn,
  OAUTH_COOKIE,
  pkceChallenge,
  startDiscordSignIn,
} from '../../../src/features/auth/server/oauth';
import {
  claimsFromEmailSignIn,
  endSession,
  SESSION_COOKIE,
  startSession,
} from '../../../src/features/auth/server/sign-in';
import { readSession } from '../../../src/features/auth/server/session-store';
import { sealSecret } from '../../../src/features/auth/server/password';

const member = {
  userData: {
    id: '123456789012345678',
    username: 'navigator',
    global_name: 'Navigator',
    avatar: null,
    email: 'nav@example.com',
    verified: true,
  },
  memberData: { roles: ['555'], nick: 'Nav' },
};
const fetchMock = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  mocks.accounts.clear();
  mocks.jar.clear();
  mocks.identity.mockResolvedValue(member);
  fetchMock.mockImplementation(async () =>
    Response.json({ access_token: 'access-token', refresh_token: 'refresh-token' }),
  );
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const cookieValue = (response: Response, name: string) =>
  response.headers
    .getSetCookie()
    .find((c) => c.startsWith(`${name}=`))
    ?.split(';')[0]
    .slice(name.length + 1);

async function begin(next = '/guilds') {
  const response = startDiscordSignIn(
    new Request(`https://dashboard.example/api/auth/signin/discord?next=${encodeURIComponent(next)}`),
  );
  const location = new URL(response.headers.get('location')!);
  return {
    response,
    location,
    cookie: cookieValue(response, OAUTH_COOKIE)!,
    state: location.searchParams.get('state')!,
  };
}
const callback = (query: string, cookie?: string, extraCookies = '') =>
  finishDiscordSignIn(
    new Request(`https://dashboard.example/api/auth/callback/discord?${query}`, {
      headers: { cookie: [cookie ? `${OAUTH_COOKIE}=${cookie}` : '', extraCookies].filter(Boolean).join('; ') },
    }),
  );

describe('Discord sign-in start', () => {
  it('sends the member to Discord with state, PKCE and the unchanged redirect URI', async () => {
    const { response, location, cookie } = await begin();
    expect(response.status).toBe(303);
    expect(location.origin + location.pathname).toBe('https://discord.com/oauth2/authorize');
    expect(Object.fromEntries(location.searchParams)).toMatchObject({
      response_type: 'code',
      client_id: 'client-id',
      scope: 'identify email guilds.members.read',
      redirect_uri: 'https://dashboard.example/api/auth/callback/discord',
      code_challenge_method: 'S256',
    });
    expect(location.searchParams.get('state')).toMatch(/^[\w-]{43}$/);
    expect(cookie).toBeTruthy();
    expect(response.headers.getSetCookie()[0]).toMatch(/Path=\/api\/auth; Max-Age=600; HttpOnly; SameSite=Lax/);
    // The verifier never leaves the server: only its S256 challenge goes to Discord.
    expect(decodeURIComponent(cookie)).not.toContain(location.searchParams.get('code_challenge')!);
  });
});

describe('Discord sign-in callback', () => {
  it('exchanges the code with the PKCE verifier, starts a session and lands on post-login', async () => {
    const { state, cookie, location } = await begin('/guilds');
    const response = await callback(`code=abc123&state=${state}&iss=https%3A%2F%2Fdiscord.com`, cookie);
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('https://dashboard.example/post-login?next=%2Fguilds');
    const body = fetchMock.mock.calls[0][1].body as URLSearchParams;
    expect(fetchMock.mock.calls[0][0]).toBe('https://discord.com/api/oauth2/token');
    expect(body.get('grant_type')).toBe('authorization_code');
    expect(pkceChallenge(body.get('code_verifier')!)).toBe(location.searchParams.get('code_challenge'));
    expect(body.get('redirect_uri')).toBe('https://dashboard.example/api/auth/callback/discord');
    expect(mocks.identity).toHaveBeenCalledWith('access-token', '999');
    const sid = cookieValue(response, SESSION_COOKIE)!;
    expect(sid).toMatch(/^[a-f0-9]{64}$/);
    expect(cookieValue(response, OAUTH_COOKIE)).toBe('');
    const session = await readSession(sid);
    expect(session).toMatchObject({
      user: { id: member.userData.id, guild_nickname: 'Nav' },
      guildId: '999',
      roleIds: ['555'],
    });
  });

  it('refuses a missing, mismatched, forged or expired state without calling Discord', async () => {
    const { state, cookie } = await begin();
    expect((await callback(`code=abc&state=${state}`)).headers.get('location')).toContain('/login?error=expired');
    expect((await callback(`code=abc&state=other`, cookie)).headers.get('location')).toContain('error=expired');
    expect((await callback(`code=abc&state=${state}`, 'forged')).headers.get('location')).toContain('error=expired');
    const old = encodeURIComponent(
      sealSecret(JSON.stringify({ state, verifier: 'v', next: '/', expires: Date.now() - 1 }), 'discord-signin-state'),
    );
    expect((await callback(`code=abc&state=${state}`, old)).headers.get('location')).toContain('error=expired');
    // A cookie sealed for another purpose (such as a stored refresh token) is not accepted as OAuth state.
    const wrongPurpose = encodeURIComponent(
      sealSecret(JSON.stringify({ state, verifier: 'v', next: '/', expires: Date.now() + 60_000 })),
    );
    expect((await callback(`code=abc&state=${state}`, wrongPurpose)).headers.get('location')).toContain(
      'error=expired',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports cancellation, Discord refusals, a foreign issuer, missing role and missing guild', async () => {
    let attempt = await begin();
    expect(
      (await callback(`error=access_denied&state=${attempt.state}`, attempt.cookie)).headers.get('location'),
    ).toContain('error=cancelled');
    attempt = await begin();
    expect(
      (await callback(`code=abc&state=${attempt.state}&iss=https%3A%2F%2Fevil.example`, attempt.cookie)).headers.get(
        'location',
      ),
    ).toContain('error=unavailable');
    fetchMock.mockResolvedValueOnce(Response.json({ error: 'invalid_grant' }, { status: 400 }));
    attempt = await begin();
    expect((await callback(`code=abc&state=${attempt.state}`, attempt.cookie)).headers.get('location')).toContain(
      'error=denied',
    );
    mocks.env.VERIFIED_MEMBER_ROLE_ID = '777';
    attempt = await begin();
    expect((await callback(`code=abc&state=${attempt.state}`, attempt.cookie)).headers.get('location')).toContain(
      'error=role',
    );
    delete mocks.env.VERIFIED_MEMBER_ROLE_ID;
    mocks.identity.mockRejectedValueOnce(Object.assign(new Error('no guild'), { code: 'GUILD_REQUIRED' }));
    attempt = await begin();
    expect((await callback(`code=abc&state=${attempt.state}`, attempt.cookie)).headers.get('location')).toContain(
      'error=guild',
    );
  });

  it('never reuses the session the browser already had', async () => {
    const first = await begin();
    const firstSid = cookieValue(await callback(`code=abc&state=${first.state}`, first.cookie), SESSION_COOKIE)!;
    const second = await begin();
    const secondSid = cookieValue(
      await callback(`code=abc&state=${second.state}`, second.cookie, `${SESSION_COOKIE}=${firstSid}`),
      SESSION_COOKIE,
    )!;
    expect(secondSid).not.toBe(firstSid);
    expect(await readSession(firstSid)).toBeNull();
    expect(await readSession(secondSid)).not.toBeNull();
  });
});

describe('email and password sign-in and sign-out', () => {
  it('signs in with the stored Discord link and signs out by deleting the session', async () => {
    const { hashPassword } = await import('../../../src/features/auth/server/password');
    mocks.accounts.set(member.userData.id, {
      discordId: member.userData.id,
      email: 'nav@example.com',
      passwordHash: await hashPassword('correct horse battery'),
      refreshToken: sealSecret('stored-refresh'),
      createdAt: 1,
    });
    mocks.refresh.mockResolvedValue({ ...member, refreshToken: 'rotated' });
    expect(await claimsFromEmailSignIn('nav@example.com', 'wrong password!', '1.2.3.4')).toBeNull();
    const claims = await claimsFromEmailSignIn('nav@example.com', 'correct horse battery', '1.2.3.4');
    expect(claims).toMatchObject({ discordId: member.userData.id, roleIds: ['555'] });
    expect(mocks.refresh).toHaveBeenCalledWith('stored-refresh', expect.objectContaining({ guildId: '999' }));
    const sid = await startSession(claims!);
    expect(mocks.jar.get(SESSION_COOKIE)).toBe(sid);
    await endSession();
    expect(await readSession(sid)).toBeNull();
    expect(mocks.jar.has(SESSION_COOKIE)).toBe(false);
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'auth.logout', actor: member.userData.id }),
    );
  });
  it('refuses an unknown email after running the same hash work', async () => {
    expect(await claimsFromEmailSignIn('nobody@example.com', 'whatever-password', '1.2.3.4')).toBeNull();
    expect(mocks.refresh).not.toHaveBeenCalled();
  });
});
