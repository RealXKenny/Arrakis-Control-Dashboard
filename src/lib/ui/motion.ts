/**
 * Reduced motion (#174). Motion is reduced when the device asks for it (`prefers-reduced-motion: reduce`) or when the
 * member chose "Reduce motion" in the Appearance studio, which the root layout writes as `data-motion="reduce"` on
 * <html>. Every script-driven animation (canvas, requestAnimationFrame loops, smooth scrolling, WAAPI) must ask here
 * rather than reading the media query itself, so the member's choice is respected everywhere. CSS animations are
 * covered by the matching rules in `styles/globals.css`. Browser-safe; on the server nothing animates, so it says yes.
 */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  if (document.documentElement.dataset.motion === 'reduce') return true;
  return window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;
}

/** `smooth` unless motion is reduced; for `scrollTo`/`scrollIntoView`. */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}

/**
 * Call `listener` whenever the answer may have changed: the device setting flips, or the member's choice is saved
 * (the studio dispatches `arrakis:motion` after changing `data-motion`). Returns the unsubscribe function.
 */
export function onReducedMotionChange(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const media = window.matchMedia?.(REDUCED_MOTION_QUERY);
  media?.addEventListener?.('change', listener);
  window.addEventListener(MOTION_EVENT, listener);
  return () => {
    media?.removeEventListener?.('change', listener);
    window.removeEventListener(MOTION_EVENT, listener);
  };
}

export const MOTION_EVENT = 'arrakis:motion';
