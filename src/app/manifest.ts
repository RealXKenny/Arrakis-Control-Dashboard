import type { MetadataRoute } from 'next';

/**
 * Web app manifest: lets members install the dashboard from the browser ("Install app" / "Add to Home Screen") so it
 * opens in its own window with the Arrakis icon. The only service worker is `/push-sw.js` for device notifications
 * (#28); it has no fetch handler, so nothing private is cached offline and an installed dashboard needs a connection
 * like the browser tab does.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Arrakis Control',
    short_name: 'Arrakis',
    description: 'Live maps, bases, guilds and seasons for your Dune: Awakening community.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0d0f12',
    theme_color: '#0d0f12',
    icons: [
      { src: '/app-icon/192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/app-icon/512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/app-icon/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Live map', url: '/map' },
      { name: 'Inbox', url: '/inbox' },
      { name: "What's new", url: '/changelog' },
    ],
  };
}
