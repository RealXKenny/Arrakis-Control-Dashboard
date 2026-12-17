/**
 * Inbox search and filters (#181), kept free of zod and server code so the Inbox page can run them in the browser on
 * every keystroke.
 *
 * Filters combine: an alert is shown only when it matches the search text, the type, the category, read or unread,
 * and "urgent only" at the same time. "Mark all as read" acts on exactly the list these filters produce, so a member
 * can narrow the inbox first and then clear just that part of it.
 */
import type { InboxAlert, InboxCategory } from './model';

/** The kinds of alert members think in. Each groups one or more source categories; "mentions" is about the reader. */
export const inboxTypes = ['upkeep', 'market', 'events', 'staff', 'account', 'mentions'] as const;
export type InboxType = (typeof inboxTypes)[number];

export const inboxTypeNames: Record<InboxType, string> = {
  upkeep: 'Upkeep',
  market: 'Market',
  events: 'Events',
  staff: 'Staff',
  account: 'Account',
  mentions: 'Mentions',
};

/**
 * Which source categories each type covers. Every category belongs to exactly one type (a test checks this), so the
 * types split the inbox with nothing left over. "Staff" is what the server team runs or answers: restarts, player
 * assistance, roadmap replies and watchlist logins (#171). "Mentions" is not a category; it is every alert flagged as being about you.
 */
export const TYPE_CATEGORIES: Record<Exclude<InboxType, 'mentions'>, readonly InboxCategory[]> = {
  upkeep: ['assets', 'supply'],
  market: ['market', 'marketplace'],
  events: ['events', 'operations'],
  staff: ['maintenance', 'assistance', 'roadmap', 'watchlist'],
  // New sign-ins on your account (#139).
  account: ['account'],
};

export const readFilters = ['all', 'unread', 'read'] as const;
export type InboxReadFilter = (typeof readFilters)[number];

export type InboxFilters = {
  /** Free text; every word must appear somewhere in the alert. */
  query: string;
  type: InboxType | 'all';
  category: InboxCategory | 'all';
  read: InboxReadFilter;
  urgent: boolean;
};

export const SEARCH_MAX_LENGTH = 200;

/** Lower case, accents removed and spaces collapsed, so "Réservoir" matches "reservoir". */
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLocaleLowerCase('en')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The search words, deduplicated, at most 200 characters of input. */
export function searchTerms(query: string): string[] {
  return [...new Set(normalizeSearch(query.slice(0, SEARCH_MAX_LENGTH)).split(' ').filter(Boolean))];
}

export function matchesType(alert: Pick<InboxAlert, 'category' | 'mention'>, type: InboxType | 'all'): boolean {
  if (type === 'all') return true;
  if (type === 'mentions') return alert.mention === true;
  return TYPE_CATEGORIES[type].includes(alert.category);
}

/**
 * The reader's own read markers, by opaque alert id. An alert counts as read once the member marked it read or
 * reviewed (`seenAt`); dismissing or snoozing alone does not read it.
 */
export type ReadMarkers = ReadonlyArray<{ id: string; seenAt?: string | null }>;

export function isRead(alert: Pick<InboxAlert, 'id'>, states: ReadMarkers): boolean {
  return states.some((state) => state.id === alert.id && Boolean(state.seenAt));
}

/**
 * The alerts that pass every filter, in their original order.
 *
 * @param labels Extra searchable text per alert (the translated category and type names), so a member can search
 * in their own language as well as the alert's text.
 */
export function filterAlerts<T extends InboxAlert>(
  alerts: readonly T[],
  filters: InboxFilters,
  states: ReadMarkers,
  labels: (alert: T) => string = () => '',
): T[] {
  const terms = searchTerms(filters.query);
  return alerts.filter((alert) => {
    if (filters.category !== 'all' && alert.category !== filters.category) return false;
    if (!matchesType(alert, filters.type)) return false;
    if (filters.urgent && alert.priority !== 'urgent') return false;
    if (filters.read !== 'all' && isRead(alert, states) !== (filters.read === 'read')) return false;
    if (!terms.length) return true;
    const haystack = normalizeSearch(`${alert.title} ${alert.detail} ${alert.action} ${labels(alert)}`);
    return terms.every((term) => haystack.includes(term));
  });
}

/** The ids "Mark all as read" sends: the shown alerts that are still unread, at most 120 (the inbox's own cap). */
export function unreadIds(alerts: readonly InboxAlert[], states: ReadMarkers): string[] {
  return alerts
    .filter((alert) => !isRead(alert, states))
    .map((alert) => alert.id)
    .slice(0, 120);
}
