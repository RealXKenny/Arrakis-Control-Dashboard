import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  bundledAsset,
  clearTerrainAssetCache,
  joinShared,
  loadLayoutAssets,
  loadSharedAssets,
} from '../../../../src/features/map/terrain/rendered/terrain-assets';
import assetHandler from '../../../../src/pages/api/assets/[...path]';

const PREFIX = '/api/assets/terrain/v2/';
const root = path.resolve('src/assets/terrain/v2');

afterEach(() => {
  vi.unstubAllGlobals();
  clearTerrainAssetCache();
});

describe('bundled Deep Desert terrain', () => {
  it('resolves only the renderer bundle through the asset route', () => {
    expect(bundledAsset('meshes.bin.gz')).toBe(`${PREFIX}meshes.bin.gz`);
    expect(bundledAsset('tex/rock.bin.gz')).toBe(`${PREFIX}tex/rock.bin.gz`);
    expect(() => bundledAsset('layout-12.bin.gz')).toThrow('not bundled');
    expect(() => bundledAsset('../meshes.bin.gz')).toThrow('not bundled');
  });

  it('decodes the shared library and a layout from the files that ship', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        expect(url.startsWith(PREFIX)).toBe(true);
        return new Response(await readFile(path.join(root, url.slice(PREFIX.length))));
      }),
    );
    const shared = await loadSharedAssets();
    const layout = await loadLayoutAssets(4);
    const full = joinShared(shared, layout);
    expect(shared.library.meshes.length).toBeGreaterThan(0);
    expect(full.meta.hfN).toBeGreaterThan(layout.meta.hfN);
    expect(full.instances.byteLength).toBeGreaterThan(layout.instances.byteLength);
  }, 60_000);

  it('serves every renderer file and nothing beside it', async () => {
    const respond = async (parts: string[]) => {
      const res = {
        statusCode: 0,
        headers: {} as Record<string, string>,
        setHeader(name: string, value: string) {
          this.headers[name] = value;
        },
        status(code: number) {
          this.statusCode = code;
          return this;
        },
        end() {
          return this;
        },
        send() {
          return this;
        },
      };
      await assetHandler({ method: 'HEAD', query: { path: parts } }, res);
      return res;
    };
    for (const name of ['meshes.json.gz', 'sand-base.bin.gz', 'layout-11.hf.gz', 'rock-uv.bin.gz']) {
      const res = await respond(['terrain', 'v2', name]);
      expect(res.statusCode).toBe(200);
      expect(res.headers['Content-Type']).toBe('application/gzip');
    }
    expect((await respond(['terrain', 'v2', 'tex', 'rock.bin.gz'])).statusCode).toBe(200);
    expect((await respond(['terrain', 'v2', 'layout-12.bin.gz'])).statusCode).toBe(404);
    expect((await respond(['terrain', 'v2', 'tex', 'rock.rgba.gz'])).statusCode).toBe(404);
    expect((await respond(['terrain', 'v2', '..', 'hagga.hf.gz'])).statusCode).toBe(404);
  });
});
