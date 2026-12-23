# Testing

## Layers

| Layer             | Command                                        | Where                                                               | Needs                                                                                                                                               |
| ----------------- | ---------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit and API      | `npm test`                                     | `tests/unit`, `tests/api`, `tests/architecture`, `tests/deployment` | Node; installer tests also need `bash`, `jq`, `tar`, `sha256sum`, `find`, `readlink`, `awk` (they skip silently without them; CI runners have them) |
| Production smoke  | `npm run build` then `npm run test:production` | `tests/production/smoke.mjs`                                        | Built app; starts fake Console and fake RESP Redis fixtures                                                                                         |
| Browser           | `npm run test:browser`                         | `tests/browser`                                                     | Chromium (`npx playwright install chromium`)                                                                                                        |
| Redis integration | `npm run test:integration`                     | `tests/integration`                                                 | A **disposable** Redis (below)                                                                                                                      |
| Load              | k6 script                                      | `tests/load/dashboard.k6.js`                                        | k6 (not run in CI)                                                                                                                                  |

## Unit and API (Vitest)

Config: `vitest.config.mjs`; includes `tests/**/*.test.ts`, audit output off, integration folder excluded unless `TEST_REDIS_URL` or
`TEST_REDIS_CLUSTER_NODES` is set. Architecture tests enforce import boundaries, API boundaries, acyclic dependencies, naming, retired
directories and the root-file allowlist. Add the smallest test that proves a fix. Do not skip or weaken tests to get green.

### Bot API contract

`tests/api/bot-api-contract.test.ts` checks every `/api/v1/bot/*` route the bot calls against the shared examples in
`tests/fixtures/bot-api/`. The bot keeps a byte-identical copy and parses it with its dashboard clients, so a change on either
side that breaks the other fails a test. Change an example here first, then copy the folder to the bot; set `ARRAKIS_BOT_DIR` to a
bot checkout to compare the copies. The daily Updater Sync workflow also compares them (`npm run updater:sync:check`). The Bot API Contract workflow runs this test and the bot's contract test against the dashboard's examples on every pull request. See the [fixture README](../../tests/fixtures/bot-api/README.md).

### Game chat contract

`tests/unit/chat/chat-map-contract.test.ts` checks the chat.map codec (`features/chat/server/protocol.ts`) and the Discord relay
parser (`features/chat/discord-relay.ts`) against the shared examples in `tests/fixtures/chat-map/`: exact encoded bodies, messages
to accept or refuse, and the bot's `[Discord] Name: text` lines. The bot keeps a byte-identical copy and tests its own codec and relay
line against it. Change an example here first, then copy the folder to the bot; set `ARRAKIS_BOT_DIR` to compare the copies. See the
[fixture README](../../tests/fixtures/chat-map/README.md).

### Console replies

`tests/unit/console-replies/` (#141) runs the dashboard's real Console readers against one example reply per Console route
in `tests/fixtures/console/` (`{ route, source, notes?, reply }`). `tests/helpers/console-replies.ts` replays them in place of
`DuneConsoleClient.request` and throws for a route without an example. `coverage.test.ts` fails when a reader in `src/` starts
reading a route that has no example, or when an example is no longer read. Writes and the realtime event stream have no examples.

Most examples are `documented`: written from the Console API reference and the readers, not captured from a server. Replace them
with real ones in two steps: `node scripts/maintenance/record-console-replies.mjs > recording.json` talks to the Console
(`DUNE_API_URL`/`DUNE_API_KEY` from the environment, GET only, ids and names replaced, credentials redacted) and writes no file,
then `node scripts/maintenance/apply-console-recording.mjs < recording.json` runs offline and writes only plain, bounded JSON
over existing examples in `tests/fixtures/console`. Review the diff and run the suite: a failure means a reader no longer
understands what the Console sends today. See the [fixture README](../../tests/fixtures/console/README.md).

## Browser (Playwright)

`playwright.config.ts`: Chromium, Firefox and WebKit (Safari's engine) projects that each run the full suite at 1920 × 1080, plus focused season Android/WebKit/iPhone projects; one worker, base URL `http://127.0.0.1:3100`, CI retries 1. Install the engines with `npx playwright install chromium firefox webkit`. `npm run test:browser` runs every project; pick one engine with `npm run test:browser -- --project=firefox` (or `webkit`, or `chromium --project=season-*`). It starts `tests/helpers/browser-server.mjs`,
which runs the production server against a fake Console on port 3101 (`tests/helpers/fake-console.mjs`) and an in-process RESP Redis fixture.
Tests import `test`/`expect` from `tests/helpers/browser-test.ts`. A stale server on 3100/3101 causes `EADDRINUSE` or stale code; stop it first.

Headless Firefox on Linux refuses to create any WebGL context, so the Deep Desert terrain stops at `data-terrain-state="unavailable"` there. CI's Firefox shards therefore run a headed Firefox on a virtual X display: `FIREFOX_XVFB=1 xvfb-run -a npm run test:browser -- --project=firefox`, which gets Mesa's llvmpipe software renderer like CI's Chromium. Without `FIREFOX_XVFB=1` Firefox stays headless, and the two Deep Desert terrain tests in `map.spec.ts` fail.

The WebKit projects use `https://127.0.0.1:3443` with a separate Next.js fixture on 3102 and fake Console on 3103. `browser-tls.mjs` creates short-lived certificates with OpenSSL (Git for Windows is supported), preserves production CSP and canonical-origin checks and cleans up certificates on shutdown. Only the loopback HTTPS fixture's self-signed certificate is ignored by its test contexts. No production TLS verification or security header is disabled. Season coverage includes uploads, immutable claims, live presentation CAS/audit, live aggregates with hidden-page pause and backoff, keyboard/focus/reduced motion and WCAG AA checks. It does not certify physical devices or screen-reader products.

Run the main WebKit project with `BROWSER_TLS=1 npm run test:browser -- --project=webkit` (CI's WebKit shards do). WebKit sends neither a `Cookie` extra header nor a Secure cookie over plain HTTP, and the production build's session cookie is `__Host-dashboard_session`, so over `http://127.0.0.1:3100` every signed-in WebKit test landed on the sign-in page. With `BROWSER_TLS=1`, `browser-server.mjs --front-tls` puts a loopback HTTPS front on 3444 in front of the same fixture server (same fake Console and Redis fixture), and APP_URL, the base URL and `APP_ORIGIN` from `tests/helpers/browser-origin.ts` move to `https://127.0.0.1:3444`; name the app's origin in specs with `APP_ORIGIN`, never a literal. On WebKit, `tests/helpers/browser-test.ts` turns the `Cookie` header that specs set (`context.setExtraHTTPHeaders` or `browser.newContext({ extraHTTPHeaders })`) into Secure, HttpOnly cookies for that origin; Chromium and Firefox keep the header.

Authenticate HTTPS WebKit fixtures with `BrowserContext.addCookies` and secure, HttpOnly `__Host-dashboard_session` cookies; a manual `Cookie` extra header does not reliably authenticate browser navigations in Linux WebKit. API setup and browser navigation must share the same canonical fixture origin and cookie jar.
Failure traces are kept (`test-results/`, git-ignored). Use the current runner summary for test counts.

`tests/browser/release-readiness.spec.ts` checks 25 major member routes at 1920 × 1080, 1440 × 900, 1366 × 768, 768 × 1024, 390 × 844 and 320 × 640, including overflow and broken-image checks. It runs axe WCAG 2.0/2.1/2.2 AA rules on desktop and mobile (axe-core 4.14 and later, which includes `label-content-name-mismatch`: a control's `aria-label` must contain its visible text, so speech input can target it; keyboard hints such as the ⌘K button are drawn by CSS with empty alternative text and announced through `aria-keyshortcuts`; axe-core is no longer pinned, #109), verifies reduced motion on representative animated areas, and captures settled landing, overview, casino, Blackjack, sound and navigation screenshots from sanitized live fixtures. Curated WebP copies are under `docs/assets/screenshots/`; test-generated PNGs stay in ignored `test-results/`.

## Page speed budgets

`tests/browser/page-speed.spec.ts` (#110) runs in every Chromium browser job, so every pull request measures the
Portal (`/`), the live map (`/map/hagga-basin`) and the Solaris, dungeon, PvP and playtime leaderboards against the
production build. Each page loads in a fresh browser context (empty cache) and is measured at its `load` event:

| Measure     | What it is                                                                            |
| ----------- | ------------------------------------------------------------------------------------- |
| JavaScript  | Uncompressed size of every script loaded (`decodedBodySize`), and the number of files |
| Page weight | Uncompressed size of the document and every resource loaded                           |
| Load time   | `loadEventEnd` in milliseconds from the start of the navigation                       |
| LCP         | Largest Contentful Paint, reported only                                               |

Budgets are in `tests/browser/page-speed-budgets.json`. Sizes depend only on the build, so their budgets sit about 10%
above the readings when they were set (2.1.1). Load time on shared CI runners varies, so its budgets (3 s, 4 s for the
map) only catch large regressions. A page over any budget fails the test with one line per breach, for example
`Portal (/): JavaScript is 650 KiB, over its 625 KiB budget by 25 KiB.` Make the page lighter, or raise the budget in
the same pull request when the growth is intended and say why. The readings are written as a table to the job summary
of the Chromium shard that ran the test and attached to the Playwright report. Firefox and WebKit skip it.
`tests/unit/testing/page-speed-budgets.test.ts` checks the budget file and the messages without a browser.

## Visual checks

`tests/browser/visual.spec.ts` (#118) compares full-page pictures of the ten most used pages on desktop and phone with
reference pictures. It runs only in the separate Visual Checks workflow (`npm run test:visual`, never in
`npm run test:browser`), because pictures only compare from one browser build on one operating system. See
[Visual checks](visual-checks.md) for what is compared, how to read a difference and how to accept an intended change.

## Accessibility checks

`tests/browser/accessibility.spec.ts` (#179) runs in every Chromium browser job. It opens every page route in
`src/app` (each folder with a `page.tsx`; route groups such as `(workspace)` are left out of the path, and pages under
a dynamic segment such as `[id]` are skipped because they need real ids) twice: signed out, and signed in as a
fixture member. Each page is checked with axe-core against WCAG 2.0, 2.1 and 2.2 levels A and AA. A new page is
checked automatically.

Only **serious** and **critical** findings fail. They are compared with `tests/browser/accessibility-baseline.json`,
which records, per signed-in/signed-out mode, page and rule, how many elements were flagged when the check was added,
with a note saying why each one is not fixed yet. A page fails when a rule flags more elements than the baseline
allows; the failure lists the page and every element of that rule, for example
`/bank (signed-in): serious color-contrast — Elements must meet minimum color contrast ratio thresholds. Element: .balance <span class="balance">`.
The same findings are written as a table (page, mode, element, impact, rule) to the job summary of the shard that
ran the page and attached to the Playwright report.

Fix a new finding rather than adding it to the baseline. When a baseline finding is fixed, lower or remove its entry
so it cannot come back unnoticed. To record the baseline again, run the whole spec locally after `npm run build` with
`A11Y_BASELINE=update npx playwright test tests/browser/accessibility.spec.ts --project=chromium`, then write a note
for each new entry and review the diff. `tests/unit/testing/accessibility-checks.test.ts` checks the page list, the
baseline (every entry names a real page and has a note) and the messages without a browser.

The fixture has no staff session, so staff pages are checked as a member sees them. When added (2.1.1) the only
finding was `target-size` on four close-together Arrakeen hub markers at the fitted zoom.

## Redis integration tests

Run the Lua scripts, sessions, rate limits, audit trail, guild/support handlers and the marketplace re-key CLI against a **real Redis**
(only the Discord session, linked-character lookup, Console and admin check are faked). **The target database is flushed before every test.**
Use a throwaway instance; the helper refuses non-loopback addresses.

Standalone Redis 7 (bash):

```bash
redis-server --port 6391 --save "" --appendonly no &
TEST_REDIS_URL=redis://127.0.0.1:6391/15 npm run test:integration
```

Redis Cluster (3 masters + 3 replicas, loopback; bash):

```bash
for p in 7001 7002 7003 7004 7005 7006; do
  mkdir -p /tmp/rc/$p && (cd /tmp/rc/$p && redis-server --port $p --bind 127.0.0.1 --cluster-enabled yes \
    --cluster-config-file nodes.conf --cluster-node-timeout 3000 --save "" --appendonly no &)
done
redis-cli --cluster create 127.0.0.1:7001 127.0.0.1:7002 127.0.0.1:7003 127.0.0.1:7004 127.0.0.1:7005 127.0.0.1:7006 \
  --cluster-replicas 1 --cluster-yes
TEST_REDIS_CLUSTER_NODES=127.0.0.1:7001,127.0.0.1:7002,127.0.0.1:7003 npm run test:integration
```

PowerShell: set the variable with `$env:TEST_REDIS_URL = 'redis://127.0.0.1:6391/15'` first. The Cluster-only suite
(`redis-cluster.test.ts`) checks slot placement and performs a live `CLUSTER FAILOVER` of the marketplace shard (with `FORCE` as a fallback). It
is skipped on standalone Redis. The re-key CLI is executed from an empty temporary directory so it can never read a developer's `.env`.

In CI, `CI / Redis Integration` uses a disposable `redis:7.4-alpine` service. The separate [Redis Cluster Integration workflow](../../.github/workflows/redis-cluster.yml) runs on `v2` pushes, weekly and on manual dispatch. It starts three masters and three replicas, runs the full integration suite, records final topology after failover, retains logs as the `redis-cluster-results` artifact for seven days and removes its containers. It remains outside the stable required PR gate. Manual dispatch is available once the workflow exists on the default branch.

Coverage includes real Lua for casino wallets, transfer intents and orchestration, seeds and rounds, chat history/delivery states, event revisions, guild collaboration, sessions, rate limits, audit and marketplace scripts. Transfer tests use real Redis with a fake Console port: concurrent starts, duplicate/replayed operations, uncertain withdrawals with explicit reconciliation, client-restart recovery, and a 201-intent recovery sweep spanning multiple pages. Round recovery interrupts final-state persistence after wallet settlement, reconnects, and verifies no duplicate payout. Cluster-only tests additionally verify full slot coverage, script placement, distributed sessions and graceful marketplace-shard failover under live traffic with counter invariants. Unit regressions ensure Cluster pool options never forward `db` (and therefore never issue `SELECT`) and that pool shutdown closes every connection. These checks do not verify a deployed Redis authentication/TLS setup or real Console transfers.

## Installer sandbox tests

`tests/deployment/installer.test.ts` runs the egg's **real installation script** with bash/tar/sha256sum/jq in a temporary directory;
`curl`, `npm`, `apt-get` and `chown` are shims serving local fixtures. They cover checksum success/failure, missing and malformed checksums,
version pinning, hostile archives (parent paths, absolute paths, symlinks, hard links) and unverified-release handling.

## Intelligent seasons

`tests/unit/seasons/personalization.test.ts` covers capability tiers, deterministic personal plans, level-200 plans, limitations and the theme sequence; `rewards.test.ts` covers item eligibility, the 100-level economy and rejection of unsafe plans; `claims.test.ts` covers concurrent claims, uncertain and interrupted sends, character binding and Claim All with a mocked gateway. `tests/integration/redis-seasons.test.ts` adds real Redis and Cluster coverage of the claim record and the baseline path (CI only). No automated test sends anything to a live game; the fake Console in `tests/helpers/fake-console.mjs` serves a synthetic item catalog and receipts. `simulateSeason` (also shown to administrators) runs the real algorithm against synthetic characters.

## What is not covered by automated tests

Real GitHub Actions runs, a real Pterodactyl panel, the real Discord round trip and Redis TLS/auth are verified manually ([staging](../deployment/staging.md)).

## Smoke and load tests

Before a release, check a staging copy. It opens the main pages and fails on a missing page or server error:

```bash
SMOKE_URL=https://staging.example.com node scripts/maintenance/smoke.mjs
```

The load test sends many visitors at once and prints the median and slowest times per page. It only runs against a local address unless you set `LOAD_ALLOW_REMOTE=true` for your own staging copy:

```bash
LOAD_URL=http://127.0.0.1:3000 LOAD_USERS=50 LOAD_SECONDS=20 node scripts/maintenance/load-test.mjs
```

On a development PC with the test server (22 December 2026), 50 visitors for 20 seconds got 3,400 pages with no errors, 95% of them within 0.4 seconds.
