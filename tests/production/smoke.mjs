import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRedisFixture } from '../helpers/redis-resp.mjs';
import { announceReadiness } from '../../scripts/server-launcher.mjs';

let revoked = false;
let upstreamReads = 0;
/** Reads of one signed-in player's own telemetry; leased workers never make these. */
let playerReads = 0;
const redis = createServer(async (req, res) => {
  // Dev note: fake services only; production did not consent to this experiment.
  if (req.url.startsWith('/api/')) {
    if (
      req.url.startsWith('/api/backups/fixture/download') &&
      req.headers.authorization === 'Bearer fixture-console-key'
    ) {
      res.setHeader('Content-Type', 'application/octet-stream');
      res.end('fixture-backup-bytes');
      return;
    }
    if (req.url.startsWith('/api/server/status') && req.headers.authorization === 'Bearer fixture-console-key') {
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          schemaVersion: 1,
          ok: true,
          data: { summary: { overall: 'READY' } },
          apiKey: 'fixture-console-key',
        }),
      );
      return;
    }
    const expectedToken = req.url === '/api/integrations/discord/players/me' ? 'fixture-token' : 'fixture-console-key';
    if (req.headers.authorization !== `Bearer ${expectedToken}`) {
      res.statusCode = 401;
      res.end(JSON.stringify({ ok: false }));
      return;
    }
    // The base-backups-learn worker checks the newest bases on every tick, so its reads can land at any moment;
    // they are counted apart from the request-driven reads the cache assertions measure.
    const backgroundRead = req.url.startsWith('/api/bases') || req.url.startsWith('/api/base-backups');
    if (!req.url.startsWith('/api/1/envelope/') && !backgroundRead) upstreamReads++;
    // Workers (directory crawls, combat, online counts, guilds, Landsraad, health) poll on their own timers too, so a
    // warm-cache check counts only the reads a player request makes for that player.
    if (req.url.startsWith('/api/players/player/') || req.url === '/api/integrations/discord/players/me') playerReads++;
    res.setHeader('Content-Type', 'application/json');
    const payload =
      req.url === '/api/realtime/objects'
        ? {
            gen: 1,
            t: Date.now(),
            sources: [{ map: 'Survival_1', partition: 1, ready: true }],
            objects: [{ i: 1, k: 'worm', s: 0, x: 10, y: 20, z: 30 }],
          }
        : req.url === '/api/integrations/discord/players/me'
          ? { linked: true, pawnId: 'player', characterName: 'Tester' }
          : req.url.endsWith('/bases')
            ? { rows: Array.from({ length: 8 }, (_, id) => ({ id: String(id) })) }
            : { rows: [], totalCount: 0, map: { width: 1000, height: 1000 } };
    res.end(JSON.stringify(payload));
    return;
  }
  res.end('{}');
});
redis.listen(0, '127.0.0.1');
await once(redis, 'listening');
const redisPort = redis.address().port;
const storage = createRedisFixture((entry) => {
  const operation = entry[0].toUpperCase();
  if (operation === 'EVAL') return [1, 60000];
  if (operation === 'DEL') {
    if (entry.slice(1).some((key) => key.startsWith('arrakis:session:'))) revoked = true;
    return 1;
  }
  if (operation === 'GET')
    if (entry[1] === `arrakis:session:${createHash('sha256').update('fixture-admin-session').digest('hex')}`)
      return JSON.stringify({
        user: { id: '456084885220884480', guild_nickname: null },
        guildId: 'fixture-guild',
        roleIds: ['fixture-role'],
        authenticatedAt: Date.now(),
        expiresAt: Date.now() + 3600000,
        verifiedAt: Date.now(),
      });
  if (operation === 'GET')
    return revoked
      ? null
      : JSON.stringify({
          user: { id: 'user', guild_nickname: null },
          guildId: 'fixture-guild',
          roleIds: [],
          authenticatedAt: Date.now(),
          expiresAt: Date.now() + 3600000,
          verifiedAt: Date.now(),
        });
  return 'OK';
});
storage.server.listen(0, '127.0.0.1');
await once(storage.server, 'listening');
const reservation = createServer();
reservation.listen(0, '127.0.0.1');
await once(reservation, 'listening');
const port = reservation.address().port;
const base = `http://127.0.0.1:${port}`;
await new Promise((resolve) => reservation.close(resolve));

const require = createRequire(import.meta.url);
const mode = process.env.SMOKE_NEXT_MODE === 'dev' ? 'dev' : 'start';
const child = spawn(
  process.execPath,
  ['--trace-warnings', require.resolve('next/dist/bin/next'), mode, '--hostname', '127.0.0.1', '--port', String(port)],
  {
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      DISCORD_BOT_TOKEN: '',
      COMMUNITY_EVENTS_CHANNEL_ID: '',
      NODE_ENV: mode === 'dev' ? 'development' : 'production',
      CHAT_ENABLED: 'false',
      DUNE_API_URL: `http://127.0.0.1:${redisPort}`,
      DUNE_API_KEY: 'fixture-console-key',
      DUNE_ADAPTER_TOKEN: 'fixture-token',
      DISCORD_CLIENT_ID: 'fixture-client',
      DISCORD_CLIENT_SECRET: 'fixture-secret',
      DISCORD_GUILD_ID: 'fixture-guild',
      VERIFIED_MEMBER_ROLE_ID: 'fixture-role',
      AUTH_SECRET: 'fixture-only-authentication-secret-32',
      APP_URL: base,
      REDIS_URL: `redis://127.0.0.1:${storage.server.address().port}/0`,
      REDIS_CLUSTER_NODES: '',
      BOT_API_TOKEN: 'fixture-independent-bot-api-credential-32',
      BOT_CHANGELOG_LIVE: 'false',
    },
  },
);
let logs = '';
child.stdout.on('data', (chunk) => {
  logs += chunk;
});
child.stderr.on('data', (chunk) => {
  logs += chunk;
});
const childDone = new Promise((resolve) => {
  child.once('exit', resolve);
  child.once('error', resolve);
});

try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) throw new Error('Production server exited before becoming ready');
    try {
      const response = await fetch(`${base}/portal`, { signal: AbortSignal.timeout(1000) });
      ready = response.status === 200;
      await response.text();
      if (ready) break;
    } catch {
      /* Dev note: instrumentation may still be putting on its stillsuit. */
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert.ok(ready, 'Production server must serve /portal');
  const optimizedImage = await fetch(`${base}/_next/image?url=%2Fmaps%2Fatreides.webp&w=64&q=75`, {
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(optimizedImage.status, 200, 'image optimizer must serve an image');
  assert.match(optimizedImage.headers.get('content-type') || '', /^image\//);
  assert.ok((await optimizedImage.arrayBuffer()).byteLength > 0);
  const readinessMessages = [];
  await announceReadiness(`${base}/portal`, new AbortController().signal, {
    write: (message) => readinessMessages.push(message),
  });
  assert.equal(readinessMessages.length, 1);
  assert.match(
    readinessMessages[0],
    /^Arrakis Control Dashboard is listening \(ready in \d+\.\ds, HTTP check passed\)\.$/,
  );
  for (const [asset, contentType] of [
    ['/favicon.ico', 'image/x-icon'],
    ['/api/assets/terrain/v2/meshes.json.gz', 'application/gzip'],
    ['/maps/atreides.webp', 'image/webp'],
    ['/maps/hagga-basin/0-0.webp', 'image/webp'],
    ['/items/MelangeSpice.png', 'image/png'],
  ]) {
    const response = await fetch(`${base}${asset}`, { signal: AbortSignal.timeout(5000) });
    assert.equal(response.status, 200, asset);
    assert.equal(response.headers.get('content-type'), contentType, asset);
    assert.ok((await response.arrayBuffer()).byteLength > 0, asset);
  }
  const entry = await fetch(`${base}/home?theme=default&source=bookmark`, { redirect: 'manual' });
  assert.equal(entry.status, 307);
  const landingUrl = new URL(entry.headers.get('location'), base);
  assert.equal(landingUrl.pathname, '/');
  assert.equal(landingUrl.searchParams.get('theme'), 'default');
  assert.equal(landingUrl.searchParams.get('source'), 'bookmark');
  await entry.text();
  const sessionCookie = '__Host-dashboard_session=fixture-session';
  // There is no Home page: the root is the Portal for a member, and old /portal links redirect there.
  const home = await fetch(`${base}/`, { headers: { cookie: sessionCookie }, redirect: 'manual' });
  assert.notEqual(home.status, 308, 'root serves the Portal to a member instead of redirecting to /portal');
  assert.notEqual(new URL(home.headers.get('location') ?? '/', base).pathname, '/portal');
  await home.text();
  const oldPortal = await fetch(`${base}/portal?map=deep-desert`, { redirect: 'manual' });
  assert.equal(oldPortal.status, 308, 'old /portal links redirect permanently');
  const oldPortalTarget = new URL(oldPortal.headers.get('location'), base);
  assert.equal(oldPortalTarget.pathname, '/');
  assert.equal(oldPortalTarget.searchParams.get('map'), 'deep-desert');
  await oldPortal.text();
  const publicPage = await fetch(`${base}/changelog`, { headers: { cookie: sessionCookie } });
  const botDenied = await fetch(`${base}/api/v1/bot/world`);
  assert.equal(botDenied.status, 401);
  const botWorld = await fetch(`${base}/api/v1/bot/world?map=DeepDesert`, {
    headers: { Authorization: 'Bearer fixture-independent-bot-api-credential-32' },
  });
  assert.equal(botWorld.status, 200);
  const botReading = await botWorld.json();
  assert.equal(botReading.apiVersion, '1');
  assert.equal(botReading.data.map, 'DeepDesert');
  assert.equal(botReading.data.rows, undefined, 'bot receives normalized world data only');
  assert.match(botWorld.headers.get('cache-control'), /no-store/);
  // The old administrator workspace and its privileged routes are gone, even for a signed-in member.
  for (const path of [
    '/api/v2/admin/catalog',
    '/api/v2/admin/execute',
    '/api/v2/admin/overview',
    '/api/v2/casino/admin/transfers',
    '/api/admin/guilds/test/messages',
    '/api/guilds/test/support/send',
  ]) {
    const response = await fetch(`${base}${path}`, { headers: { cookie: sessionCookie } });
    assert.equal(response.status, 404, `${path} no longer exists`);
    await response.text();
  }
  // The 2.0.9 administrator area answers a member without the administrator role with nothing privileged.
  const adminPage = await fetch(`${base}/admin`, { headers: { cookie: sessionCookie } });
  const adminHtml = await adminPage.text();
  assert.match(adminHtml, /Administrator access could not be verified/, '/admin refuses a member without the role');
  assert.doesNotMatch(adminHtml, /Solaris transfers|Redis backups/, '/admin shows no tools to a member');
  for (const path of ['/api/v2/admin/health', '/api/v2/admin/transfers', '/api/v2/admin/backups']) {
    const response = await fetch(`${base}${path}`, { headers: { cookie: sessionCookie } });
    assert.equal(response.status, 403, `${path} refuses a member without the administrator role`);
    await response.text();
  }
  assert.equal(publicPage.status, 200, 'public page with a session cookie');
  const signedInLanding = await publicPage.text();
  assert.match(
    signedInLanding,
    /<head>[\s\S]*<script id="discord:component-embed" type="application\/json">[\s\S]*<\/head>/u,
    'pages carry the Discord link card in <head>',
  );
  assert.doesNotMatch(signedInLanding, /Sign in with Discord/, 'signed-in visitors are not asked to sign in again');
  // Signed out, the root asks for sign-in and comes back to the Portal.
  const rootEntry = await fetch(`${base}/`, { redirect: 'manual' });
  assert.equal(rootEntry.status, 307, 'root redirects a signed-out visitor');
  const rootTarget = new URL(rootEntry.headers.get('location'), base);
  assert.equal(rootTarget.pathname, '/login');
  assert.equal(rootTarget.searchParams.get('next'), '/');
  await rootEntry.text();
  const rootLanding = await fetch(`${base}/`);
  assert.equal(rootLanding.status, 200, 'root ends on the sign-in page');
  assert.equal(new URL(rootLanding.url).pathname, '/login');
  const rootLandingHtml = await rootLanding.text();
  assert.match(rootLandingHtml, /Continue with Discord/);
  assert.doesNotMatch(rootLandingHtml, /Harvesting sectors/, 'the removed operations dashboard is not served');
  const routes = [
    'v1/bot/world',
    'map',
    'map/realtime',
    'player',
    'market',
    'market/config',
    'market/listings',
    'portal/world',
    'bases/test/export',
    'server/status',
    'bases/import',
    'session',
  ];
  for (const route of routes) {
    const response = await fetch(`${base}/api/${route}`, {
      method: route === 'bases/import' ? 'GET' : 'POST',
      signal: AbortSignal.timeout(5000),
    });
    assert.equal(response.status, 405, route);
    assert.equal((await response.json()).code, 'METHOD_NOT_ALLOWED', route);
  }
  for (const route of ['guilds/test/application', 'guilds/test/applications']) {
    const methodDenied = await fetch(`${base}/api/${route}`, { method: 'PUT' });
    assert.equal(methodDenied.status, 405, route);
    await methodDenied.text();
    const unauthorized = await fetch(`${base}/api/${route}`);
    assert.equal(unauthorized.status, 401, route);
    assert.equal(unauthorized.headers.get('Cache-Control'), 'private, no-store, max-age=0');
    await unauthorized.text();
    const crossOrigin = await fetch(`${base}/api/${route}`, {
      method: 'POST',
      headers: { cookie: sessionCookie, Origin: 'https://other.example', 'Content-Type': 'application/json' },
      body: '{}',
    });
    assert.equal(crossOrigin.status, 403, route);
    await crossOrigin.text();
  }
  const statusRead = await fetch(`${base}/api/guilds/application-status?guildIds=test`);
  assert.equal(statusRead.status, 401, 'application summaries require a session');
  await statusRead.text();
  const chatRoute = `${base}/api/guilds/test/applications/${'a'.repeat(64)}/messages`;
  const chatRead = await fetch(chatRoute, { signal: AbortSignal.timeout(5000) });
  assert.equal(chatRead.status, 401, 'application chat requires a session');
  assert.equal(chatRead.headers.get('Cache-Control'), 'private, no-store, max-age=0');
  await chatRead.text();
  const receiptWrite = await fetch(chatRoute + '/read', {
    method: 'POST',
    headers: { cookie: sessionCookie, Origin: 'https://other.example', 'Content-Type': 'application/json' },
    body: '{}',
  });
  assert.equal(receiptWrite.status, 403, 'read receipts reject cross-site writes');
  await receiptWrite.text();
  const receiptWrongMethod = await fetch(chatRoute + '/read');
  assert.equal(receiptWrongMethod.status, 405, 'read receipts require POST');
  await receiptWrongMethod.text();
  const chatWrite = await fetch(`${chatRoute}/send`, {
    method: 'POST',
    headers: { cookie: sessionCookie, Origin: 'https://other.example', 'Content-Type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(chatWrite.status, 403, 'application chat rejects cross-site sends');
  await chatWrite.text();
  const chatWrongMethod = await fetch(`${chatRoute}/send`, { signal: AbortSignal.timeout(5000) });
  assert.equal(chatWrongMethod.status, 405, 'chat sends require POST');
  await chatWrongMethod.text();
  for (const [path, method] of [
    ['guilds/test/members', 'POST'],
    ['guilds/test/members/player', 'DELETE'],
    ['guilds/test/members/player/promote', 'POST'],
    ['guilds/test/members/player/demote', 'POST'],
    ['guilds/test', 'DELETE'],
  ]) {
    const deniedMethod = await fetch(`${base}/api/${path}`, { method: 'PUT', signal: AbortSignal.timeout(5000) });
    assert.equal(deniedMethod.status, 405, path);
    await deniedMethod.text();
    const noSession = await fetch(`${base}/api/${path}`, {
      method,
      headers: { Origin: base, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(5000),
    });
    assert.equal(noSession.status, 401, path);
    await noSession.text();
    const foreign = await fetch(`${base}/api/${path}`, {
      method,
      headers: { cookie: sessionCookie, Origin: 'https://other.example', 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(5000),
    });
    assert.equal(foreign.status, 403, path);
    await foreign.text();
  }
  for (let attempt = 0; attempt < 20; attempt++) {
    for (const route of ['player', 'map', 'market', 'market/config', 'bases/test/export']) {
      const response = await fetch(`${base}/api/${route}`, { signal: AbortSignal.timeout(5000) });
      assert.equal(response.status, 401, route);
      assert.equal(response.headers.get('CDN-Cache-Control'), 'no-store');
      assert.equal((await response.json()).code, 'UNAUTHORIZED', route);
    }
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(`${base}/api/player`, {
      headers: { cookie: sessionCookie },
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(response.status, 200, 'authenticated player telemetry');
    assert.equal((await response.json()).linked, true);
  }
  const buildId = mode === 'dev' ? 'development' : readFileSync('.next/BUILD_ID', 'utf8').trim();
  const headers = { cookie: sessionCookie };
  for (let attempt = 0; attempt < 2; attempt++) {
    const realtime = await fetch(`${base}/api/map/realtime?map=HaggaBasin`, { headers });
    assert.equal(realtime.status, 200, 'authenticated realtime snapshot');
    const snapshot = await realtime.json();
    assert.equal(snapshot.markers[0].type, 'worm');
    assert.equal(realtime.headers.get('X-Data-Captured-At'), null, 'realtime bypasses the normal API read cache');
  }
  const world = await fetch(`${base}/api/portal/world?map=DeepDesert`, { headers });
  assert.equal(world.status, 200, 'authenticated world briefing');
  const worldReading = await world.json();
  assert.equal(worldReading.map, 'DeepDesert');
  assert.equal(worldReading.spice, null, 'unsupported spice data must not become zero');
  assert.equal(worldReading.rows, undefined, 'raw provider rows must stay server-side');
  const readingBefore = playerReads;
  const cachedPlayer = await fetch(`${base}/api/player`, { headers });
  assert.equal(cachedPlayer.status, 200);
  assert.ok(cachedPlayer.headers.get('X-Data-Captured-At'));
  await cachedPlayer.text();
  assert.equal(playerReads, readingBefore, 'warm player cache avoids provider calls');
  const market = await fetch(`${base}/api/market`, { headers });
  assert.equal(market.status, 200, 'market remains authenticated after prefetch');
  await market.text();
  // Our own Discord sign-in: the start route sends the browser to Discord with state and PKCE, and a callback
  // without the matching one-time cookie is refused before Discord is ever asked.
  const start = await fetch(`${base}/api/auth/signin/discord?next=%2Fguilds`, { redirect: 'manual' });
  assert.equal(start.status, 303, 'sign-in start redirects');
  const authorize = new URL(start.headers.get('location'));
  assert.equal(authorize.origin + authorize.pathname, 'https://discord.com/oauth2/authorize');
  assert.equal(authorize.searchParams.get('code_challenge_method'), 'S256');
  assert.ok(authorize.searchParams.get('state'), 'sign-in carries a state');
  assert.ok(
    (start.headers.getSetCookie?.() ?? []).some((value) => value.startsWith('arrakis_oauth=')),
    'state cookie set',
  );
  const forged = await fetch(
    `${base}/api/auth/callback/discord?code=abc&state=${authorize.searchParams.get('state')}`,
    {
      redirect: 'manual',
    },
  );
  assert.equal(forged.status, 303);
  assert.match(
    forged.headers.get('location') ?? '',
    /\/login\?error=expired$/,
    'callback without its cookie is refused',
  );
  // Sign-out only accepts a same-origin POST; a cross-site one is refused and leaves the session alone.
  const crossSite = await fetch(`${base}/api/auth/signout`, {
    method: 'POST',
    headers: { ...headers, origin: 'https://evil.example' },
    redirect: 'manual',
  });
  assert.equal(crossSite.status, 403, 'cross-site sign-out is refused');
  await crossSite.text();
  const stillSignedIn = await fetch(`${base}/api/player`, { headers });
  assert.equal(stillSignedIn.status, 200, 'a refused sign-out keeps the session');
  await stillSignedIn.text();
  const logout = await fetch(`${base}/api/auth/signout`, {
    method: 'POST',
    headers: { ...headers, origin: base },
    redirect: 'manual',
  });
  const logoutBody = await logout.text();
  assert.ok([200, 302, 303].includes(logout.status), `sign-out responds (${logout.status}): ${logoutBody}`);
  const expired = await fetch(`${base}/api/player`, { headers });
  assert.equal(expired.status, 401, 'intentional logout revokes the Redis session');
  await expired.text();
  const expiredRealtime = await fetch(`${base}/api/map/realtime`, { headers });
  assert.equal(expiredRealtime.status, 401, 'logout revokes realtime access');
  await expiredRealtime.text();
  const signedOutHome = await fetch(`${base}/home`, { headers });
  assert.equal(signedOutHome.status, 200, 'sign-in with a revoked session cookie');
  assert.equal(new URL(signedOutHome.url).pathname, '/login');
  assert.match(await signedOutHome.text(), /Continue with Discord/);
  if (logs.includes('MaxListenersExceededWarning'))
    console.error(
      logs.slice(logs.indexOf('MaxListenersExceededWarning'), logs.indexOf('MaxListenersExceededWarning') + 2500),
    );
  assert.doesNotMatch(
    logs,
    /Failed to load external module|MaxListenersExceededWarning|This module cannot be imported from a Client Component|Failed to write image to cache|unhandledRejection/,
  );
  const deniedImport = await fetch(`${base}/api/bases/import`, {
    method: 'POST',
    headers: { Origin: base, 'Content-Type': 'application/json' },
    body: '{}',
  });
  assert.equal(deniedImport.status, 401);
  await deniedImport.text();
  console.log('Runtime smoke passed: 13 API modules, protected base import, telemetry, market and logout.');
} finally {
  child.kill();
  await childDone;
  await storage.close();
  redis.closeAllConnections();
  await new Promise((resolve) => redis.close(resolve));
}
