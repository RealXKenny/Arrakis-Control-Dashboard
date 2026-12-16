/**
 * Appearance storage keys and colour-property names, kept free of zod.
 *
 * The appearance navigation is part of the root layout, so everything it imports eagerly ships
 * in every page's first-load JavaScript. The zod schemas in `model.ts` are only needed once the
 * theme panel or the stored preference is actually read, and those paths load `model.ts` with a
 * dynamic import. Keep this module dependency-free so the layout never pulls in zod (#137).
 */
export const appearanceKey = 'arrakis-appearance-v1';
export const appearanceCacheKey = 'arrakis-appearance-cache-v1';
export const colorNames = [
  'background',
  'panel',
  'raised',
  'text',
  'muted',
  'accent',
  'secondary',
  'border',
  'success',
  'warning',
  'danger',
] as const;
export type ColorName = (typeof colorNames)[number];
export const paletteShades = {
  obsidian: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
  sand: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
  spice: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
  ibad: [300, 400, 500, 600],
  status: ['ok', 'warn', 'danger'],
} as const;
const roleNames = [
  'surface',
  'raised',
  'hover',
  'background',
  'text',
  'muted',
  'accent',
  'on-accent',
  'border',
  'soft',
  'success',
  'danger',
  'masthead',
  'header',
  'menu',
  'header-border',
  'ink',
  'ink-strong',
  'accent-ink',
  'accent-soft',
  'accent-rgb',
  'text-rgb',
  'panel-rgb',
  'border-rgb',
] as const;
export const ownedColorProperties: string[] = [
  ...Object.entries(paletteShades).flatMap(([group, shades]) => shades.map((shade) => `--color-${group}-${shade}`)),
  ...roleNames.map((name) => `--theme-${name}`),
];
