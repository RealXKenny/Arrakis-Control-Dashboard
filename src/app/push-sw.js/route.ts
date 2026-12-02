/**
 * The service worker for device notifications (#28). It only shows pushed messages and opens the inbox when one is
 * tapped. It has no fetch handler, so it never caches or intercepts pages and nothing private is stored offline.
 */
const SCRIPT = `'use strict';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (error) { data = {}; }
  const title = typeof data.title === 'string' ? data.title.slice(0, 120) : 'Arrakis Control';
  const url = typeof data.url === 'string' && data.url.startsWith('/') && !data.url.startsWith('//') ? data.url : '/inbox';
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

export const dynamic = 'force-static';

export function GET() {
  return new Response(SCRIPT, {
    headers: {
      'Content-Type': 'text/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Service-Worker-Allowed': '/',
    },
  });
}
