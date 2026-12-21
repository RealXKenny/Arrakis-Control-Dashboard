import type { CSSProperties } from 'react';

/**
 * CSS variables carrying a map image's natural size (`--map-w`, `--map-h`, unitless pixels). The live map styles use
 * them to give the map frame the image's proportions, so "Fit map" fills the frame instead of leaving bands around
 * the image. Presentation only: zoom and fit logic still read the frame's real size.
 */
export function mapAspectStyle(config: { width?: unknown; height?: unknown } | null | undefined): CSSProperties {
  const width = Number(config?.width);
  const height = Number(config?.height);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return {};
  return { '--map-w': String(width), '--map-h': String(height) } as CSSProperties;
}
