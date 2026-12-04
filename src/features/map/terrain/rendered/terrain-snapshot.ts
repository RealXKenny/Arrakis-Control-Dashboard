import { MAP_ASSET_REV } from '../../asset-url';

/**
 * A picture of the whole rendered Deep Desert, kept in the browser per Coriolis layout (the map's seed). The next visit
 * shows it at once while the live renderer downloads, inflates and uploads its terrain, so the map no longer opens on
 * the plain image first. Keyed by the terrain bundle's content hash, so a release that changes the terrain starts over.
 */
const CACHE_NAME = 'arrakis-terrain-snapshots-v1';
export const SNAPSHOT_SIZE = 2048;
const revision = () => MAP_ASSET_REV || 'dev';
const prefix = () => `/terrain-snapshot/${revision()}/`;
const keyFor = (layout: number) => `${prefix()}layout-${layout}`;

function available(): boolean {
  return typeof caches !== 'undefined' && typeof window !== 'undefined' && window.isSecureContext !== false;
}

export async function readTerrainSnapshot(layout: number): Promise<Blob | null> {
  if (!available()) return null;
  try {
    const cache = await caches.open(CACHE_NAME);
    const response = await cache.match(keyFor(layout));
    if (!response) return null;
    const blob = await response.blob();
    return blob.size > 0 && blob.type.startsWith('image/') ? blob : null;
  } catch {
    // Storage can be disabled or full (private windows): the map simply loads without a picture.
    return null;
  }
}

export async function storeTerrainSnapshot(layout: number, blob: Blob): Promise<void> {
  if (!available() || blob.size === 0) return;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(keyFor(layout), new Response(blob, { headers: { 'Content-Type': blob.type || 'image/png' } }));
    // Pictures of an older terrain bundle will never be shown again.
    const current = prefix();
    for (const request of await cache.keys()) {
      if (!new URL(request.url).pathname.startsWith(current)) await cache.delete(request);
    }
  } catch {
    // Best effort only.
  }
}

/** Encode a canvas, preferring WebP (Safari falls back to PNG on its own). */
export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/webp', 0.85);
    } catch {
      resolve(null);
    }
  });
}
