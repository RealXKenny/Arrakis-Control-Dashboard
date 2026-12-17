import { beforeEach, describe, expect, it, vi } from 'vitest';
import { displayAttributes, parseDisplay, serializeDisplay } from '../../../src/features/appearance/display';

const state = vi.hoisted(() => ({
  cookie: undefined as string | undefined,
  userId: null as string | null,
  hash: new Map<string, string>(),
  set: [] as Array<{ name: string; value: string; options: Record<string, unknown> }>,
  redisFails: false,
  originOk: true,
}));

vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/lib/logger', () => ({ createLogger: () => ({ warn() {}, info() {}, error() {} }) }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (name === 'arrakis_display' && state.cookie ? { value: state.cookie } : undefined),
    set: (name: string, value: string, options: Record<string, unknown>) => state.set.push({ name, value, options }),
  }),
}));
vi.mock('../../../src/features/auth/server/session', () => ({
  currentSession: async () => (state.userId ? { user: { id: state.userId } } : null),
}));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    command: async ([op, , field, value]: string[]) => {
      if (state.redisFails) throw new Error('redis down');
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

const { postDisplay, requestDisplay } = await import('../../../src/features/appearance/server/display');

const post = (body: unknown) =>
  postDisplay(
    new Request('https://dash.example/api/v2/appearance/display', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://dash.example' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );

beforeEach(() => {
  state.cookie = undefined;
  state.userId = null;
  state.hash.clear();
  state.set = [];
  state.redisFails = false;
  state.originOk = true;
});

describe('display settings model (#174, #175)', () => {
  it('parses and writes the compact value, rejecting anything else', () => {
    expect(parseDisplay('xlarge.reduce')).toEqual({ textSize: 'xlarge', motion: 'reduce' });
    expect(serializeDisplay({ textSize: 'large', motion: 'device' })).toBe('large.device');
    for (const bad of ['huge.reduce', 'large.fast', 'large', '', null, 5, 'x'.repeat(41)])
      expect(parseDisplay(bad)).toBe(null);
  });

  it('adds no <html> attributes for the defaults', () => {
    expect(displayAttributes({ textSize: 'normal', motion: 'device' })).toEqual({});
    expect(displayAttributes({ textSize: 'large', motion: 'reduce' })).toEqual({
      'data-text-size': 'large',
      'data-motion': 'reduce',
    });
  });
});

describe('display settings storage', () => {
  it('prefers the account over the cookie so a change follows the member to other devices', async () => {
    state.cookie = 'large.device';
    expect(await requestDisplay(null)).toEqual({ textSize: 'large', motion: 'device' });
    state.hash.set('u1', 'xlarge.reduce');
    expect(await requestDisplay('u1')).toEqual({ textSize: 'xlarge', motion: 'reduce' });
    // An account that never chose falls back to this browser's cookie.
    expect(await requestDisplay('u2')).toEqual({ textSize: 'large', motion: 'device' });
  });

  it('falls back to the cookie, then the defaults, when storage fails', async () => {
    state.redisFails = true;
    state.cookie = 'large.reduce';
    expect(await requestDisplay('u1')).toEqual({ textSize: 'large', motion: 'reduce' });
    state.cookie = 'garbage';
    expect(await requestDisplay('u1')).toEqual({ textSize: 'normal', motion: 'device' });
  });

  it('saves on the account and in an HttpOnly cookie when signed in', async () => {
    state.userId = 'u1';
    const response = await post({ textSize: 'xlarge', motion: 'reduce' });
    expect(await response.json()).toEqual({ ok: true, textSize: 'xlarge', motion: 'reduce', account: true });
    expect(state.hash.get('u1')).toBe('xlarge.reduce');
    expect(state.set[0]).toMatchObject({ name: 'arrakis_display', value: 'xlarge.reduce' });
    expect(state.set[0].options).toMatchObject({ httpOnly: true, sameSite: 'lax', secure: true });
  });

  it('keeps the choice in the cookie only when signed out or when the account cannot be saved', async () => {
    expect(await (await post({ textSize: 'large', motion: 'device' })).json()).toMatchObject({ account: false });
    state.userId = 'u1';
    state.redisFails = true;
    expect(await (await post({ textSize: 'large', motion: 'device' })).json()).toMatchObject({ account: false });
    expect(state.set).toHaveLength(2);
  });

  it('refuses unknown values, extra fields and cross-site requests', async () => {
    await expect(post({ textSize: 'huge', motion: 'device' })).rejects.toMatchObject({ statusCode: 400 });
    await expect(post({ textSize: 'large', motion: 'device', extra: 1 })).rejects.toMatchObject({ statusCode: 400 });
    await expect(post('not json')).rejects.toMatchObject({ statusCode: 400 });
    state.originOk = false;
    await expect(post({ textSize: 'large', motion: 'device' })).rejects.toMatchObject({ statusCode: 403 });
    expect(state.hash.size).toBe(0);
  });
});
