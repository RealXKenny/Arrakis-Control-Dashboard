/** What members are looking for most (#296), browser-safe and pure. */
export type WantedItem = { templateId: string; name: string; members: number };

/** An item needs this many members before it is shown, so a single member's watchlist can't be read off the page. */
export const MIN_WANTED_MEMBERS = 3;
export const WANTED_SHOWN = 8;

type Wanted = { templateId: string; name: string };

/** Each member counts once per item, however many grades they watch. */
export function mostWanted(watchlists: ReadonlyArray<ReadonlyArray<Wanted>>): WantedItem[] {
  const items = new Map<string, WantedItem>();
  for (const list of watchlists) {
    const seen = new Set<string>();
    for (const watch of list) {
      const key = watch.templateId.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const item = items.get(key) ?? { templateId: watch.templateId, name: watch.name, members: 0 };
      item.members += 1;
      items.set(key, item);
    }
  }
  return [...items.values()]
    .filter((item) => item.members >= MIN_WANTED_MEMBERS)
    .sort((a, b) => b.members - a.members || a.name.localeCompare(b.name))
    .slice(0, WANTED_SHOWN);
}
