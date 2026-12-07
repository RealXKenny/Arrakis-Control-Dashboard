import '../../../lib/assert-server';
import { open } from 'node:fs/promises';
import path from 'node:path';
import casinoVoiceManifest from '../../../assets/audio/casino/solaris-v1/manifest.json';

export const config = {
  api: {
    responseLimit: '32mb',
  },
};

const assetRoot = path.resolve(process.cwd(), 'src', 'assets');
const contentTypes = Object.freeze({
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gz': 'application/gzip',
  '.mp3': 'audio/mpeg',
});
const casinoVoiceFiles = new Set(Object.values(casinoVoiceManifest.clips).map((clip) => clip.file));
const isCasinoVoiceAsset = (segments: string[]) =>
  segments.length === 4 &&
  segments[0] === 'audio' &&
  segments[1] === 'casino' &&
  segments[2] === 'solaris-v1' &&
  casinoVoiceFiles.has(segments[3]);

// The Deep Desert renderer's bundle (src/assets/terrain/v2); mirrors RENDERED_TERRAIN_ASSET in
// features/map/terrain/rendered/terrain-assets.ts.
const RENDERED_TERRAIN_ASSET =
  /^(?:meshes\.(?:json|bin)|layout-(?:[0-9]|1[01])\.(?:json|bin|hf)|(?:outside|rock-common|sand-ring|sand-base)\.(?:json|bin)|rock-uv\.bin|tex\/(?:det1|det2|brk|rock)\.bin)\.gz$/;

const GAME_ART_FOLDERS = new Set(['vehicles', 'research', 'placeables', 'specialization', 'houses', 'decrees']);

function isTerrainAsset(segments: string[]) {
  const name = segments.slice(1).join('/');
  if (segments[1] === 'v2') return RENDERED_TERRAIN_ASSET.test(segments.slice(2).join('/'));
  if (/^hagga\.(?:json|hf)\.gz$/.test(name)) return true;
  return /^(?:meshes\.(?:json|bin)|layout-(?:[0-9]|1[01])\.(?:json|bin|hf)|tex\/(?:det1|det2|brk)\.rgba)\.gz$/.test(
    name,
  );
}

function isTiledMapAsset(segments: string[]) {
  return (
    segments.length === 3 &&
    segments[0] === 'maps' &&
    /^(?:deep-desert|hagga-basin)$/.test(segments[1]) &&
    /^(?:(?:0|1)-(?:0|1)|preview)\.webp$/.test(segments[2])
  );
}

/**
 * Terrain bundles and map tiles requested with the build's content hash (`?v=`, see features/map/asset-url.ts) cannot
 * change under that URL, so the browser may keep them for a year without asking again. Everything else is cached for
 * an hour and then revalidated with an ETag, which costs a 304 rather than the file.
 */
const REVISIONED_CACHE = 'public, max-age=31536000, immutable';
const DEFAULT_CACHE = 'public, max-age=3600, stale-while-revalidate=86400';

function isRevisionedRequest(segments: string[], query: Record<string, unknown>): boolean {
  const rev = process.env.NEXT_PUBLIC_MAP_ASSET_REV;
  return Boolean(rev) && query.v === rev && (segments[0] === 'terrain' || isTiledMapAsset(segments));
}

/** Weak validator from size and modification time: cheap, and it changes whenever a release replaces the file. */
function entityTag(size: number, mtimeMs: number): string {
  return `W/"${size.toString(36)}-${Math.floor(mtimeMs).toString(36)}"`;
}

function isModelAsset(segments: string[]) {
  return (
    (segments.length === 3 &&
      segments[0] === 'models' &&
      ['native', 'client'].includes(segments[1]) &&
      segments[2] === 'catalog.json.gz') ||
    (segments.length === 3 &&
      segments[0] === 'models' &&
      segments[1] === 'client' &&
      /^client-(?:meshes|textures)-(?:0|[1-9][0-9]?)\.bin\.gz$/.test(segments[2])) ||
    (segments.length === 4 &&
      segments[0] === 'models' &&
      segments[1] === 'native' &&
      segments[2] === 'meshpacks' &&
      /^meshpack-[0-9]\.bin\.gz$/.test(segments[3]))
  );
}

function resolveAsset(parts: unknown): { file: string; contentType: string; segments: string[] } | null {
  if (!Array.isArray(parts) || parts.some((part) => typeof part !== 'string')) return null;
  const segments = parts as string[];
  const validFile =
    (segments.length === 1 && segments[0] === 'favicon.ico') ||
    (segments.length === 2 && segments[0] === 'share' && /^(?:preview|mark)-v1\.png$/.test(segments[1])) ||
    // The bot's game chat relay hands these out as player avatars; Discord fetches them by URL.
    (segments.length === 2 && segments[0] === 'chat-avatars' && /^[0-9]{3}\.png$/.test(segments[1])) ||
    (segments.length === 2 && ['items', 'maps'].includes(segments[0])) ||
    // Game textures from the Console (vehicles, research, base containers, Landsraad houses and decrees, specializations).
    (segments.length === 3 &&
      segments[0] === 'game-art' &&
      GAME_ART_FOLDERS.has(segments[1]) &&
      /\.png$/i.test(segments[2])) ||
    isTiledMapAsset(segments) ||
    isModelAsset(segments) ||
    isCasinoVoiceAsset(segments) ||
    (segments[0] === 'terrain' && isTerrainAsset(segments));
  if (
    !validFile ||
    segments.some((segment) => !segment || segment === '.' || segment === '..' || /[\\/]/.test(segment))
  )
    return null;

  const extension = path.extname(segments.at(-1)!).toLowerCase();
  if (extension === '.mp3' && !isCasinoVoiceAsset(segments)) return null;
  const contentType = contentTypes[extension as keyof typeof contentTypes];
  if (!contentType) return null;

  const file = path.resolve(assetRoot, ...segments);
  if (!file.startsWith(`${assetRoot}${path.sep}`)) return null;
  return { file, contentType, segments };
}

export default async function handler(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }

  const asset = resolveAsset(req.query.path);
  if (!asset) return res.status(404).end();

  // One handle for both the size check and the read, so the file that is described is the file that is sent.
  let handle: Awaited<ReturnType<typeof open>> | undefined;
  try {
    handle = await open(asset.file, 'r');
    const info = await handle.stat();
    if (!info.isFile()) return res.status(404).end();
    const isPreviewCatalog = asset.segments.join('/') === 'models/client/catalog.json.gz';
    const tag = entityTag(info.size, info.mtimeMs);
    // The catalog is small and changes when preview packs are rebuilt; always revalidate it.
    res.setHeader(
      'Cache-Control',
      isPreviewCatalog ? 'no-cache' : isRevisionedRequest(asset.segments, req.query) ? REVISIONED_CACHE : DEFAULT_CACHE,
    );
    res.setHeader('ETag', tag);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    const match = req.headers?.['if-none-match'];
    if (typeof match === 'string' && match.split(',').some((value) => value.trim() === tag))
      return res.status(304).end();
    const body = await handle.readFile();
    res.setHeader('Content-Type', asset.contentType);
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('Content-Length', String(body.byteLength));
    if (req.method === 'HEAD') return res.status(200).end();
    // Written directly, never through res.send(): Next.js treats a Buffer as JSON-like there, stringifies it and hashes
    // the string for an ETag. For a 6 MB map tile that blocked the whole server for about a quarter of a second, so
    // one visitor opening a map stalled every other page for seconds.
    res.statusCode = 200;
    return res.end(body);
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') return res.status(404).end();
    return res.status(500).end();
  } finally {
    await handle?.close().catch(() => undefined);
  }
}
