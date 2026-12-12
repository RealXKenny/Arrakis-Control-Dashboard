import path from 'node:path';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const { version } = JSON.parse(readFileSync(path.join(projectRoot, 'package.json'), 'utf8')) as { version: string };

/**
 * One content hash over the large map assets (terrain bundles, map tiles and their previews). Their URLs carry it as
 * `?v=`, so the asset route can mark them immutable: a browser keeps them until a release actually changes the bytes,
 * instead of downloading tens of megabytes again every hour.
 */
function mapAssetRevision(): string {
  const hash = createHash('sha256');
  const walk = (dir: string) => {
    let entries: import('node:fs').Dirent[];
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.isFile()) hash.update(path.relative(projectRoot, file)).update(readFileSync(file));
    }
  };
  for (const dir of ['src/assets/terrain', 'src/assets/maps/deep-desert', 'src/assets/maps/hagga-basin'])
    walk(path.join(projectRoot, dir));
  return hash.digest('hex').slice(0, 16);
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The header badge shows the running dashboard version without bundling package.json into the client.
  env: { NEXT_PUBLIC_APP_VERSION: version, NEXT_PUBLIC_MAP_ASSET_REV: mapAssetRevision() },
  allowedDevOrigins: ['127.0.0.1'],
  experimental: {
    // The proxy buffers request bodies for the route behind it and cuts them at 10 MB by default; base downloads of
    // the biggest bases are larger. Every route still caps its own body with readBoundedBody.
    proxyClientMaxBodySize: '64mb',
  },

  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.discordapp.com', pathname: '/avatars/**' }],
  },

  // Dev note: show the standalone build where the image spice is buried.
  outputFileTracingRoot: projectRoot,
  outputFileTracingIncludes: {
    '/api/assets/*': ['./src/assets/**/*'],
  },

  async redirects() {
    // Dev note: one front door is plenty; query strings travel with the visitor.
    return [
      // The Portal lives at the site root; old /portal links (bookmarks, Discord posts) land there with their query.
      { source: '/portal', destination: '/', permanent: true },
      { source: '/home', destination: '/', permanent: false },
      // Old sign-in links keep working now that Auth.js owns the login screen.
      { source: '/auth/login', destination: '/login', permanent: false },
    ];
  },

  async rewrites() {
    // A signed-in member (any session cookie) sees the Portal at `/`; the session is still checked by the page, which
    // sends an expired one to sign in. Without the cookie, app/page.tsx asks the visitor to sign in.
    const portalAtRoot = ['__Host-dashboard_session', 'dashboard_session'].map((key) => ({
      source: '/',
      has: [{ type: 'cookie' as const, key }],
      destination: '/portal',
    }));
    return {
      beforeFiles: portalAtRoot,
      afterFiles: [
        {
          source: '/items/:path*',
          destination: '/api/assets/items/:path*',
        },
        {
          source: '/game-art/:path*',
          destination: '/api/assets/game-art/:path*',
        },
        {
          source: '/maps/:path*',
          destination: '/api/assets/maps/:path*',
        },
        {
          source: '/favicon.ico',
          destination: '/api/assets/favicon.ico',
        },
      ],
    };
  },
};

export default nextConfig;
