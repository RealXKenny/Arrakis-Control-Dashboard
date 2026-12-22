/**
 * The releases newer than the last one this browser saw (#320), from a newest-first list. None on a first visit or
 * when the saved version is no longer listed, so nobody is told that everything is new.
 */
export function releasedSince(versions: readonly string[], seen: string | null): string[] {
  const index = seen ? versions.indexOf(seen) : -1;
  return index > 0 ? versions.slice(0, index) : [];
}
