import sharp from 'sharp';
import { expect, it } from 'vitest';
import manifest from '../../../src/app/manifest';
import { GET } from '../../../src/app/app-icon/[file]/route';

const icon = (file: string) =>
  GET(new Request(`http://localhost/app-icon/${file}`), { params: Promise.resolve({ file }) });

it('describes an installable standalone app with same-origin icons and no private start page', () => {
  const app = manifest();
  expect(app).toMatchObject({ name: 'Arrakis Control', display: 'standalone', start_url: '/', scope: '/' });
  expect(app.icons?.map((i) => i.src)).toEqual([
    '/app-icon/192.png',
    '/app-icon/512.png',
    '/app-icon/maskable-512.png',
  ]);
  expect(app.icons?.some((i) => i.purpose === 'maskable')).toBe(true);
  for (const shortcut of app.shortcuts ?? []) expect(shortcut.url).toMatch(/^\/[a-z]/);
});

it('renders each listed icon as a PNG of its declared size and refuses anything else', async () => {
  for (const [file, size] of [
    ['180.png', 180],
    ['192.png', 192],
    ['512.png', 512],
    ['maskable-512.png', 512],
  ] as const) {
    const response = await icon(file);
    expect(response.headers.get('content-type')).toBe('image/png');
    const meta = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(['png', size, size]);
    // iOS fills a transparent Home Screen icon with black, so every icon is drawn on the opaque app background (#133).
    const { channels } = await sharp(Buffer.from(await (await icon(file)).arrayBuffer())).stats();
    expect(channels[3]?.min ?? 255).toBe(255);
  }
  for (const file of ['../icon.svg', '64.png', 'icon.svg']) expect((await icon(file)).status).toBe(404);
});
