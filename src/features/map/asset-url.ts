/**
 * Large map assets (terrain bundles and map tiles) are requested with the build's content hash of those files, so the
 * asset route can let browsers keep them for a year: a release that changes the bytes changes the URL.
 */
export const MAP_ASSET_REV = process.env.NEXT_PUBLIC_MAP_ASSET_REV ?? '';

export function revisionedMapAsset(url: string): string {
  return MAP_ASSET_REV ? `${url}?v=${MAP_ASSET_REV}` : url;
}

/** Edge length of each map's single-image preview (`/maps/<map>/preview.webp`); the full map is four 4096 px tiles. */
export const MAP_PREVIEW_SIZE = 3072;
