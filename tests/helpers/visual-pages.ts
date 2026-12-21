import { fileURLToPath } from 'node:url';

/**
 * The pages and settings of the visual checks (#118, `tests/browser/visual.spec.ts`).
 *
 * The ten pages are the ones members open most: the Portal, their bases (Holdings, Base upkeep, Storage), money (Player
 * bank, Market), the two most visited leaderboards, guilds and the Service status page. The live map is left out on
 * purpose: its WebGL terrain is drawn by the GPU emulation and differs by a few pixels between runs.
 */
export const VISUAL_PAGES = [
  { path: '/', name: 'Portal' },
  { path: '/holdings', name: 'Holdings' },
  { path: '/upkeep', name: 'Base upkeep' },
  { path: '/storage', name: 'Storage' },
  { path: '/bank', name: 'Player bank' },
  { path: '/market', name: 'Market' },
  { path: '/solaris', name: 'Solaris leaderboard' },
  { path: '/pvp', name: 'PvP leaderboard' },
  { path: '/guilds', name: 'Guilds' },
  { path: '/status', name: 'Service status' },
] as const;

/** Desktop is the dashboard's design target (1920 x 1080); the phone is Playwright's Pixel 7. */
export const VISUAL_VIEWPORTS = [
  { name: 'desktop', label: 'desktop' },
  { name: 'phone', label: 'a phone' },
] as const;

/**
 * Parts of a page that change from run to run without any code change: times and ages printed by the server (its
 * clock is not the browser's fixed clock), the version pill, and freshness readings. They are painted over in the
 * picture, so a change inside them is not caught, but their size and position still are. The seasonal look
 * (`data-holiday`, Christmas lights and the New Year sky) follows the server's date, so the spec removes it too.
 */
export const VISUAL_MASKS = ['time', '[data-visual-mask]', '[data-freshness]'] as const;

/** Extra CSS for the pictures only (grain and caret off); see the file for why. */
export const VISUAL_STYLE_PATH = fileURLToPath(new URL('./visual.css', import.meta.url));
