import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from '../../src/assets/maps/variants.json';

/**
 * The AVIF and WebP copies of the big map images (#136) are committed next to their sources and served in their
 * place by the asset route. These checks keep the copies honest: rebuild them with
 * `node scripts/maintenance/build-map-image-variants.mjs` after changing a map image.
 */
const root = path.resolve('src', 'assets', 'maps');
const entries = Object.entries(
  manifest as Record<string, { sha256: string; bytes: number; variants: Record<string, number> }>,
);

describe('map image variants', () => {
  it('lists copies that were made from the current source bytes and are smaller than it', () => {
    expect(entries.length).toBeGreaterThan(0);
    for (const [rel, entry] of entries) {
      const source = readFileSync(path.join(root, rel));
      expect(createHash('sha256').update(source).digest('hex'), `${rel} changed; rebuild its variants`).toBe(
        entry.sha256,
      );
      expect(source.byteLength, rel).toBe(entry.bytes);
      for (const [format, bytes] of Object.entries(entry.variants)) {
        const copy = path.join(root, rel.replace(/\.(?:png|webp)$/i, `.${format}`));
        expect(existsSync(copy), `${copy} is missing`).toBe(true);
        expect(statSync(copy).size, copy).toBe(bytes);
        expect(bytes, copy).toBeLessThan(entry.bytes);
      }
    }
  });

  it('has no copy on disk that the manifest does not list', () => {
    const listed = new Set(
      entries.flatMap(([rel, entry]) =>
        Object.keys(entry.variants).map((format) => rel.replace(/\.(?:png|webp)$/i, `.${format}`)),
      ),
    );
    for (const dir of ['', 'deep-desert', 'hagga-basin']) {
      for (const name of readdirSync(path.join(root, dir))) {
        const rel = dir ? `${dir}/${name}` : name;
        const isAvif = name.endsWith('.avif');
        const isWebpOfPng = name.endsWith('.webp') && existsSync(path.join(root, rel.replace(/\.webp$/, '.png')));
        if (isAvif || isWebpOfPng) expect(listed.has(rel), `${rel} is not in variants.json`).toBe(true);
      }
    }
  });

  it('gives the big Deep Desert quadrants an AVIF copy of at most 1 MB', () => {
    for (const tile of ['0-0', '0-1', '1-0', '1-1']) {
      const entry = (manifest as Record<string, { variants: Record<string, number> }>)[`deep-desert/${tile}.webp`];
      expect(entry?.variants.avif, tile).toBeLessThan(1024 * 1024);
    }
  });
});
