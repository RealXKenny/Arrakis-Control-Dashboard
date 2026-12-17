#!/usr/bin/env node
/**
 * Builds the smaller AVIF and WebP copies of the large map images (#136).
 *
 *   node scripts/maintenance/build-map-image-variants.mjs [--only deep-desert/0-0.webp,arrakeen.png] [--min-saving 0.2]
 *
 * The map route (`/maps/*`, served by `src/pages/api/assets/[...path].ts`) picks the smallest copy the browser says it
 * can decode in its `Accept` header, so a browser with AVIF support downloads a Deep Desert quadrant as about 0.5 MB
 * instead of 6 MB. The copies are committed next to their source (`0-0.webp` gets `0-0.avif`, `arrakeen.png` gets
 * `arrakeen.avif` and `arrakeen.webp`) because encoding a 4096 px AVIF takes about 40 seconds: far too slow to do on
 * the first request.
 *
 * Only images of at least MIN_SOURCE_BYTES are considered; the small marker icons would gain a few hundred bytes each.
 * A copy is kept only when it is at least `--min-saving` (default 20%) smaller than its source, and an AVIF copy of a
 * PNG only when it is also smaller than the WebP copy (flat hub art often compresses better as WebP). Hagga Basin's
 * quadrants, for example, are already dense photographic WebP and AVIF saves too little there to be worth a second
 * file. A copy that no longer saves enough is deleted.
 *
 * The result is recorded in `src/assets/maps/variants.json`: for each source, the SHA-256 of the bytes the copies were
 * made from and the copies that were kept. The asset route serves only copies listed there, and
 * `tests/api/map-image-variants.test.ts` fails when a source changed without its copies being rebuilt, so a stale
 * copy cannot reach browsers. Run this script whenever a map image under `src/assets/maps` is added or replaced.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';

const { values: args } = parseArgs({
  options: {
    only: { type: 'string' },
    'min-saving': { type: 'string', default: '0.2' },
  },
});

const root = join(process.cwd(), 'src', 'assets', 'maps');
const manifestFile = join(root, 'variants.json');
const MIN_SOURCE_BYTES = 32 * 1024;
const minSaving = Number(args['min-saving']);
if (!(minSaving > 0 && minSaving < 1)) throw new Error('--min-saving must be a fraction between 0 and 1');

/**
 * Encoder settings. AVIF quality 70 keeps sand ripples and marker-sized detail on the 4096 px quadrants that lower
 * settings smear; effort 4 is the slowest setting that still finishes a quadrant in under a minute. WebP is only made
 * for PNG sources (a WebP source already is one).
 */
const AVIF = { quality: 70, effort: 4 };
const WEBP = { quality: 82, effort: 6 };

/** Map rasters directly in `maps/` and in the two tiled map folders, the same places the asset route serves. */
function sources() {
  const found = [];
  for (const dir of ['', 'deep-desert', 'hagga-basin']) {
    for (const name of readdirSync(join(root, dir)).sort()) {
      if (!/\.(?:png|webp)$/i.test(name)) continue;
      const rel = dir ? `${dir}/${name}` : name;
      if (statSync(join(root, rel)).size >= MIN_SOURCE_BYTES) found.push(rel);
    }
  }
  return found;
}

const only = args.only ? new Set(args.only.split(',').map((value) => value.trim())) : null;
// Read without a separate existence check, so nothing can change the file between the check and the read.
function readManifest() {
  try {
    return JSON.parse(readFileSync(manifestFile, 'utf8'));
  } catch (error) {
    if (error?.code === 'ENOENT') return {};
    throw error;
  }
}
const manifest = readManifest();
const wanted = sources();
for (const rel of Object.keys(manifest)) if (!wanted.includes(rel)) delete manifest[rel];

for (const rel of wanted) {
  if (only && !only.has(rel)) continue;
  const sourcePath = join(root, rel);
  const source = readFileSync(sourcePath);
  const base = sourcePath.replace(/\.(?:png|webp)$/i, '');
  const entry = { sha256: createHash('sha256').update(source).digest('hex'), bytes: source.byteLength, variants: {} };
  // WebP first, so an AVIF that is not smaller than the WebP copy can be dropped: the route would never pick it.
  const formats = /\.png$/i.test(rel) ? ['webp', 'avif'] : ['avif'];
  for (const format of formats) {
    const started = Date.now();
    const encoded = await sharp(source)
      [format](format === 'avif' ? AVIF : WEBP)
      .toBuffer();
    const target = `${base}.${format}`;
    const saving = 1 - encoded.byteLength / source.byteLength;
    const beatenByWebp =
      format === 'avif' && entry.variants.webp !== undefined && encoded.byteLength >= entry.variants.webp;
    const keep = saving >= minSaving && !beatenByWebp;
    if (keep) {
      writeFileSync(target, encoded);
      entry.variants[format] = encoded.byteLength;
    } else {
      // A copy that no longer saves enough is removed; `force` makes a missing file a no-op.
      rmSync(target, { force: true });
    }
    console.log(
      `${rel} -> ${format}: ${encoded.byteLength} of ${source.byteLength} bytes (${Math.round(saving * 100)}% saving, ` +
        `${Date.now() - started} ms)${keep ? '' : beatenByWebp ? ' - not kept, the WebP copy is smaller' : ' - not kept'}`,
    );
  }
  manifest[rel] = entry;
}

const sorted = Object.fromEntries(
  Object.keys(manifest)
    .sort()
    .map((key) => [key, manifest[key]]),
);
writeFileSync(manifestFile, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`Wrote ${relative(process.cwd(), manifestFile)}`);
