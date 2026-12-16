/**
 * Where the browser tests reach the dashboard fixture server (`tests/helpers/browser-server.mjs`).
 *
 * By default that is plain HTTP on 127.0.0.1:3100. With `BROWSER_TLS=1` (CI's WebKit shards) the same server is also
 * fronted by a loopback HTTPS proxy on 3444, and the server's APP_URL, the Playwright base URL and every test origin
 * move there. WebKit needs this because it neither sends a `Cookie` extra header nor sends a Secure cookie over plain
 * HTTP, and the production build's session cookie is `__Host-dashboard_session`, which must be Secure. Chromium and
 * Firefox run either way.
 */
export const BROWSER_TLS = process.env.BROWSER_TLS === '1';

/** The dashboard's canonical origin in this run: use it wherever a test names the app's origin. */
export const APP_ORIGIN = BROWSER_TLS ? 'https://127.0.0.1:3444' : 'http://127.0.0.1:3100';
