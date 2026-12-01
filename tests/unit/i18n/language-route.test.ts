import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  cookie: undefined as string | undefined,
  accept: 'en-US',
  userId: null as string | null,
  hash: new Map<string, string>(),
  set: [] as Array<{ name: string; value: string; options: Record<string, unknown> }>,
  originOk: true,
}));

vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/lib/logger', () => ({ createLogger: () => ({ warn() {}, info() {}, error() {} }) }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (name === 'arrakis_locale' && state.cookie ? { value: state.cookie } : undefined),
    set: (name: string, value: string, options: Record<string, unknown>) => state.set.push({ name, value, options }),
  }),
  headers: async () => new Headers({ 'accept-language': state.accept }),
}));
vi.mock('../../../src/features/auth/server/session', () => ({
  currentSession: async () => (state.userId ? { user: { id: state.userId } } : null),
}));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    command: async ([op, , field, value]: string[]) => {
      if (op === 'HGET') return state.hash.get(field) ?? null;
      if (op === 'HSET') state.hash.set(field, value);
      return 1;
    },
  }),
}));
vi.mock('../../../src/lib/security/rate-limit', () => ({
  checkRateLimit: async () => ({ allowed: true }),
  getClientAddress: () => '203.0.113.1',
}));
vi.mock('../../../src/server/http', async () => {
  const { AppError } = await import('../../../src/lib/errors');
  return {
    assertSameOrigin() {
      if (!state.originOk) throw new AppError('Invalid request origin.', 403, 'INVALID_ORIGIN', true);
    },
    json: (body: unknown, status = 200) => Response.json(body, { status }),
  };
});

const { postLocale, requestLocale } = await import('../../../src/features/language/server/locale');

const post = (body: unknown) =>
  postLocale(
    new Request('https://dash.example/api/v2/language', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://dash.example' },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  state.cookie = undefined;
  state.accept = 'en-US';
  state.userId = null;
  state.hash.clear();
  state.set = [];
  state.originOk = true;
});

describe('dashboard language', () => {
  it('resolves cookie, account, then browser languages', async () => {
    state.accept = 'fr-FR,fr;q=0.9';
    expect(await requestLocale(null)).toBe('fr');
    state.hash.set('u1', 'de');
    expect(await requestLocale('u1')).toBe('de');
    state.cookie = 'en';
    expect(await requestLocale('u1')).toBe('en');
  });

  it('sets the cookie and saves the choice on a signed-in account', async () => {
    state.userId = 'u1';
    const response = await post({ locale: 'de' });
    expect(await response.json()).toEqual({ ok: true, locale: 'de', account: true });
    expect(state.hash.get('u1')).toBe('de');
    expect(state.set[0]).toMatchObject({ name: 'arrakis_locale', value: 'de', options: { path: '/', secure: true } });
  });

  it('works signed out with the cookie only, and refuses unknown languages and other origins', async () => {
    expect(await (await post({ locale: 'fr' })).json()).toEqual({ ok: true, locale: 'fr', account: false });
    expect(state.hash.size).toBe(0);
    await expect(post({ locale: 'xx' })).rejects.toMatchObject({ statusCode: 400 });
    await expect(post({ locale: 'de', extra: 1 })).rejects.toMatchObject({ statusCode: 400 });
    state.originOk = false;
    await expect(post({ locale: 'de' })).rejects.toMatchObject({ statusCode: 403 });
  });
});
