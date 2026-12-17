/**
 * Browser-safe helpers for the installed app's offline view (#115).
 *
 * The service worker (`features/offline/service-worker.ts`) serves a saved page with `data-offline-copy="<ISO time>"`
 * on `<html>` when the network is unreachable. Code that would otherwise ask the server for a current reading checks
 * `isOfflineCopy()` first: a saved copy must never look like it is being kept current.
 */
export const OFFLINE_COPY_ATTRIBUTE = 'data-offline-copy';

/** The time the page on screen was saved, or null when it is a live page (or the time is unreadable). */
export function offlineCopySavedAt(
  root: { getAttribute(name: string): string | null } | null = globalRoot(),
): number | null {
  const value = root?.getAttribute(OFFLINE_COPY_ATTRIBUTE);
  if (value == null) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : 0;
}

/** Whether the page on screen is a saved offline copy rather than a live page. */
export function isOfflineCopy(root: { getAttribute(name: string): string | null } | null = globalRoot()): boolean {
  return offlineCopySavedAt(root) !== null;
}

function globalRoot() {
  return typeof document === 'undefined' ? null : document.documentElement;
}
