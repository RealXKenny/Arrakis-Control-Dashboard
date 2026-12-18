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
      if (op === 'HDEL') state.hash.delete(field);
      if (op === 'HSCAN') {
        // Two fields a page, and every page after the first repeats the previous page's last field, as HSCAN may.
        const entries = [...state.hash.entries()];
        const start = Number(field);
        const page = entries.slice(Math.max(0, start - 1), start + 2).flat();
        return [start + 2 >= entries.length ? '0' : String(start + 2), page];
      }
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

const { listAccountLocales, postLocale, requestLocale, saveAccountLocale } =
  await import('../../../src/features/language/server/locale');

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
  it('resolves account (shared with the bot, #115), cookie, then browser languages', async () => {
    state.accept = 'fr-FR,fr;q=0.9';
    expect(await requestLocale(null)).toBe('fr');
    state.cookie = 'en';
    expect(await requestLocale(null)).toBe('en');
    expect(await requestLocale('u1')).toBe('en');
    // A language picked in Discord is on the account, so it wins over an older cookie in this browser.
    state.hash.set('u1', 'de');
    expect(await requestLocale('u1')).toBe('de');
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

  it('saves and clears the account language for the bot (#115)', async () => {
    await saveAccountLocale('100000000000000001', 'ja');
    expect(state.hash.get('100000000000000001')).toBe('ja');
    await saveAccountLocale('100000000000000001', null);
    expect(state.hash.has('100000000000000001')).toBe(false);
  });

  it('lists every account language across HSCAN pages once, skipping bad fields, up to a limit', async () => {
    state.hash.set('100000000000000001', 'de');
    state.hash.set('u1', 'fr'); // not a Discord id
    state.hash.set('100000000000000002', 'xx'); // not a language
    state.hash.set('100000000000000003', 'pt-BR');
    state.hash.set('100000000000000004', 'ko');
    expect(await listAccountLocales()).toEqual({
      complete: true,
      locales: { '100000000000000001': 'de', '100000000000000003': 'pt-BR', '100000000000000004': 'ko' },
    });
    expect(await listAccountLocales(2)).toEqual({
      complete: false,
      locales: { '100000000000000001': 'de', '100000000000000003': 'pt-BR' },
    });
  });
});
