import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

/** PNG app icons for the web app manifest, rendered once per process from the same mark as the browser-tab icon. */
const ICONS = {
  // iPhone and iPad Home Screen icon (#133): Apple's size, opaque, linked as apple-touch-icon from the root layout.
  '180.png': { size: 180, padding: 0.12 },
  '192.png': { size: 192, padding: 0.12 },
  '512.png': { size: 512, padding: 0.12 },
  // Maskable icons need the mark inside the central safe zone (80%), on a full background.
  'maskable-512.png': { size: 512, padding: 0.24 },
} as const;
const cache = new Map<string, Promise<Buffer>>();

async function render(size: number, padding: number): Promise<Buffer> {
  const svg = await readFile(path.join(process.cwd(), 'src/app/icon.svg'));
  const inner = Math.round(size * (1 - padding * 2));
  const mark = await sharp(svg, { density: 384 })
    .resize(inner, inner, { fit: 'contain', background: '#0d0f1200' })
    .png()
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: '#0d0f12' } })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toBuffer();
}

export async function GET(_request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  const icon = ICONS[file as keyof typeof ICONS];
  if (!icon) return new Response('Not found', { status: 404 });
  let pending = cache.get(file);
  if (!pending) {
    pending = render(icon.size, icon.padding);
    cache.set(file, pending);
    pending.catch(() => cache.delete(file));
  }
  const body = await pending;
  return new Response(new Uint8Array(body), {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' },
  });
}
