/** Longest search the leaderboards accept; character names are far shorter. */
export const LEADERBOARD_QUERY_MAX = 40;

/** The `?q=` search from the page's search params: trimmed, capped, or empty. */
export function leaderboardQuery(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value.trim().slice(0, LEADERBOARD_QUERY_MAX) : '';
}

/** Case- and accent-insensitive match of a character name against a search. */
export function matchesPlayer(name: string | null, query: string): boolean {
  if (!query) return true;
  if (!name) return false;
  const fold = (value: string) => value.normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase('en-US');
  return fold(name).includes(fold(query));
}

/** The page's own link with the page number and search kept together. */
export function leaderboardHref(path: string, page: number, query: string): string {
  const params = new URLSearchParams();
  if (page > 0) params.set('page', String(page + 1));
  if (query) params.set('q', query);
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}
