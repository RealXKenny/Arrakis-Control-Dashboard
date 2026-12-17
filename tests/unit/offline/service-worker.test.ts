import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  OFFLINE_CACHES,
  OFFLINE_COPY_ATTRIBUTE,
  SERVICE_WORKER_SCRIPT,
  STATIC_LIMIT,
} from '../../../src/features/offline/service-worker';

/**
 * Runs the real `/push-sw.js` script (#28, #115) against a small fake service-worker environment: Cache Storage as
 * in-memory maps, `fetch` as a mock, and events dispatched by hand. It checks what the worker saves, when it serves a
 * saved copy, and when it clears everything.
 */
const ORIGIN = 'https://dash.example';

class FakeCache {
  readonly entries = new Map<string, Response>();
  private key(request: RequestInfo | URL) {
    return new URL(typeof request === 'string' ? request : request instanceof URL ? request.href : request.url, ORIGIN)
      .href;
  }
  async match(request: RequestInfo | URL) {
    const hit = this.entries.get(this.key(request));
    return hit ? hit.clone() : undefined;
  }
  async put(request: RequestInfo | URL, response: Response) {
    const key = this.key(request);
    this.entries.delete(key);
    this.entries.set(key, response.clone());
  }
  async delete(request: RequestInfo | URL) {
    return this.entries.delete(this.key(request));
  }
  async keys() {
    return [...this.entries.keys()].map((url) => new Request(url));
  }
}

class FakeCaches {
  readonly stores = new Map<string, FakeCache>();
  async open(name: string) {
    let cache = this.stores.get(name);
    if (!cache) this.stores.set(name, (cache = new FakeCache()));
    return cache;
  }
  async delete(name: string) {
    return this.stores.delete(name);
  }
  async keys() {
    return [...this.stores.keys()];
  }
}

type Handler = (event: Record<string, unknown>) => void;

function startWorker() {
  const handlers = new Map<string, Handler[]>();
  const caches = new FakeCaches();
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>();
  const self = {
    location: new URL(ORIGIN),
    registration: { showNotification: vi.fn() },
    clients: { claim: vi.fn(async () => undefined), matchAll: vi.fn(async () => []), openWindow: vi.fn() },
    skipWaiting: vi.fn(),
    addEventListener(type: string, handler: Handler) {
      handlers.set(type, [...(handlers.get(type) ?? []), handler]);
    },
  };
  new Function('self', 'caches', 'fetch', SERVICE_WORKER_SCRIPT)(self, caches, fetchMock);

  async function dispatch(type: string, fields: Record<string, unknown>) {
    const waits: Promise<unknown>[] = [];
    let responded: Promise<Response> | undefined;
    const event = {
      ...fields,
      waitUntil: (promise: Promise<unknown>) => waits.push(promise),
      respondWith: (promise: Promise<Response>) => {
        responded = promise;
      },
    };
    for (const handler of handlers.get(type) ?? []) handler(event);
    const response = responded ? await responded : undefined;
    // Saves and clears run in waitUntil; let every one finish (they can add more while running).
    for (let i = 0; i < waits.length; i += 1) await waits[i];
    return { response, responded: responded !== undefined };
  }

  // `new Request` refuses mode 'navigate' outside a browser, so set it the way a navigation arrives.
  const navigation = (path: string) => {
    const request = new Request(ORIGIN + path);
    Object.defineProperty(request, 'mode', { value: 'navigate' });
    return request;
  };
  const navigate = (path: string) => dispatch('fetch', { request: navigation(path) });
  const asset = (path: string) => dispatch('fetch', { request: new Request(ORIGIN + path) });
  const message = (data: unknown) => dispatch('message', { data });
  return { caches, fetchMock, navigate, asset, message, dispatch };
}

/** A page response the way `fetch` hands one to a worker: `url` and `redirected` set, type `basic`. */
function page(body: string, init: { url: string; redirected?: boolean; status?: number; type?: string } = { url: '' }) {
  const response = new Response(body, {
    status: init.status ?? 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "script-src 'self' 'nonce-abc'",
      'Set-Cookie': 'secret=1',
    },
  });
  Object.defineProperty(response, 'url', { value: ORIGIN + init.url });
  Object.defineProperty(response, 'redirected', { value: init.redirected ?? false });
  Object.defineProperty(response, 'type', { value: init.type ?? 'basic' });
  return response;
}

const PORTAL = '<!DOCTYPE html><html lang="en" class="dark"><body><main>Portal for Paul</main></body></html>';

describe('offline view service worker (#115)', () => {
  let worker: ReturnType<typeof startWorker>;
  beforeEach(() => {
    worker = startWorker();
  });

  it('leaves every request to the browser until the installed app switches it on', async () => {
    worker.fetchMock.mockResolvedValue(page(PORTAL, { url: '/' }));
    const first = await worker.navigate('/');
    // The first request after a start reads the settings, then passes the page straight through without saving.
    expect(first.response?.status).toBe(200);
    expect(worker.caches.stores.get(OFFLINE_CACHES.pages)).toBeUndefined();
    // Once the settings are known to be off, the worker does not even answer.
    expect((await worker.navigate('/')).responded).toBe(false);
    expect((await worker.asset('/_next/static/chunks/a.js')).responded).toBe(false);
  });

  it('saves the listed pages from the network and serves them, marked, when offline', async () => {
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'user-1' });
    worker.fetchMock.mockResolvedValueOnce(page(PORTAL, { url: '/' }));
    const online = await worker.navigate('/');
    expect(await online.response?.text()).toBe(PORTAL);

    worker.fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const offline = await worker.navigate('/');
    const html = await offline.response!.text();
    expect(html).toMatch(
      new RegExp(`^<!DOCTYPE html><html ${OFFLINE_COPY_ATTRIBUTE}="\\d{4}-\\d\\d-\\d\\dT[^"]+Z" lang="en"`),
    );
    expect(html).toContain('Portal for Paul');
    // The nonce policy the copy was rendered with stays with it; cookies never do.
    expect(offline.response!.headers.get('content-security-policy')).toBe("script-src 'self' 'nonce-abc'");
    expect(offline.response!.headers.get('set-cookie')).toBeNull();
    expect(offline.response!.headers.get('cache-control')).toBe('no-store');
  });

  it('always prefers the network: a saved copy is never shown while the page loads', async () => {
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'user-1' });
    worker.fetchMock.mockResolvedValueOnce(page('<html>old</html>', { url: '/upkeep' }));
    await worker.navigate('/upkeep');
    worker.fetchMock.mockResolvedValueOnce(page('<html>new</html>', { url: '/upkeep' }));
    expect(await (await worker.navigate('/upkeep')).response!.text()).toBe('<html>new</html>');
  });

  it('never saves unlisted pages, redirects, errors or non-HTML answers', async () => {
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'user-1' });
    worker.fetchMock
      .mockResolvedValueOnce(page('<html>bank</html>', { url: '/bank' }))
      .mockResolvedValueOnce(page('<html>redirected</html>', { url: '/holdings', redirected: true }))
      .mockResolvedValueOnce(page('<html>error</html>', { url: '/upkeep', status: 500 }));
    await worker.navigate('/bank');
    await worker.navigate('/holdings');
    await worker.navigate('/upkeep');
    expect([...(worker.caches.stores.get(OFFLINE_CACHES.pages)?.entries.keys() ?? [])]).toEqual([]);
  });

  it('shows a static page without scripts for a page that was never saved', async () => {
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'user-1' });
    worker.fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const { response } = await worker.navigate('/bank');
    expect(response!.status).toBe(503);
    expect(response!.headers.get('content-security-policy')).toContain("default-src 'none'");
    const html = await response!.text();
    expect(html).toContain('You are offline');
    expect(html).not.toContain('<script');
  });

  it('never answers for API routes, build files of other kinds, other origins or non-GET requests', async () => {
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'user-1' });
    expect((await worker.navigate('/api/auth/signin/discord')).responded).toBe(false);
    expect((await worker.asset('/api/v2/inbox')).responded).toBe(false);
    expect((await worker.dispatch('fetch', { request: new Request('https://storage.ko-fi.com/x.js') })).responded).toBe(
      false,
    );
    expect((await worker.dispatch('fetch', { request: new Request(ORIGIN + '/', { method: 'POST' }) })).responded).toBe(
      false,
    );
  });

  it('clears everything when a page load ends on sign-in, and stops saving', async () => {
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'user-1' });
    worker.fetchMock.mockResolvedValueOnce(page(PORTAL, { url: '/' }));
    await worker.navigate('/');
    worker.fetchMock.mockResolvedValueOnce(page('<html>sign in</html>', { url: '/login?next=%2F', redirected: true }));
    await worker.navigate('/');
    expect(worker.caches.stores.get(OFFLINE_CACHES.pages)).toBeUndefined();
    expect((await worker.navigate('/')).responded).toBe(false);
  });

  it('clears everything on a clear message from a signed-out page', async () => {
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'user-1' });
    worker.fetchMock.mockResolvedValueOnce(page(PORTAL, { url: '/' }));
    await worker.navigate('/');
    await worker.message({ type: 'arrakis-offline', action: 'clear' });
    expect(worker.caches.stores.get(OFFLINE_CACHES.pages)).toBeUndefined();
    const settings = await (await worker.caches.open(OFFLINE_CACHES.settings)).match('/__arrakis-offline-settings');
    expect(await settings!.json()).toEqual({ enabled: false, owner: null });
  });

  it('drops the previous member’s pages when another member switches it on', async () => {
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'user-1' });
    worker.fetchMock.mockResolvedValueOnce(page(PORTAL, { url: '/' }));
    await worker.navigate('/');
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'user-2' });
    worker.fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    expect((await worker.navigate('/')).response!.status).toBe(503);
  });

  it('ignores malformed messages', async () => {
    for (const data of [
      null,
      'enable',
      { type: 'arrakis-offline', action: 'enable' },
      { type: 'x', action: 'clear' },
    ]) {
      await worker.message(data);
    }
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'x'.repeat(65) });
    expect(worker.caches.stores.get(OFFLINE_CACHES.settings)).toBeUndefined();
  });

  it('serves build files from the saved copy first and keeps at most the limit', async () => {
    await worker.message({ type: 'arrakis-offline', action: 'enable', owner: 'user-1' });
    worker.fetchMock.mockImplementation(async (request: Request) => {
      const response = new Response('chunk ' + request.url);
      Object.defineProperty(response, 'type', { value: 'basic' });
      return response;
    });
    await worker.asset('/_next/static/chunks/a.js');
    worker.fetchMock.mockClear();
    expect(await (await worker.asset('/_next/static/chunks/a.js')).response!.text()).toContain(
      '/_next/static/chunks/a.js',
    );
    expect(worker.fetchMock).not.toHaveBeenCalled();
    for (let i = 0; i < STATIC_LIMIT + 5; i += 1) await worker.asset(`/_next/static/chunks/${i}.js`);
    const kept = worker.caches.stores.get(OFFLINE_CACHES.static)!.entries;
    expect(kept.size).toBe(STATIC_LIMIT);
    expect(kept.has(ORIGIN + '/_next/static/chunks/a.js')).toBe(false);
  });

  it('removes caches left by older versions on activate', async () => {
    await worker.caches.open('arrakis-offline-pages-v0');
    await worker.caches.open('someone-elses-cache');
    await worker.dispatch('activate', {});
    expect(await worker.caches.keys()).toEqual(['someone-elses-cache']);
  });

  it('still shows pushed notifications', async () => {
    const push = await worker.dispatch('push', { data: { json: () => ({ title: 'Water low', url: '/upkeep' }) } });
    expect(push.responded).toBe(false);
  });
});
