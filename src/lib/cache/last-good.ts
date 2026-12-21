import '../assert-server';

/** What a page shows when its fresh read failed: the last good reading and why the refresh failed. */
export type StaleReading = { savedAt: string; message: string };

type Kept<T> = { data: T; savedAt: number };

/**
 * The last successful reading per key, kept for a day, so a page whose Console read fails can still show what it
 * last saw (with an "as of" time and a Retry button) instead of a bare "unavailable" box. In memory and bounded:
 * a restart simply starts empty.
 */
export class LastGood<T> {
  private entries = new Map<string, Kept<T>>();
  constructor(private readonly options: { maxEntries?: number; maxAgeMs?: number } = {}) {}

  remember(key: string, data: T): void {
    this.entries.delete(key);
    this.entries.set(key, { data, savedAt: Date.now() });
    const max = this.options.maxEntries ?? 200;
    while (this.entries.size > max) this.entries.delete(this.entries.keys().next().value!);
  }

  recall(key: string): { data: T; savedAt: string } | null {
    const kept = this.entries.get(key);
    if (!kept) return null;
    if (Date.now() - kept.savedAt > (this.options.maxAgeMs ?? 24 * 60 * 60_000)) {
      this.entries.delete(key);
      return null;
    }
    return { data: kept.data, savedAt: new Date(kept.savedAt).toISOString() };
  }

  clear(): void {
    this.entries.clear();
  }
}
