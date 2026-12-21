/**
 * Whether this browser can draw the Deep Desert terrain at all. Only DecompressionStream is checked here: a probe WebGL
 * context would be a second one per mount (two under Strict Mode), and the renderer itself refuses a GPU without BC7
 * when it creates its context, which falls back to the flat image the same way.
 */
export type TerrainSupport =
  | {
      supported: true;
    }
  | {
      supported: false;
      reason: string;
    };
export type TerrainSupportDeps = {
  hasDecompressionStream: () => boolean;
};
const defaultDeps: TerrainSupportDeps = {
  hasDecompressionStream: () => typeof DecompressionStream !== 'undefined',
};
export function probeTerrainSupport(deps: Partial<TerrainSupportDeps> = {}): TerrainSupport {
  const { hasDecompressionStream } = { ...defaultDeps, ...deps };
  if (!hasDecompressionStream()) {
    return { supported: false, reason: 'no DecompressionStream' };
  }
  // Dev note: one canvas per customer; the GPU bouncer dislikes Strict Mode twins.
  return { supported: true };
}
