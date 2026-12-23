import { defineConfig, devices } from '@playwright/test';
import { APP_ORIGIN, BROWSER_TLS } from './tests/helpers/browser-origin';

/** The visual checks (#118) run only in the `visual` project. */
const VISUAL_SPEC = '**/visual.spec.ts';

/**
 * Visual checks (#118). Reference pictures only compare from one browser build on one operating system, so this project
 * exists only when `npm run test:visual` sets VISUAL_CHECKS=1 (the Visual Checks workflow does), never in a plain
 * `npm run test:browser` or the CI shards. The spec opens its own desktop and phone contexts. See
 * docs/development/visual-checks.md.
 */
const VISUAL_CHECKS = process.env.VISUAL_CHECKS === '1';
const visualProject = {
  name: 'visual',
  testMatch: VISUAL_SPEC,
  use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002, threshold: 0.2 } },
  snapshotPathTemplate: '{testDir}/{testFileName}-snapshots/{arg}{ext}',
};

const browserServer = {
  // Dev note: production credentials are not invited to this test party.
  env: {
    // browser-server.mjs points this at the local fake Console it starts.
    DUNE_API_URL: 'http://127.0.0.1:3101',
    DUNE_API_KEY: 'browser-test-placeholder',
    DUNE_ADAPTER_TOKEN: 'browser-test-adapter-placeholder',
    DISCORD_CLIENT_ID: 'browser-test-client',
    DISCORD_CLIENT_SECRET: 'browser-test-placeholder',
    DISCORD_GUILD_ID: 'browser-test-guild',
    VERIFIED_MEMBER_ROLE_ID: 'browser-test-role',
    AUTH_SECRET: 'fixture-only-authentication-secret-32',
    APP_URL: APP_ORIGIN,
    REDIS_URL: 'redis://127.0.0.1:9',
    CHAT_ENABLED: 'true',
    // The casino is off by default; the browser fixture turns it on so the real flows can be exercised.
    CASINO_SOLARIS_ENABLED: 'true',
    // Weekly community jackpot (#126): 1% of each opening wager, so the casino page shows the jackpot card.
    CASINO_JACKPOT_SHARE_BPS: '100',
    // The player bank is off by default too; the browser fixture turns it on to exercise the real flows.
    BANK_ENABLED: 'true',
    RABBITMQ_URL: 'amqps://5E121CE000000001:browser-test-placeholder@rabbit.test/',
    CHAT_BRIDGE_FUNCOM_ID: 'ArrakisControl#0001',
    CHAT_SERVERS:
      '[{"id":"hagga-basin","label":"Hagga Basin","map":"HaggaBasin.0"},{"id":"deep-desert","label":"Deep Desert","map":"DeepDesert_1.0"}]',
    LOG_LEVEL: 'FATAL',
    // Changelog tests expect this checkout's bot notes, not whatever GitHub main carries.
    BOT_CHANGELOG_LIVE: 'false',
    // Browser tests load nothing from third-party origins, so the Ko-fi support button stays off here.
    KOFI_WIDGET: 'off',
    // The seasonal looks follow today's date; off keeps the tests and visual references the same all year.
    HOLIDAY_THEME: 'off',
    // The first-visit tour would open over every page for the brand-new members each test signs in. Its own spec
    // (tests/browser/tour.spec.ts) answers the tour state itself to exercise the automatic opening.
    FIRST_VISIT_TOUR: 'off',
    // The startup cache warm-up (#176) would add its own Console reads to every spec's request log.
    CACHE_WARMUP: 'off',
    // Every test signs in brand-new members, so the shared guild index is re-read whenever one is missing from it.
    GUILD_INDEX_MISS_SECONDS: '0',
  },
  // With BROWSER_TLS=1 the same server also gets an HTTPS front on 3444 (see tests/helpers/browser-origin.ts).
  command: `node tests/helpers/browser-server.mjs${BROWSER_TLS ? ' --front-tls' : ''}`,
  url: APP_ORIGIN,
  ignoreHTTPSErrors: BROWSER_TLS,
  reuseExistingServer: !process.env.CI,
};

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  // Software WebGL contexts share CPU; bound renderer-test contention.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // Only the loopback HTTPS front's self-signed certificate is ignored, and only when BROWSER_TLS=1.
  use: { baseURL: APP_ORIGIN, ignoreHTTPSErrors: BROWSER_TLS, trace: 'retain-on-failure' },
  projects: [
    // The dashboard is tuned for a 1920x1080 desktop; other desktop sizes are not a supported design target.
    {
      name: 'chromium',
      testIgnore: VISUAL_SPEC,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
    },
    // Issue #323: the same suite on Firefox and Safari's engine (WebKit), at the same desktop size, against the same
    // fixture server. CI runs these two projects in their own sharded job (`cross-browser` in ci.yml), so a failure on
    // either engine fails the required checks. Run one locally with `npm run test:browser -- --project=firefox`, and
    // WebKit with BROWSER_TLS=1 (`BROWSER_TLS=1 npm run test:browser -- --project=webkit`): WebKit only sends the
    // Secure `__Host-` session cookie over HTTPS (see tests/helpers/browser-origin.ts).
    //
    // Headless Firefox on Linux refuses WebGL outright ("AllowWebgl2:false restricts context creation on this system",
    // and with webgl.force-enabled "Exhausted GL driver options"), so the Deep Desert terrain only ever reached its
    // "unavailable" state there. A headed Firefox on a virtual X display gets Mesa's llvmpipe like CI's Chromium does,
    // so CI's Firefox shards run under `xvfb-run` with FIREFOX_XVFB=1. Locally Firefox stays headless by default; run
    // `FIREFOX_XVFB=1 xvfb-run -a npm run test:browser -- --project=firefox` to exercise the terrain there too.
    {
      name: 'firefox',
      testIgnore: VISUAL_SPEC,
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1920, height: 1080 },
        headless: process.env.FIREFOX_XVFB !== '1',
      },
    },
    {
      name: 'webkit',
      testIgnore: VISUAL_SPEC,
      use: { ...devices['Desktop Safari'], viewport: { width: 1920, height: 1080 } },
    },
    {
      name: 'season-safari',
      testMatch: '**/seasons-cross-browser.spec.ts',
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1920, height: 1080 },
        browserName: 'webkit',
        baseURL: 'https://127.0.0.1:3443',
        ignoreHTTPSErrors: true,
      },
    },
    {
      name: 'season-iphone',
      testMatch: '**/seasons-cross-browser.spec.ts',
      use: {
        ...devices['iPhone 13'],
        browserName: 'webkit',
        baseURL: 'https://127.0.0.1:3443',
        ignoreHTTPSErrors: true,
      },
    },
    {
      name: 'season-android',
      testMatch: '**/seasons-cross-browser.spec.ts',
      use: { ...devices['Galaxy S9+'], viewport: { width: 412, height: 915 }, browserName: 'chromium' },
    },
    ...(VISUAL_CHECKS ? [visualProject] : []),
  ],
  webServer: [
    browserServer,
    {
      ...browserServer,
      command: 'node tests/helpers/browser-server.mjs --tls',
      url: 'https://127.0.0.1:3443',
      ignoreHTTPSErrors: true,
      env: { ...browserServer.env, APP_URL: 'https://127.0.0.1:3443' },
    },
  ],
});
