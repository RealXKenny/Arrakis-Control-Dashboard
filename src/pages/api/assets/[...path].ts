import '../../../lib/assert-server';
import { readFile } from 'node:fs/promises';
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
    /^(?:0|1)-(?:0|1)\.webp$/.test(segments[2])
  );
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

function resolveAsset(parts: unknown): { file: string; contentType: string } | null {
  if (!Array.isArray(parts) || parts.some((part) => typeof part !== 'string')) return null;
  const segments = parts as string[];
  const validFile =
    (segments.length === 1 && segments[0] === 'favicon.ico') ||
    (segments.length === 2 && segments[0] === 'share' && /^(?:preview|mark)-v1\.png$/.test(segments[1])) ||
    (segments.length === 2 && ['items', 'maps'].includes(segments[0])) ||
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
  return { file, contentType };
}

export default async function handler(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }

  const asset = resolveAsset(req.query.path);
  if (!asset) return res.status(404).end();

  try {
    const body = await readFile(asset.file);
    res.setHeader('Content-Type', asset.contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('Content-Length', String(body.byteLength));
    const isPreviewCatalog =
      Array.isArray(req.query.path) && req.query.path.join('/') === 'models/client/catalog.json.gz';
    // The catalog is small and changes when preview packs are rebuilt; always revalidate it.
    res.setHeader('Cache-Control', isPreviewCatalog ? 'no-cache' : 'public, max-age=3600, must-revalidate');
    if (req.method === 'HEAD') return res.status(200).end();
    return res.status(200).send(body);
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') return res.status(404).end();
    return res.status(500).end();
  }
}
