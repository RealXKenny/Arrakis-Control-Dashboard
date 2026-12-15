import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import base from '../../playwright.config';
import { discordIdFor } from '../../tests/helpers/fake-console-client';

/**
 * Recaptures the documentation screenshots (docs/screenshots.md and the README) from the production build against the
 * sanitized browser-test fixtures. Run `npm run build`, then `npm run docs:screenshots`. Pictures go to
 * docs/assets/screenshots/<package version>/. The owner sees the staff backends through OWNER_DISCORD_USER_IDS, which
 * points at one fixture session (slot 4999) and nothing real.
 */
export const OWNER_SLOT = 4999;
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const servers = Array.isArray(base.webServer) ? base.webServer : base.webServer ? [base.webServer] : [];
const server = servers[0]!;

export default defineConfig({
  ...base,
  testDir: here,
  testMatch: 'screenshots.spec.ts',
  retries: 0,
  use: { ...base.use, trace: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } } }],
  webServer: {
    ...server,
    cwd: root,
    // Never reuse a server that runs without the fixture owner.
    reuseExistingServer: false,
    env: { ...server.env, OWNER_DISCORD_USER_IDS: discordIdFor(OWNER_SLOT) },
  },
});
