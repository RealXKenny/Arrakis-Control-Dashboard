// Release smoke test (roadmap d160): SMOKE_URL=https://staging.example.com node scripts/maintenance/smoke.mjs
// Opens a few public and signed-out pages and fails on any server error or unreachable page. Read-only.
/* global console, process, fetch, AbortSignal, URL */
const base = process.env.SMOKE_URL;
if (!base) {
  console.error('Set SMOKE_URL to the site to check.');
  process.exit(2);
}
const paths = ['/', '/status', '/roadmap', '/changelog'];
let failures = 0;
for (const path of paths) {
  const started = Date.now();
  try {
    const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(20_000) });
    const bad = response.status >= 500 || response.status === 404;
    if (bad) failures++;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${response.status} ${path} ${Date.now() - started} ms`);
  } catch (error) {
    failures++;
    console.log(`FAIL --- ${path} ${error instanceof Error ? error.message : 'request failed'}`);
  }
}
if (failures) process.exit(1);
