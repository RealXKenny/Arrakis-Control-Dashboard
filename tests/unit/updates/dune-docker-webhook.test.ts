import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const SECRET = 'synthetic-console-secret-0123456789';

async function load() {
  vi.resetModules();
  return import('../../../src/features/updates/server/dune-docker-webhook');
}

function delivery(payload: Record<string, unknown>, options: { secret?: string; signature?: string } = {}) {
  const body = JSON.stringify(payload);
  const signature =
    options.signature ??
    `sha256=${createHmac('sha256', options.secret ?? SECRET)
      .update(body)
      .digest('hex')}`;
  return new Request('https://dash.example.test/api/v2/updates/dune-docker', {
    method: 'POST',
    body,
    headers: { 'content-type': 'application/json', 'x-dunedocker-signature': signature },
  });
}

const consoleUpdate = (overrides: Record<string, unknown> = {}) => ({
  source: 'dune-docker',
  id: 'consoleUpdate:v1.4.76',
  event: 'consoleUpdate',
  title: 'Console update available',
  timestamp: new Date().toISOString(),
  sentAt: new Date().toISOString(),
  fields: {},
  data: { installed: 'v1.4.75', latest: 'v1.4.76' },
  ...overrides,
});

/** A fake Console: answers sign-in with a session cookie, records every call. */
function fakeConsole(applyStatus = 202) {
  const calls: Array<{ url: string; headers: Record<string, string>; body: string }> = [];
  const fetchImpl = vi.fn(async (input: URL | RequestInfo, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, headers: (init?.headers ?? {}) as Record<string, string>, body: String(init?.body ?? '') });
    if (url.endsWith('/api/auth/login'))
      return new Response(JSON.stringify({ authenticated: true, csrfToken: 'csrf-1' }), {
        status: 200,
        headers: { 'set-cookie': 'asc_session=abc.def; HttpOnly; SameSite=Lax; Path=/' },
      });
    if (url.endsWith('/api/auth/logout')) return new Response('{"ok":true}', { status: 200 });
    return new Response(JSON.stringify(applyStatus < 300 ? { task: { id: 'task-7' } } : { error: 'Busy' }), {
      status: applyStatus,
    });
  });
  return { calls, fetchImpl: fetchImpl as unknown as typeof fetch };
}

beforeEach(() => {
  delete (globalThis as { arrakisDuneDockerSeen?: unknown }).arrakisDuneDockerSeen;
  vi.stubEnv('DUNE_API_URL', 'https://console.example.test');
});
afterEach(() => vi.unstubAllEnvs());

describe('Dune Docker webhook', () => {
  it('is off until a secret is configured', async () => {
    const hook = await load();
    expect((await hook.duneDockerWebhook(delivery(consoleUpdate()), fakeConsole().fetchImpl)).status).toBe(404);
  });

  it('refuses wrong signatures and old deliveries', async () => {
    vi.stubEnv('DUNE_WEBHOOK_SECRET', SECRET);
    const hook = await load();
    const { fetchImpl, calls } = fakeConsole();
    expect(
      (await hook.duneDockerWebhook(delivery(consoleUpdate(), { secret: 'x'.repeat(32) }), fetchImpl)).status,
    ).toBe(401);
    const old = new Date(Date.now() - 60 * 60_000).toISOString();
    expect((await hook.duneDockerWebhook(delivery(consoleUpdate({ sentAt: old })), fetchImpl)).status).toBe(401);
    expect(calls).toHaveLength(0);
  });

  it('answers a Console test message without touching the Console', async () => {
    vi.stubEnv('DUNE_WEBHOOK_SECRET', SECRET);
    const hook = await load();
    const { fetchImpl, calls } = fakeConsole();
    const response = await hook.duneDockerWebhook(delivery(consoleUpdate({ event: 'test', id: 'test:1' })), fetchImpl);
    expect(response.status).toBe(200);
    expect(calls).toHaveLength(0);
  });

  it('signs in, starts the Dune Docker update once, and signs out', async () => {
    vi.stubEnv('DUNE_WEBHOOK_SECRET', SECRET);
    vi.stubEnv('DUNE_ADMIN_PASSWORD', 'console-password');
    const hook = await load();
    const { fetchImpl, calls } = fakeConsole();
    const response = await hook.duneDockerWebhook(delivery(consoleUpdate()), fetchImpl);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      applied: true,
      kind: 'console',
      version: 'v1.4.76',
      taskId: 'task-7',
    });
    expect(calls.map((call) => new URL(call.url).pathname)).toEqual([
      '/api/auth/login',
      '/api/updates/apply-stack',
      '/api/auth/logout',
    ]);
    expect(JSON.parse(calls[0]!.body)).toEqual({ password: 'console-password' });
    expect(calls[1]!.headers).toMatchObject({ cookie: 'asc_session=abc.def', 'x-csrf-token': 'csrf-1' });

    // The Console retries with the same id: nothing runs twice.
    const again = await hook.duneDockerWebhook(delivery(consoleUpdate()), fetchImpl);
    expect(await again.json()).toMatchObject({ applied: false, reason: 'duplicate' });
    expect(calls).toHaveLength(3);
  });

  it('starts a game update through apply-game', async () => {
    vi.stubEnv('DUNE_WEBHOOK_SECRET', SECRET);
    vi.stubEnv('DUNE_ADMIN_PASSWORD', 'console-password');
    const hook = await load();
    const { fetchImpl, calls } = fakeConsole();
    const game = consoleUpdate({
      event: 'gameUpdate',
      id: 'gameUpdate:2001',
      data: { installed: '2000', latest: '2001' },
    });
    expect((await hook.duneDockerWebhook(delivery(game), fetchImpl)).status).toBe(200);
    expect(new URL(calls[1]!.url).pathname).toBe('/api/updates/apply-game');
  });

  it('leaves a kind alone when DUNE_AUTO_UPDATE turns it off', async () => {
    vi.stubEnv('DUNE_WEBHOOK_SECRET', SECRET);
    vi.stubEnv('DUNE_ADMIN_PASSWORD', 'console-password');
    vi.stubEnv('DUNE_AUTO_UPDATE', 'game');
    const hook = await load();
    const { fetchImpl, calls } = fakeConsole();
    const response = await hook.duneDockerWebhook(delivery(consoleUpdate()), fetchImpl);
    expect(await response.json()).toMatchObject({ applied: false, reason: 'disabled' });
    expect(calls).toHaveLength(0);
  });

  it('lets the Console retry when it refused the update', async () => {
    vi.stubEnv('DUNE_WEBHOOK_SECRET', SECRET);
    vi.stubEnv('DUNE_ADMIN_PASSWORD', 'console-password');
    const hook = await load();
    const busy = fakeConsole(409);
    expect((await hook.duneDockerWebhook(delivery(consoleUpdate()), busy.fetchImpl)).status).toBe(502);
    const ready = fakeConsole();
    expect((await hook.duneDockerWebhook(delivery(consoleUpdate()), ready.fetchImpl)).status).toBe(200);
  });

  it('never sends the password over plain HTTP to a public host', async () => {
    vi.stubEnv('DUNE_WEBHOOK_SECRET', SECRET);
    vi.stubEnv('DUNE_ADMIN_PASSWORD', 'console-password');
    vi.stubEnv('DUNE_API_URL', 'http://console.example.test');
    const hook = await load();
    const { fetchImpl, calls } = fakeConsole();
    expect((await hook.duneDockerWebhook(delivery(consoleUpdate()), fetchImpl)).status).toBe(502);
    expect(calls).toHaveLength(0);
    expect(hook.consoleAllowsPassword('http://192.168.1.20:8080')).toBe(true);
    expect(hook.consoleAllowsPassword('http://127.0.0.1:8080')).toBe(true);
  });
});
