import '../../../lib/assert-server';
import { open } from 'node:fs/promises';
import path from 'node:path';
import casinoVoiceManifest from '../../../assets/audio/casino/solaris-v1/manifest.json';
import mapImageVariants from '../../../assets/maps/variants.json';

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
  if (segments[1] === 'v2') return RENDERED_TERRAIN_ASSET.test(segments.slice(2).join('/'));
  // The detail textures, decoded, for browsers without compressed texture support (see UNCOMPRESSED_DETAIL).
  return /^tex\/(?:det1|det2|brk)\.rgba\.gz$/.test(segments.slice(1).join('/'));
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
 * Smaller copies of the large map images (#136), made offline by `scripts/maintenance/build-map-image-variants.mjs`
 * and listed in `src/assets/maps/variants.json` by source path inside `maps/` (`deep-desert/0-0.webp`,
 * `arrakeen.png`). Only copies listed there are ever served in place of a source, so a stray file next to a map image
 * cannot be picked up, and `tests/api/map-image-variants.test.ts` fails when a source changed without its copies.
 */
type VariantFormat = 'avif' | 'webp';
const VARIANT_ORDER: readonly VariantFormat[] = ['avif', 'webp'];
const variantManifest = mapImageVariants as Record<string, { variants: Partial<Record<VariantFormat, number>> }>;

/**
 * Whether the request's `Accept` header names `type` explicitly with a non-zero quality. Wildcards (`image/*`,
 * `*\/*`) do not count: tools such as curl send `*\/*` without being able to show AVIF, while every browser that
 * decodes AVIF or WebP lists the type by name.
 */
function acceptsExplicitly(header: unknown, type: string): boolean {
  if (typeof header !== 'string' || header.length > 2048) return false;
  return header.split(',').some((entry) => {
    const [media, ...params] = entry.split(';').map((part) => part.trim().toLowerCase());
    if (media !== type) return false;
    const quality = params.find((param) => param.startsWith('q='));
    return quality === undefined || Number(quality.slice(2)) > 0;
  });
}

/**
 * Picks the smallest copy of a map image this browser can decode; copies are always smaller than their source.
 * Returns null when the image has no copies, so the response does not vary. Otherwise it returns the chosen format,
 * or `source` for the original, and the response must carry `Vary: Accept` even when the original is sent, so a
 * shared cache never hands an AVIF to a browser without support.
 */
function negotiateMapVariant(segments: string[], accept: unknown): VariantFormat | 'source' | null {
  if (segments[0] !== 'maps') return null;
  const entry = variantManifest[segments.slice(1).join('/')];
  // Sources whose copies saved too little are listed with no variants; they are served as they are, without Vary.
  if (!entry || !VARIANT_ORDER.some((format) => entry.variants[format])) return null;
  // The smallest copy this browser names in Accept; the manifest records each copy's size.
  let best: VariantFormat | null = null;
  for (const format of VARIANT_ORDER) {
    const bytes = entry.variants[format];
    if (!bytes || !acceptsExplicitly(accept, `image/${format}`)) continue;
    if (best === null || bytes < entry.variants[best]!) best = format;
  }
  if (best) return best;
  return 'source';
}

/**
 * Terrain bundles and map images requested with the build's content hash (`?v=`, see features/map/asset-url.ts) cannot
 * change under that URL, so the browser may keep them for a year without asking again. Everything else is cached for
 * an hour and then revalidated with an ETag, which costs a 304 rather than the file.
 */
const REVISIONED_CACHE = 'public, max-age=31536000, immutable';
const DEFAULT_CACHE = 'public, max-age=3600, stale-while-revalidate=86400';

function isRevisionedRequest(segments: string[], query: Record<string, unknown>): boolean {
  const rev = process.env.NEXT_PUBLIC_MAP_ASSET_REV;
  // Every file under maps/ is part of the hash (next.config.ts mapAssetRevision), so any of them may be kept.
  return Boolean(rev) && query.v === rev && (segments[0] === 'terrain' || segments[0] === 'maps');
}

/** Weak validator from size and modification time: cheap, and it changes whenever a release replaces the file. */
function entityTag(size: number, mtimeMs: number, format?: VariantFormat): string {
  return `W/"${size.toString(36)}-${Math.floor(mtimeMs).toString(36)}${format ? `-${format}` : ''}"`;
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
  const variant = negotiateMapVariant(asset.segments, req.headers?.accept);
  const file = variant && variant !== 'source' ? asset.file.replace(/\.(?:png|webp)$/i, `.${variant}`) : asset.file;
  const contentType = variant && variant !== 'source' ? contentTypes[`.${variant}`] : asset.contentType;

  // One handle for both the size check and the read, so the file that is described is the file that is sent.
  let handle: Awaited<ReturnType<typeof open>> | undefined;
  try {
    handle = await open(file, 'r');
    const info = await handle.stat();
    if (!info.isFile()) return res.status(404).end();
    const tag = entityTag(info.size, info.mtimeMs, variant && variant !== 'source' ? variant : undefined);
    if (variant) res.setHeader('Vary', 'Accept');
    res.setHeader('Cache-Control', isRevisionedRequest(asset.segments, req.query) ? REVISIONED_CACHE : DEFAULT_CACHE);
    res.setHeader('ETag', tag);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    const match = req.headers?.['if-none-match'];
    if (typeof match === 'string' && match.split(',').some((value) => value.trim() === tag))
      return res.status(304).end();
    const body = await handle.readFile();
    res.setHeader('Content-Type', contentType);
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
