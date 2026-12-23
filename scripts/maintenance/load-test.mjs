// Load test (roadmap d216): LOAD_URL=http://127.0.0.1:3000 LOAD_PATHS=/,/status node scripts/maintenance/load-test.mjs
// Many users at once for a short time; prints the slow points. Only local addresses unless LOAD_ALLOW_REMOTE=true.
/* global console, process, fetch, AbortSignal, URL */
const base = new URL(process.env.LOAD_URL ?? 'http://127.0.0.1:3000');
if (!['127.0.0.1', 'localhost'].includes(base.hostname) && process.env.LOAD_ALLOW_REMOTE !== 'true') {
  console.error('Load tests run against a local server. Set LOAD_ALLOW_REMOTE=true only for your own staging copy.');
  process.exit(2);
}
const paths = (process.env.LOAD_PATHS ?? '/,/status,/roadmap,/changelog').split(',');
const users = Math.min(Number(process.env.LOAD_USERS ?? 50), 500);
const seconds = Math.min(Number(process.env.LOAD_SECONDS ?? 20), 300);
const results = new Map(paths.map((path) => [path, { times: [], errors: 0 }]));
const end = Date.now() + seconds * 1000;

await Promise.all(
  Array.from({ length: users }, async (_, user) => {
    for (let turn = user; Date.now() < end; turn++) {
      const path = paths[turn % paths.length];
      const started = Date.now();
      try {
        const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(30_000) });
        await response.arrayBuffer();
        if (response.status >= 500) results.get(path).errors++;
        results.get(path).times.push(Date.now() - started);
      } catch {
        results.get(path).errors++;
      }
    }
  }),
);

console.log(`${users} users for ${seconds}s`);
for (const [path, { times, errors }] of results) {
  times.sort((a, b) => a - b);
  const at = (share) => times[Math.min(times.length - 1, Math.floor(times.length * share))] ?? 0;
  console.log(`${path}: ${times.length} requests, p50 ${at(0.5)} ms, p95 ${at(0.95)} ms, ${errors} errors`);
}
