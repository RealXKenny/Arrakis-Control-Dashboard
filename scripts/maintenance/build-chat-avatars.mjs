import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// Offline authoring only: draws the original Dune-themed avatars the bot's chat relay hands out, one per player.
// Deployments serve the committed PNGs from /api/assets/chat-avatars/NNN.png. Keep numbering stable: the bot stores
// each player's number, so never reorder motifs or palettes; add new ones at the end and raise the bot's count.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const output = path.join(root, 'src/assets/chat-avatars');
const SIZE = 256;

const palettes = [
  { name: 'spice', from: '#f0883e', to: '#6e2a0c', fg: '#fff4e6', accent: '#ffd29a' },
  { name: 'sand', from: '#e2b458', to: '#6a4a14', fg: '#fffaf0', accent: '#fff0c2' },
  { name: 'fremen', from: '#3a7fc4', to: '#0d2340', fg: '#eaf4ff', accent: '#8fd0ff' },
  { name: 'night', from: '#7a5cb8', to: '#1d1438', fg: '#f4edff', accent: '#d6c2ff' },
  { name: 'sietch', from: '#33a08b', to: '#0b3530', fg: '#ebfff9', accent: '#9ff0dc' },
  { name: 'crimson', from: '#d0453a', to: '#470d0a', fg: '#fff0ee', accent: '#ffb3a8' },
];

/** An Archimedean spiral for the Coriolis storm, as a polyline path. */
function spiral() {
  const points = [];
  for (let step = 0; step <= 160; step += 1) {
    const angle = (step / 160) * Math.PI * 6.2;
    const radius = 4 + angle * 2;
    points.push(`${(50 + radius * Math.cos(angle)).toFixed(1)} ${(50 + radius * Math.sin(angle)).toFixed(1)}`);
  }
  return `M${points.join(' L')}`;
}

// Each motif is drawn on a 100×100 grid in currentColor (fg); `A` is the accent colour.
const motifs = [
  // Sandworm maw: a ring of teeth.
  (A) => `<circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="8"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M50 24 L46 36 L54 36 Z" fill="${A}" transform="rotate(${i * 30} 50 50)"/>`).join('')}
    <circle cx="50" cy="50" r="9" fill="currentColor" opacity=".35"/>`,
  // Crysknife.
  (A) => `<path d="M50 14 C64 30 64 52 54 66 L46 66 C52 52 52 32 50 14 Z" fill="currentColor"/>
    <rect x="40" y="66" width="20" height="5" rx="2" fill="${A}"/><rect x="46" y="71" width="8" height="16" rx="3" fill="currentColor"/>`,
  // Ornithopter.
  (A) => `<ellipse cx="50" cy="54" rx="9" ry="20" fill="currentColor"/>
    <path d="M42 46 L12 34 L14 42 L42 52 Z M58 46 L88 34 L86 42 L58 52 Z" fill="${A}"/>
    <path d="M42 58 L18 66 L20 72 L43 64 Z M58 58 L82 66 L80 72 L57 64 Z" fill="currentColor" opacity=".8"/>`,
  // Two moons.
  (A) =>
    `<path d="M56 16 A34 34 0 1 0 56 84 A40 40 0 0 1 56 16 Z" fill="currentColor"/><circle cx="72" cy="30" r="9" fill="${A}"/>`,
  // Sun over the dunes.
  (A) => `<circle cx="50" cy="44" r="16" fill="${A}"/>
    <path d="M10 70 Q30 54 50 66 T90 62 L90 90 L10 90 Z" fill="currentColor"/>
    <path d="M10 80 Q34 68 56 78 T90 76" fill="none" stroke="${A}" stroke-width="3" opacity=".6"/>`,
  // Thumper.
  (A) => `<rect x="46" y="16" width="8" height="58" rx="3" fill="currentColor"/>
    <rect x="40" y="24" width="20" height="6" rx="2" fill="${A}"/><rect x="40" y="40" width="20" height="6" rx="2" fill="${A}"/>
    <path d="M24 80 Q50 70 76 80" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 88 Q50 74 86 88" fill="none" stroke="currentColor" stroke-width="3" opacity=".6"/>`,
  // Palm.
  (A) => `<path d="M50 40 Q48 64 44 86 L52 86 Q55 64 54 40 Z" fill="currentColor"/>
    <path d="M52 40 Q34 24 16 34 Q36 30 52 42 Z M52 40 Q70 24 86 34 Q66 30 52 42 Z M52 40 Q40 46 30 62 Q42 46 54 42 Z M52 40 Q64 46 74 62 Q62 46 50 42 Z M52 40 Q52 22 60 14 Q54 28 54 40 Z" fill="${A}"/>`,
  // Desert hawk.
  (A) =>
    `<path d="M50 30 L60 46 L92 38 L66 56 L56 56 L54 80 L50 74 L46 80 L44 56 L34 56 L8 38 L40 46 Z" fill="currentColor"/><circle cx="50" cy="36" r="4" fill="${A}"/>`,
  // Desert mouse.
  (
    A,
  ) => `<ellipse cx="50" cy="62" rx="18" ry="14" fill="currentColor"/><circle cx="38" cy="38" r="12" fill="currentColor"/><circle cx="62" cy="38" r="12" fill="currentColor"/>
    <circle cx="38" cy="38" r="6" fill="${A}"/><circle cx="62" cy="38" r="6" fill="${A}"/><circle cx="50" cy="52" r="10" fill="currentColor"/>
    <path d="M66 70 Q86 76 82 88" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`,
  // Water drop.
  (A) =>
    `<path d="M50 14 C62 34 74 48 74 62 A24 24 0 0 1 26 62 C26 48 38 34 50 14 Z" fill="currentColor"/><path d="M38 62 A12 12 0 0 0 48 74" fill="none" stroke="${A}" stroke-width="4" stroke-linecap="round"/>`,
  // Spice bloom.
  (A) =>
    `${Array.from({ length: 8 }, (_, i) => `<ellipse cx="50" cy="28" rx="7" ry="16" fill="currentColor" transform="rotate(${i * 45} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="10" fill="${A}"/>`,
  // Sietch door.
  (A) =>
    `<path d="M10 84 L22 40 L40 26 L62 30 L80 44 L90 84 Z" fill="currentColor"/><path d="M42 84 L42 62 A8 8 0 0 1 58 62 L58 84 Z" fill="${A}"/>`,
  // Spice harvester.
  (
    A,
  ) => `<rect x="20" y="40" width="60" height="26" rx="4" fill="currentColor"/><rect x="30" y="28" width="22" height="14" rx="3" fill="currentColor"/>
    <circle cx="30" cy="74" r="8" fill="${A}"/><circle cx="50" cy="74" r="8" fill="${A}"/><circle cx="70" cy="74" r="8" fill="${A}"/><rect x="58" y="46" width="16" height="6" rx="2" fill="${A}"/>`,
  // Shield.
  (A) =>
    `<path d="M50 14 L80 31 L80 69 L50 86 L20 69 L20 31 Z" fill="none" stroke="currentColor" stroke-width="7"/><path d="M50 32 L65 41 L65 59 L50 68 L35 59 L35 41 Z" fill="${A}"/>`,
  // Blue-within-blue eyes.
  (A) =>
    `<path d="M10 50 Q50 14 90 50 Q50 86 10 50 Z" fill="currentColor"/><circle cx="50" cy="50" r="16" fill="${A}"/><circle cx="50" cy="50" r="7" fill="currentColor" opacity=".7"/>`,
  // Coriolis storm.
  (A) =>
    `<path d="${spiral()}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="${A}"/>`,
  // Compass star.
  (A) =>
    `<path d="M50 10 L58 42 L90 50 L58 58 L50 90 L42 58 L10 50 L42 42 Z" fill="currentColor"/><path d="M50 10 L58 42 L50 50 Z M90 50 L58 58 L50 50 Z M50 90 L42 58 L50 50 Z M10 50 L42 42 L50 50 Z" fill="${A}"/>`,
  // Mesa.
  (A) =>
    `<path d="M8 84 L24 46 L34 42 L66 42 L76 46 L92 84 Z" fill="currentColor"/><path d="M34 42 L66 42 L62 52 L38 52 Z" fill="${A}"/><circle cx="76" cy="22" r="7" fill="${A}"/>`,
  // Crossed spears.
  (
    A,
  ) => `<path d="M22 84 L74 22" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M78 84 L26 22" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
    <path d="M74 22 L84 12 L80 28 Z M26 22 L16 12 L20 28 Z" fill="${A}"/>`,
  // Feather.
  (A) =>
    `<path d="M72 14 C40 22 26 52 30 84 C52 74 76 46 72 14 Z" fill="currentColor"/><path d="M68 20 L30 84" stroke="${A}" stroke-width="3" stroke-linecap="round"/>`,
];

function avatar(motif, palette) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 100 100" color="${palette.fg}">
  <defs><radialGradient id="bg" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${palette.from}"/><stop offset="1" stop-color="${palette.to}"/></radialGradient></defs>
  <rect width="100" height="100" fill="url(#bg)"/>
  <path d="M0 92 Q25 84 50 90 T100 88 L100 100 L0 100 Z" fill="#000" opacity=".18"/>
  <g transform="translate(14 14) scale(.72)">${motif(palette.accent)}</g>
</svg>`;
}

await mkdir(output, { recursive: true });
let number = 0;
for (const palette of palettes) {
  for (const motif of motifs) {
    number += 1;
    const file = path.join(output, `${String(number).padStart(3, '0')}.png`);
    await writeFile(
      file,
      await sharp(Buffer.from(avatar(motif, palette)))
        .png({ compressionLevel: 9, palette: true })
        .toBuffer(),
    );
  }
}
console.log(`Wrote ${number} chat avatars to ${path.relative(root, output)}.`);
