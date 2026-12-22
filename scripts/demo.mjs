/**
 * Demo Mode (`npm run demo`): the built dashboard against a fake game server and an in-memory store, signed in as a
 * made-up owner. Nothing leaves this computer and nothing is kept: stop it and start it again to reset.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sampleEvents, sampleWorld } from './demo/sample-data.mjs';
import { demoEnvironment, DEMO_ORIGIN, DEMO_PORT } from './demo/settings.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fileKeys = readdirSync(root)
  .filter((name) => name.startsWith('.env') && name !== '.env.example')
  .flatMap((name) => [...readFileSync(join(root, name), 'utf8').matchAll(/^\s*(?:export\s+)?([A-Z_0-9]+)\s*=/gm)])
  .map((match) => match[1]);
const env = demoEnvironment(process.env, fileKeys);

if (process.argv.includes('--build') || !existsSync(join(root, '.next', 'BUILD_ID'))) {
  console.log('Building the dashboard (a few minutes)...');
  const built = spawnSync(process.execPath, [join(root, 'node_modules/next/dist/bin/next'), 'build'], {
    cwd: root,
    env,
    stdio: 'inherit',
  });
  if (built.status !== 0) process.exit(built.status ?? 1);
}

const guard = pathToFileURL(join(root, 'scripts/demo/loopback-only.mjs')).href;
const server = spawn(process.execPath, [join(root, 'tests/helpers/browser-server.mjs')], {
  cwd: root,
  env: { ...env, NODE_OPTIONS: `--import ${guard}` },
  stdio: 'inherit',
});

/** The sign-in: this local front adds the made-up session to each request. The dashboard itself has no demo sign-in. */
const cookie = 'dashboard_session=browser-member-session; __Host-dashboard_session=browser-member-session';
const front = createServer((incoming, outgoing) => {
  const forward = request(
    {
      host: '127.0.0.1',
      port: 3100,
      method: incoming.method,
      path: incoming.url,
      headers: { ...incoming.headers, cookie: [cookie, incoming.headers.cookie].filter(Boolean).join('; ') },
    },
    (reply) => {
      outgoing.writeHead(reply.statusCode ?? 502, reply.headers);
      reply.pipe(outgoing);
    },
  );
  forward.on('error', () => {
    if (!outgoing.headersSent) outgoing.writeHead(502, { 'Content-Type': 'text/plain' });
    outgoing.end('Demo Mode is still starting. Reload in a few seconds.');
  });
  incoming.pipe(forward);
});

async function loadSamples() {
  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      await fetch('http://127.0.0.1:3101/__fixture/shared', { method: 'POST', body: JSON.stringify(sampleWorld()) });
      for (const event of sampleEvents())
        await fetch('http://127.0.0.1:3101/__fixture/event', { method: 'POST', body: JSON.stringify(event) });
      await fetch('http://127.0.0.1:3100/api/health');
      return true;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  return false;
}

front.listen(DEMO_PORT, '127.0.0.1', async () => {
  if (await loadSamples()) console.log(`\nDemo Mode is ready: ${DEMO_ORIGIN}\nPress Ctrl+C to stop.`);
});

const stop = () => {
  front.close();
  server.kill();
};
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
server.once('exit', (code) => {
  front.close();
  process.exitCode = code ?? 0;
});
