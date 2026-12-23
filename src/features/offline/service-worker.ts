/**
 * The dashboard's one service worker, served at `/push-sw.js` with scope `/`.
 *
 * It does two jobs:
 *
 * 1. Device notifications (#28): shows pushed messages and opens the inbox (or the pushed page) when one is tapped.
 * 2. Offline view of the last Portal visit (#115): once the installed app has switched it on, it keeps the last copy of
 *    the Portal, Holdings and Base upkeep pages and the build files they load, and shows those copies, marked as
 *    offline, when the app is opened without a connection.
 *
 * Offline copies, and why they are safe:
 *
 * - Nothing is saved until a page running in the installed app (display mode `standalone`) sends `enable` with the
 *   member's id (`offline-copy.tsx`). A browser tab never switches it on, and a worker that was only registered for
 *   notifications keeps passing every request straight to the network.
 * - Only the exact paths in `OFFLINE_PAGES` are saved, only from a successful same-origin page load that was not
 *   redirected (an expired session redirects to sign in, so a sign-in page is never saved as the Portal).
 * - Pages are always loaded from the network first. The saved copy is used only when the network request fails, so a
 *   member who is online always sees the live page.
 * - Every saved page is cleared when a signed-out page loads (sign-out, an expired session), when a page load ends on
 *   `/login`, and when a different member switches it on. A shared computer does not keep one member's pages for the
 *   next.
 * - A saved copy is served with `data-offline-copy="<saved time>"` on `<html>`. The client banner reads it, says the
 *   page is from that time, and stops the page's live refresh, so no reading pretends to be current.
 * - Build files under `/_next/static/` are content-hashed and never change, so they are served from the saved copy
 *   first. Their cache is capped at `STATIC_LIMIT` files, oldest first out.
 *
 * Everything here is plain JavaScript in a string because the route serves it as a file; keep it free of template
 * literals so it can live inside this one. `tests/unit/offline/service-worker.test.ts` runs the real script against a
 * fake worker environment.
 */

/**
 * Pages the installed app keeps for offline use. `/` is the Portal for a signed-in member (see next.config.ts); old
 * `/portal` links redirect there, so they are not listed.
 */
export const OFFLINE_PAGES = ['/', '/holdings', '/upkeep'] as const;

/** Cache names. Bump the version suffix when the saved format changes; `activate` deletes older ones. */
export const OFFLINE_CACHES = {
  pages: 'arrakis-offline-pages-v1',
  static: 'arrakis-offline-static-v1',
  settings: 'arrakis-offline-settings-v1',
} as const;

/** Most build files kept for offline use. A full Portal load fetches well under 100. */
export const STATIC_LIMIT = 300;

/** The message a page posts to the worker. `enable` comes only from the installed app; `clear` from signed-out pages. */
export type OfflineMessage =
  { type: 'arrakis-offline'; action: 'enable'; owner: string } | { type: 'arrakis-offline'; action: 'clear' };

/** Name of the `<html>` attribute a saved copy is served with; its value is the time the copy was saved (ISO 8601). */
export const OFFLINE_COPY_ATTRIBUTE = 'data-offline-copy';

const PUSH_SCRIPT = `
self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (error) { data = {}; }
  const title = typeof data.title === 'string' ? data.title.slice(0, 120) : 'Arrakis Control';
  const url = typeof data.url === 'string' && data.url.startsWith('/') && !data.url.startsWith('//') ? data.url : '/inbox';
  // A dot on the installed app's icon until the inbox is opened, where the number is filled in (#314).
  if (self.navigator && self.navigator.setAppBadge) event.waitUntil(self.navigator.setAppBadge().catch(() => undefined));
  event.waitUntil(self.registration.showNotification(title, {
    body: typeof data.body === 'string' ? data.body.slice(0, 300) : '',
    tag: typeof data.tag === 'string' ? data.tag.slice(0, 64) : 'arrakis',
    renotify: true,
    icon: '/app-icon/192.png',
    badge: '/app-icon/192.png',
    data: { url },
  }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/inbox', self.location.origin);
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
    for (const client of windows) {
      if (new URL(client.url).origin === url.origin && 'focus' in client) {
        return client.focus().then((focused) => (focused && 'navigate' in focused ? focused.navigate(url.href) : focused));
      }
    }
    return self.clients.openWindow(url.href);
  }));
});
`;

const OFFLINE_SCRIPT = `
const OFFLINE_PAGES = ${JSON.stringify(OFFLINE_PAGES)};
const PAGES = ${JSON.stringify(OFFLINE_CACHES.pages)};
const STATIC = ${JSON.stringify(OFFLINE_CACHES.static)};
const SETTINGS = ${JSON.stringify(OFFLINE_CACHES.settings)};
const STATIC_LIMIT = ${STATIC_LIMIT};
const ATTRIBUTE = ${JSON.stringify(OFFLINE_COPY_ATTRIBUTE)};
const SETTINGS_KEY = '/__arrakis-offline-settings';
const SAVED_AT = 'x-arrakis-saved-at';

// null until read from the settings cache; a worker can be stopped and restarted at any time, so memory is only a
// shortcut and the cache is the record.
let settings = null;

function readSettings() {
  if (settings) return Promise.resolve(settings);
  return caches.open(SETTINGS)
    .then((cache) => cache.match(SETTINGS_KEY))
    .then((response) => (response ? response.json() : null))
    .then((stored) => {
      settings = stored && stored.enabled === true && typeof stored.owner === 'string'
        ? { enabled: true, owner: stored.owner }
        : { enabled: false, owner: null };
      return settings;
    })
    .catch(() => {
      settings = { enabled: false, owner: null };
      return settings;
    });
}

function writeSettings(next) {
  settings = next;
  return caches.open(SETTINGS).then((cache) => cache.put(SETTINGS_KEY, new Response(JSON.stringify(next), {
    headers: { 'Content-Type': 'application/json' },
  })));
}

// Drops every saved page and build file and switches saving off until the installed app switches it on again.
function clearOffline() {
  return Promise.all([caches.delete(PAGES), caches.delete(STATIC)])
    .then(() => writeSettings({ enabled: false, owner: null }));
}

function enableOffline(owner) {
  return readSettings().then((current) => {
    if (current.enabled && current.owner === owner) return undefined;
    // A different member on this device: never show them the previous member's pages.
    const reset = current.owner && current.owner !== owner ? Promise.all([caches.delete(PAGES), caches.delete(STATIC)]) : Promise.resolve();
    return reset.then(() => writeSettings({ enabled: true, owner }));
  });
}

function isSignInPath(pathname) {
  return pathname === '/login' || pathname.startsWith('/login/');
}

// Keeps a successful page load of a listed page. Only the body and its type and security headers are kept: the
// Content-Security-Policy carries the nonce the page's inline scripts were rendered with, so the copy still runs.
function savePage(pathname, response) {
  return response.text().then((body) => caches.open(PAGES).then((cache) => {
    const headers = new Headers();
    for (const name of ['content-type', 'content-security-policy', 'referrer-policy', 'x-content-type-options', 'x-frame-options']) {
      const value = response.headers.get(name);
      if (value) headers.set(name, value);
    }
    headers.set(SAVED_AT, new Date().toISOString());
    return cache.put(pathname, new Response(body, { status: 200, headers }));
  }));
}

// Serves a saved page with the offline marker on <html>, or null when there is none.
function savedPage(pathname) {
  return caches.open(PAGES).then((cache) => cache.match(pathname)).then((saved) => {
    if (!saved) return null;
    const savedAt = saved.headers.get(SAVED_AT) || '';
    return saved.text().then((body) => {
      const marked = body.replace(/<html(?=[\\s>])/i, '<html ' + ATTRIBUTE + '="' + savedAt.replace(/[^0-9TZ:.+-]/g, '') + '"');
      const headers = new Headers(saved.headers);
      headers.set('Cache-Control', 'no-store');
      return new Response(marked, { status: 200, headers });
    });
  });
}

// Shown for a page that was never saved. Static, no scripts, links to the pages that may be saved.
function offlineFallback() {
  const body = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<title>Offline | Arrakis Control</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0f12;color:#e8dcc4;font:16px/1.5 system-ui,sans-serif}'
    + 'main{max-width:28rem;padding:2rem}a{color:#e8a33d}h1{font-size:1.25rem}</style></head><body><main>'
    + '<h1>You are offline</h1><p>This page was not saved on this device. The app keeps your last visit to these pages:</p>'
    + '<p><a href="/">Portal</a> · <a href="/holdings">Holdings</a> · <a href="/upkeep">Base upkeep</a></p>'
    + '<p>Reconnect to see current readings.</p></main></body></html>';
  return new Response(body, {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
      'Cache-Control': 'no-store',
    },
  });
}

function handleNavigation(event, url) {
  return readSettings().then((current) => fetch(event.request).then((response) => {
    if (!current.enabled) return response;
    const finalPath = response.url ? new URL(response.url).pathname : url.pathname;
    if (isSignInPath(finalPath)) {
      event.waitUntil(clearOffline());
    } else if (
      OFFLINE_PAGES.includes(url.pathname)
      && response.status === 200
      && !response.redirected
      && response.type === 'basic'
      && (response.headers.get('content-type') || '').includes('text/html')
    ) {
      event.waitUntil(savePage(url.pathname, response.clone()).catch(() => undefined));
    }
    return response;
  }, (error) => {
    if (!current.enabled) throw error;
    return savedPage(url.pathname).then((saved) => saved || offlineFallback());
  }));
}

function trimStatic(cache) {
  return cache.keys().then((keys) => Promise.all(keys.slice(0, Math.max(0, keys.length - STATIC_LIMIT)).map((key) => cache.delete(key))));
}

function handleStatic(event) {
  return readSettings().then((current) => {
    if (!current.enabled) return fetch(event.request);
    return caches.open(STATIC).then((cache) => cache.match(event.request).then((hit) => {
      if (hit) return hit;
      return fetch(event.request).then((response) => {
        if (response.status === 200 && response.type === 'basic') {
          event.waitUntil(cache.put(event.request, response.clone()).then(() => trimStatic(cache)).catch(() => undefined));
        }
        return response;
      });
    }));
  });
}

self.addEventListener('activate', (event) => {
  const current = [PAGES, STATIC, SETTINGS];
  event.waitUntil(caches.keys().then((names) => Promise.all(names
    .filter((name) => name.startsWith('arrakis-offline-') && !current.includes(name))
    .map((name) => caches.delete(name)))));
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'arrakis-offline') return;
  if (data.action === 'clear') {
    event.waitUntil(clearOffline());
  } else if (data.action === 'enable' && typeof data.owner === 'string' && data.owner.length > 0 && data.owner.length <= 64) {
    event.waitUntil(enableOffline(data.owner));
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  // Known to be off: leave the request to the browser untouched.
  if (settings && !settings.enabled) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_next/')) return;
    event.respondWith(handleNavigation(event, url));
  } else if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(handleStatic(event));
  }
});
`;

/** The full worker script served at `/push-sw.js`. */
export const SERVICE_WORKER_SCRIPT = `'use strict';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
${PUSH_SCRIPT}${OFFLINE_SCRIPT}`;
