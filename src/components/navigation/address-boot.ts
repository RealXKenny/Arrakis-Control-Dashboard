/**
 * Kenny (2.0.35): every dashboard page shows only the site root (`/`) in the browser's address bar.
 *
 * Pages keep their real addresses: the server, the proxy's sign-in checks and the App Router all still work with
 * `/vehicles`, `/guild?tab=operations` and so on, and old links still open the right page. Only what the browser
 * displays changes. This script runs in `<head>`, before Next.js starts, and:
 *
 * - wraps `history.pushState` and `history.replaceState`, so every address the router writes is stored in the history
 *   entry's state as `__arrakisPath` while the bar shows `/`;
 * - on Back and Forward, briefly puts the real address back before the router's own `popstate` listener reads it, so
 *   the router restores the right page;
 * - on a refresh (or returning to an entry from another site), reopens the page the entry was showing instead of the
 *   Portal.
 *
 * The first page load is left alone until the router writes its own entry, because the router reads the address to
 * hydrate. Read the real address in client code with `currentAddress()`, never `window.location`.
 */
export const ADDRESS_STATE_KEY = '__arrakisPath';

function boot(key: string) {
  try {
    const history = window.history;
    const nativePush = history.pushState;
    const nativeReplace = history.replaceState;
    const real = (state: unknown) => {
      const stored = state && typeof state === 'object' ? (state as Record<string, unknown>)[key] : null;
      return typeof stored === 'string' && stored.startsWith('/') && !stored.startsWith('//')
        ? stored
        : location.pathname + location.search + location.hash;
    };
    const shown = () => location.pathname + location.search + location.hash;

    // A refresh (or a return from another site) of a masked entry asks the server for `/`: reopen the page the entry
    // was really showing. Entering the site address again is a plain navigation that keeps the entry's state, so it
    // opens the Portal as usual.
    const restore = real(history.state);
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const returning = entry?.type === 'reload' || entry?.type === 'back_forward';
    if (returning && shown() === '/' && restore !== '/') {
      document.documentElement.style.visibility = 'hidden';
      location.replace(restore);
      return;
    }

    const write = (native: History['pushState'], state: unknown, unused: string, url?: string | URL | null) => {
      if (url == null || (state !== null && typeof state !== 'object')) return native.call(history, state, unused, url);
      const from = real(history.state);
      const target = new URL(String(url), location.origin + from);
      if (target.origin !== location.origin) return native.call(history, state, unused, url);
      const path = target.pathname + target.search + target.hash;
      const next: Record<string, unknown> = Object.assign({}, state);
      next[key] = path;
      // The router pushes only when the bar differs from the new address, and the bar always reads `/`, so a
      // navigation to the Portal itself arrives as a replace. Keep it as its own Back step.
      const push = native === nativeReplace && path === '/' && from !== '/' && next.__NA === true;
      return (push ? nativePush : native).call(history, next, unused, '/');
    };
    history.pushState = function (state, unused, url) {
      return write(nativePush, state, unused, url);
    };
    history.replaceState = function (state, unused, url) {
      return write(nativeReplace, state, unused, url);
    };

    // Back, Forward and a return from the back-forward cache: show the entry's real address for the router's own
    // listeners (registered after this one), then hide it again once they have read it.
    const reveal = (state: unknown) => {
      const path = real(state);
      if (path === shown()) return;
      nativeReplace.call(history, state, '', path);
      setTimeout(() => {
        if (shown() !== '/') write(nativeReplace, history.state, '', shown());
      }, 0);
    };
    window.addEventListener('popstate', (event) => reveal(event.state));
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) reveal(history.state);
    });
  } catch {
    /* Without history access the real addresses simply stay visible. */
  }
}

export function addressBootScript() {
  return `(${boot.toString()})(${JSON.stringify(ADDRESS_STATE_KEY)});`;
}

/** The page's real address (path, query and hash), even while the address bar shows `/`. */
export function currentAddress(): string {
  const stored: unknown = window.history.state?.[ADDRESS_STATE_KEY];
  return typeof stored === 'string' && stored.startsWith('/') && !stored.startsWith('//')
    ? stored
    : window.location.pathname + window.location.search + window.location.hash;
}
