const RECHECK_MS = [1_000, 2_500];

/**
 * Ref callback that reports an image which failed to load, however its failure lines up with hydration.
 *
 * A failed request (missing logo answered with 204, storage outage) fires the browser's `error` event once. On a
 * server-rendered page that event can land before React has hydrated the `<img>` and attached `onError`, which left a
 * broken-image icon instead of the fallback. Two cases are covered here:
 * - The image already failed when React attaches it: complete-but-zero-width is how a browser says "no pixels", so
 *   `onBroken` runs straight away.
 * - The image is still loading: a native one-shot `error` listener is added, so a failure is caught even if it lands
 *   in the window between this ref running and React's own `onError` handling taking effect. WebKit in CI hit that
 *   window on /guild, where the logo stayed broken. The listener goes away with the element; calling `onBroken` twice
 *   (from here and from `onError`) is harmless because callers only set a "missing" flag.
 * - WebKit can miss both: on 2026-12-17 the release-readiness spec still found the /guilds and /guild logos broken
 *   (complete, zero width) after this ref had run on a still-loading image, so no `error` event reached the listener.
 *   The still-loading case therefore also checks on `load` (an empty 204 answer can end as "loaded" with zero width)
 *   and asks `HTMLImageElement.decode()`, which settles whatever the event order: it rejects for an image that will
 *   never have pixels, and the rejection is only trusted once the element reports complete with zero width (decode
 *   also rejects for an element that was removed or replaced, which is not a failure).
 * - It still happened on 2026-12-23, so the element is also looked at again shortly after.
 */
export function detectBrokenImage(onBroken: () => void) {
  return (image: HTMLImageElement | null) => {
    if (!image) return;
    if (image.complete) {
      if (image.naturalWidth === 0) onBroken();
      return;
    }
    const broken = () => image.complete && image.naturalWidth === 0;
    image.addEventListener('error', () => onBroken(), { once: true });
    image.addEventListener('load', () => broken() && onBroken(), { once: true });
    image.decode?.().catch(() => broken() && onBroken());
    // Last resort for when every event above was missed: look again while the element is still on the page.
    for (const delay of RECHECK_MS) setTimeout(() => image.isConnected && broken() && onBroken(), delay);
  };
}
