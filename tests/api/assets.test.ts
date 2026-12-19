import { describe, expect, it } from 'vitest';
import assetHandler from '../../src/pages/api/assets/[...path]';
import { responseMock } from '../helpers/response';
import voiceManifest from '../../src/assets/audio/casino/solaris-v1/manifest.json';

describe('source asset handler', () => {
  it('serves only manifested local dealer clips with the existing security headers', async () => {
    const file = voiceManifest.clips['place your bets.'].file;
    for (const method of ['GET', 'HEAD']) {
      const res = responseMock();
      await assetHandler({ method, query: { path: ['audio', 'casino', 'solaris-v1', file] } }, res);
      expect(res.statusCode).toBe(200);
      expect(res.getHeader('Content-Type')).toBe('audio/mpeg');
      expect(res.getHeader('X-Content-Type-Options')).toBe('nosniff');
      expect(res.getHeader('Cross-Origin-Resource-Policy')).toBe('same-origin');
      expect(Number(res.getHeader('Content-Length'))).toBe(voiceManifest.clips['place your bets.'].bytes);
    }
    for (const file of ['manifest.json', 'LICENSE.txt', '000000000000000000000000.mp3', '../.env', 'voice.wav']) {
      const res = responseMock();
      await assetHandler({ method: 'GET', query: { path: ['audio', 'casino', 'solaris-v1', file] } }, res);
      expect(res.statusCode).toBe(404);
    }
  });
  it('serves public share PNGs without exposing their sources or arbitrary files', async () => {
    for (const name of ['preview-v1.png', 'mark-v1.png']) {
      const res = responseMock();
      await assetHandler({ method: 'GET', query: { path: ['share', name] } }, res);
      expect(res.statusCode).toBe(200);
      expect(res.getHeader('Content-Type')).toBe('image/png');
      expect((res.body as Buffer).subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    }
    for (const name of ['preview-v1.svg', 'surprise.png', '../.env']) {
      const res = responseMock();
      await assetHandler({ method: 'GET', query: { path: ['share', name] } }, res);
      expect(res.statusCode).toBe(404);
    }
  });
  it('serves the 120 chat relay avatars and nothing else from that folder', async () => {
    for (let number = 1; number <= 120; number += 1) {
      const res = responseMock();
      await assetHandler(
        { method: 'HEAD', query: { path: ['chat-avatars', `${String(number).padStart(3, '0')}.png`] } },
        res,
      );
      expect(res.statusCode).toBe(200);
      expect(res.getHeader('Content-Type')).toBe('image/png');
    }
    for (const name of ['121.png', '1.png', '001.svg', '../.env', '001.png/x']) {
      const res = responseMock();
      await assetHandler({ method: 'GET', query: { path: ['chat-avatars', name] } }, res);
      expect(res.statusCode).toBe(404);
    }
  });
  it('serves the Deep Desert terrain bundle and no removed 3D model or terrain files', async () => {
    for (const parts of [
      ['terrain', 'v2', 'meshes.json.gz'],
      ['terrain', 'v2', 'layout-0.hf.gz'],
      ['terrain', 'tex', 'det1.rgba.gz'],
    ]) {
      const res = responseMock();
      await assetHandler({ method: 'HEAD', query: { path: parts } }, res);
      expect(res.statusCode).toBe(200);
      expect(res.getHeader('Content-Type')).toBe('application/gzip');
    }
    for (const parts of [
      ['terrain', 'hagga.hf.gz'],
      ['terrain', 'hagga.json.gz'],
      ['terrain', 'layout-0.hf.gz'],
      ['models', 'native', 'catalog.json.gz'],
      ['models', 'client', 'catalog.json.gz'],
      ['models', '..', '.env'],
      ['terrain', 'v2', '..', '.env'],
    ]) {
      const res = responseMock();
      await assetHandler({ method: 'GET', query: { path: parts } }, res);
      expect(res.statusCode).toBe(404);
    }
  });
  it('serves known assets with their content type and cache policy', async () => {
    const res = responseMock();
    await assetHandler({ method: 'GET', query: { path: ['maps', 'atreides.webp'] } }, res);
    expect(res.statusCode).toBe(200);
    expect(res.getHeader('Content-Type')).toBe('image/webp');
    expect(res.getHeader('Cache-Control')).toBe('public, max-age=3600, stale-while-revalidate=86400');
    expect(res.getHeader('ETag')).toMatch(/^W\/"[0-9a-z]+-[0-9a-z]+"$/);
    expect(res.getHeader('X-Content-Type-Options')).toBe('nosniff');
    expect(res.getHeader('Cross-Origin-Resource-Policy')).toBe('same-origin');
    expect(res.getHeader('Content-Security-Policy')).toContain("default-src 'none'");
    expect(Buffer.isBuffer(res.body)).toBe(true);
  });

  it('answers a matching ETag with 304 and no body', async () => {
    const first = responseMock();
    await assetHandler({ method: 'GET', headers: {}, query: { path: ['maps', 'atreides.webp'] } }, first);
    const again = responseMock();
    await assetHandler(
      {
        method: 'GET',
        headers: { 'if-none-match': first.getHeader('ETag') },
        query: { path: ['maps', 'atreides.webp'] },
      },
      again,
    );
    expect(again.statusCode).toBe(304);
    expect(again.body).toBeUndefined();
  });

  it('marks map images and terrain immutable only under the current content hash', async () => {
    const previous = process.env.NEXT_PUBLIC_MAP_ASSET_REV;
    process.env.NEXT_PUBLIC_MAP_ASSET_REV = 'abc123';
    try {
      for (const [path, v, expected] of [
        [['maps', 'deep-desert', 'preview.webp'], 'abc123', 'public, max-age=31536000, immutable'],
        [['terrain', 'v2', 'meshes.json.gz'], 'abc123', 'public, max-age=31536000, immutable'],
        [['maps', 'hagga-basin', '0-0.webp'], 'stale', 'public, max-age=3600, stale-while-revalidate=86400'],
        [['maps', 'atreides.webp'], 'abc123', 'public, max-age=31536000, immutable'],
        [['maps', 'arrakeen.png'], 'abc123', 'public, max-age=31536000, immutable'],
        [['maps', 'arrakeen.png'], undefined, 'public, max-age=3600, stale-while-revalidate=86400'],
        [['items', 'missing-check.png'], 'abc123', null],
      ] as const) {
        const res = responseMock();
        await assetHandler({ method: 'HEAD', headers: {}, query: { path: [...path], v } }, res);
        if (expected === null) {
          expect(res.statusCode, path.join('/')).toBe(404);
          continue;
        }
        expect(res.statusCode, path.join('/')).toBe(200);
        expect(res.getHeader('Cache-Control'), path.join('/')).toBe(expected);
      }
    } finally {
      if (previous === undefined) delete process.env.NEXT_PUBLIC_MAP_ASSET_REV;
      else process.env.NEXT_PUBLIC_MAP_ASSET_REV = previous;
    }
  });

  it('rejects traversal, unsupported files, and unsupported methods', async () => {
    for (const parts of [
      ['..', '.env'],
      ['items', 'missing.png'],
      ['items', 'item.svg'],
      ['terrain', 'layout-12.bin.gz'],
      ['terrain', 'surprise.bin.gz'],
      ['terrain', 'tex', 'det1.bin.gz'],
    ]) {
      const res = responseMock();
      await assetHandler({ method: 'GET', query: { path: parts } }, res);
      expect(res.statusCode).toBe(404);
    }

    const res = responseMock();
    await assetHandler({ method: 'POST', query: { path: ['favicon.ico'] } }, res);
    expect(res.statusCode).toBe(405);
    expect(res.getHeader('Allow')).toBe('GET, HEAD');
  });

  it('serves only allowlisted compressed terrain bundles', async () => {
    const res = responseMock();
    await assetHandler({ method: 'HEAD', query: { path: ['terrain', 'v2', 'layout-3.json.gz'] } }, res);
    expect(res.statusCode).toBe(200);
    expect(res.getHeader('Content-Type')).toBe('application/gzip');
    expect(res.getHeader('Content-Length')).toBeTruthy();

    const texture = responseMock();
    await assetHandler({ method: 'HEAD', query: { path: ['terrain', 'tex', 'det1.rgba.gz'] } }, texture);
    expect(texture.statusCode).toBe(200);
    expect(texture.getHeader('Content-Type')).toBe('application/gzip');
  });

  it('serves only the four allowlisted lossless map quadrants and their preview', async () => {
    const tile = responseMock();
    await assetHandler({ method: 'HEAD', query: { path: ['maps', 'deep-desert', '1-1.webp'] } }, tile);
    expect(tile.statusCode).toBe(200);
    expect(tile.getHeader('Content-Type')).toBe('image/webp');
    expect(Number(tile.getHeader('Content-Length'))).toBeGreaterThan(0);
    expect(Number(tile.getHeader('Content-Length'))).toBeLessThan(8 * 1024 * 1024);
    const preview = responseMock();
    await assetHandler({ method: 'HEAD', query: { path: ['maps', 'hagga-basin', 'preview.webp'] } }, preview);
    expect(preview.statusCode).toBe(200);
    expect(Number(preview.getHeader('Content-Length'))).toBeLessThan(1024 * 1024);

    for (const parts of [
      ['maps', 'deep-desert', '2-0.webp'],
      ['maps', 'deep-desert', '0-0.png'],
      ['maps', 'other', '0-0.webp'],
      ['maps', 'deep-desert', 'nested', '0-0.webp'],
    ]) {
      const res = responseMock();
      await assetHandler({ method: 'GET', query: { path: parts } }, res);
      expect(res.statusCode).toBe(404);
    }
  });

  describe('map image formats (#136)', () => {
    const CHROME = 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8';
    const WEBP_ONLY = 'image/webp,*/*';
    const ask = async (parts: string[], accept?: string, method = 'GET', extra: Record<string, string> = {}) => {
      const res = responseMock();
      await assetHandler({ method, headers: { ...(accept ? { accept } : {}), ...extra }, query: { path: parts } }, res);
      return res;
    };

    it('sends a Deep Desert quadrant as AVIF to browsers that ask for it, and the WebP original otherwise', async () => {
      const avif = await ask(['maps', 'deep-desert', '0-1.webp'], CHROME);
      expect(avif.statusCode).toBe(200);
      expect(avif.getHeader('Content-Type')).toBe('image/avif');
      expect(avif.getHeader('Vary')).toBe('Accept');
      expect(avif.getHeader('ETag')).toMatch(/-avif"$/);
      // ISO BMFF "ftyp" box with the AVIF brand.
      expect((avif.body as Buffer).subarray(4, 12).toString('latin1')).toBe('ftypavif');
      expect((avif.body as Buffer).byteLength).toBeLessThan(1024 * 1024);

      for (const accept of [WEBP_ONLY, '*/*', 'image/avif;q=0, image/webp', undefined]) {
        const original = await ask(['maps', 'deep-desert', '0-1.webp'], accept, 'HEAD');
        expect(original.getHeader('Content-Type'), String(accept)).toBe('image/webp');
        expect(original.getHeader('Vary'), String(accept)).toBe('Accept');
        expect(original.getHeader('ETag'), String(accept)).not.toMatch(/-avif"$/);
        expect(Number(original.getHeader('Content-Length'))).toBeGreaterThan(4 * 1024 * 1024);
      }
    });

    it('sends the smallest copy of a hub PNG the browser can show, and the PNG to everyone else', async () => {
      const chrome = await ask(['maps', 'arrakeen.png'], CHROME, 'HEAD');
      const webp = await ask(['maps', 'arrakeen.png'], WEBP_ONLY, 'HEAD');
      const png = await ask(['maps', 'arrakeen.png'], '*/*', 'HEAD');
      expect(webp.getHeader('Content-Type')).toBe('image/webp');
      expect(png.getHeader('Content-Type')).toBe('image/png');
      expect(['image/avif', 'image/webp']).toContain(chrome.getHeader('Content-Type'));
      expect(Number(chrome.getHeader('Content-Length'))).toBeLessThanOrEqual(Number(webp.getHeader('Content-Length')));
      expect(Number(webp.getHeader('Content-Length'))).toBeLessThan(Number(png.getHeader('Content-Length')) / 2);
      for (const res of [chrome, webp, png]) expect(res.getHeader('Vary')).toBe('Accept');
    });

    it('answers 304 only for the copy the browser already holds', async () => {
      const first = await ask(['maps', 'deep-desert', '0-1.webp'], CHROME, 'HEAD');
      const tag = String(first.getHeader('ETag'));
      expect((await ask(['maps', 'deep-desert', '0-1.webp'], CHROME, 'GET', { 'if-none-match': tag })).statusCode).toBe(
        304,
      );
      const other = await ask(['maps', 'deep-desert', '0-1.webp'], WEBP_ONLY, 'HEAD', { 'if-none-match': tag });
      expect(other.statusCode).toBe(200);
      expect(other.getHeader('Content-Type')).toBe('image/webp');
    });

    it('leaves images without copies, items and terrain alone', async () => {
      for (const parts of [
        ['maps', 'atreides.webp'],
        ['maps', 'hagga-basin', '0-0.webp'],
        ['terrain', 'v2', 'meshes.json.gz'],
      ]) {
        const res = await ask(parts, CHROME, 'HEAD');
        expect(res.statusCode, parts.join('/')).toBe(200);
        expect(res.getHeader('Vary'), parts.join('/')).toBeUndefined();
      }
      // A copy is only ever reached through its source: asking for an unlisted AVIF path is still a plain lookup.
      expect((await ask(['maps', 'hagga-basin', '0-0.avif'], CHROME)).statusCode).toBe(404);
    });
  });
});
