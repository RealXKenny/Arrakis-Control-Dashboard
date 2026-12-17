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
 */
export function detectBrokenImage(onBroken: () => void) {
  return (image: HTMLImageElement | null) => {
    if (!image) return;
    if (image.complete) {
      if (image.naturalWidth === 0) onBroken();
      return;
    }
    image.addEventListener('error', () => onBroken(), { once: true });
  };
}
