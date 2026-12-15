import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { BrowserContext, Page } from '@playwright/test';
import sharp from 'sharp';
import { test } from '../../tests/helpers/browser-test';
import { discordIdFor, fakeConsole } from '../../tests/helpers/fake-console-client';
import { FAKE_CONSOLE_PORT } from '../../tests/helpers/fake-console.mjs';
import { OWNER_SLOT } from './screenshots.config';

/** One picture per entry: file name (without .webp), address, and who is signed in. */
type Shot = {
  file: string;
  route: string;
  as?: 'visitor' | 'member' | 'owner';
  phone?: boolean;
  menu?: boolean;
  /** Extra wait for heavy pages such as the Deep Desert map tiles. */
  waitMs?: number;
};

const SHOTS: Shot[] = [
  { file: 'sign-in', route: '/', as: 'visitor' },
  { file: 'portal', route: '/' },
  { file: 'live-map-hagga-basin', route: '/map/hagga-basin' },
  { file: 'live-map-deep-desert', route: '/map/deep-desert', waitMs: 8000 },
  { file: 'live-map-arrakeen', route: '/map/arrakeen' },
  { file: 'character', route: '/character' },
  { file: 'base-info', route: '/holdings' },
  { file: 'expeditions', route: '/expeditions' },
  { file: 'market', route: '/market' },
  { file: 'bank', route: '/bank' },
  { file: 'guild', route: '/guild' },
  { file: 'guild-directory', route: '/guilds' },
  { file: 'chat', route: '/chat' },
  { file: 'seasons', route: '/seasons' },
  { file: 'advent', route: '/advent' },
  { file: 'achievements', route: '/achievements' },
  { file: 'solaris-leaderboard', route: '/solaris' },
  { file: 'dungeon-leaderboard', route: '/dungeons' },
  { file: 'pvp-leaderboard', route: '/pvp' },
  { file: 'playtime-leaderboard', route: '/playtime' },
  { file: 'casino', route: '/casino' },
  { file: 'server-config', route: '/server-config' },
  { file: 'status', route: '/status' },
  { file: 'changelog', route: '/changelog' },
  { file: 'roadmap', route: '/roadmap' },
  { file: 'staff-moderator', route: '/mod', as: 'owner' },
  { file: 'staff-admin', route: '/admin', as: 'owner' },
  { file: 'staff-owner', route: '/owner', as: 'owner' },
  { file: 'staff-owner-security', route: '/owner/security', as: 'owner' },
  { file: 'phone-portal', route: '/', phone: true },
  { file: 'phone-live-map', route: '/map/hagga-basin', phone: true },
  { file: 'phone-menu', route: '/', phone: true, menu: true },
];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

async function signIn(context: BrowserContext, as: Shot['as']) {
  if (as === 'visitor') return;
  const cookie =
    as === 'owner'
      ? await ownerCookie()
      : (await fakeConsole.newMember('Arrakis Demo', { guild: { id: '2', role: 100 } })).cookie;
  await context.setExtraHTTPHeaders({ Cookie: cookie });
}

/** The fixture session that OWNER_DISCORD_USER_IDS names in screenshots.config.ts. */
async function ownerCookie() {
  const response = await fetch(`http://127.0.0.1:${FAKE_CONSOLE_PORT}/__fixture/user`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ discordId: discordIdFor(OWNER_SLOT), name: 'Arrakis Demo', patch: {} }),
  });
  if (!response.ok) throw new Error('Fixture owner could not be created');
  return `__Host-dashboard_session=browser-user-${OWNER_SLOT}`;
}

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  // Skeletons give way to live readings; the map draws its first frame.
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(1500);
}

test('capture documentation screenshots', async ({ browser }) => {
  test.setTimeout(30 * 60_000);
  const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')) as { version: string };
  const dir = path.join(root, 'docs/assets/screenshots', version);
  await mkdir(dir, { recursive: true });
  for (const shot of SHOTS) {
    const context = await browser.newContext({
      viewport: shot.phone ? { width: 390, height: 844 } : { width: 1920, height: 1080 },
      deviceScaleFactor: shot.phone ? 2 : 1,
      isMobile: Boolean(shot.phone),
      hasTouch: Boolean(shot.phone),
      reducedMotion: 'reduce',
    });
    await signIn(context, shot.as ?? 'member');
    const page = await context.newPage();
    await page.goto(shot.route);
    await settle(page);
    if (shot.waitMs) await page.waitForTimeout(shot.waitMs);
    if (shot.menu) {
      await page.getByRole('button', { name: /menu/i }).first().click();
      await page.waitForTimeout(600);
    }
    const png = await page.screenshot();
    await writeFile(path.join(dir, `${shot.file}.webp`), await sharp(png).webp({ quality: 82 }).toBuffer());
    await context.close();
  }
  await fakeConsole.reset();
});
