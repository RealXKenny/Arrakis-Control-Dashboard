import { describe, expect, it } from 'vitest';
import {
  filterAlerts,
  inboxTypes,
  isRead,
  matchesType,
  normalizeSearch,
  searchTerms,
  TYPE_CATEGORIES,
  unreadIds,
  type InboxFilters,
} from '../../../src/features/inbox/filters';
import { inboxCategories, type InboxAlert } from '../../../src/features/inbox/model';

const alert = (id: string, patch: Partial<InboxAlert> = {}): InboxAlert => ({
  id: id.repeat(64),
  category: 'assets',
  priority: 'attention',
  title: 'Sietch Tabr: check water',
  detail: 'Water is at or below 10% of reported capacity.',
  action: 'Inspect base',
  href: '/holdings',
  ...patch,
});
const none: InboxFilters = { query: '', type: 'all', category: 'all', read: 'all', urgent: false };

const water = alert('a', { priority: 'urgent' });
const market = alert('b', { category: 'market', title: 'Réservoir listing sold', detail: 'Your listing sold.' });
const event = alert('c', { category: 'events', title: 'Spice Run', detail: 'You are registered.', mention: true });
const restart = alert('d', { category: 'maintenance', title: 'Hagga Basin restart', detail: 'Scheduled.' });
const pledge = alert('e', {
  category: 'supply',
  title: 'Plastanium: your pledge',
  detail: 'You have an outstanding promise.',
  action: 'Open supply requests',
  mention: true,
});
const all = [water, market, event, restart, pledge];

describe('inbox types (#181)', () => {
  it('puts every source category in exactly one type', () => {
    const covered = Object.values(TYPE_CATEGORIES).flat();
    expect([...covered].sort()).toEqual([...inboxCategories].sort());
    expect(new Set(covered).size).toBe(covered.length);
    expect(inboxTypes).toEqual(['upkeep', 'market', 'events', 'staff', 'account', 'mentions']);
  });

  it('matches by category group, and mentions by the alert flag', () => {
    expect(matchesType(water, 'upkeep')).toBe(true);
    expect(matchesType(pledge, 'upkeep')).toBe(true);
    expect(matchesType(market, 'market')).toBe(true);
    expect(matchesType(restart, 'staff')).toBe(true);
    expect(matchesType(event, 'mentions')).toBe(true);
    expect(matchesType(water, 'mentions')).toBe(false);
    expect(matchesType({ category: 'events', mention: false }, 'mentions')).toBe(false);
    expect(matchesType(water, 'all')).toBe(true);
  });
});

describe('inbox search', () => {
  it('ignores case, accents and extra spaces', () => {
    expect(normalizeSearch('  Réservoir   SOLD ')).toBe('reservoir sold');
    expect(searchTerms('Spice  spice run')).toEqual(['spice', 'run']);
    expect(searchTerms('x'.repeat(500))[0]).toHaveLength(200);
  });

  it('needs every word somewhere in the title, detail, action or labels', () => {
    expect(filterAlerts(all, { ...none, query: 'reservoir' }, [])).toEqual([market]);
    expect(filterAlerts(all, { ...none, query: 'water inspect' }, [])).toEqual([water]);
    expect(filterAlerts(all, { ...none, query: 'water market' }, [])).toEqual([]);
    // Labels make translated category names searchable.
    expect(filterAlerts(all, { ...none, query: 'markt' }, [], (a) => (a.category === 'market' ? 'Markt' : ''))).toEqual(
      [market],
    );
    expect(filterAlerts(all, { ...none, query: '   ' }, [])).toEqual(all);
  });
});

describe('read state and combined filters', () => {
  const states = [
    { id: water.id, seenAt: '2027-04-01T00:00:00.000Z' },
    { id: market.id, seenAt: null },
  ];

  it('counts an alert as read only when it has a read time', () => {
    expect(isRead(water, states)).toBe(true);
    expect(isRead(market, states)).toBe(false);
    expect(isRead(event, states)).toBe(false);
  });

  it('combines search, type, category, read and urgent', () => {
    expect(filterAlerts(all, { ...none, read: 'read' }, states)).toEqual([water]);
    expect(filterAlerts(all, { ...none, read: 'unread' }, states)).toEqual([market, event, restart, pledge]);
    expect(filterAlerts(all, { ...none, type: 'mentions', read: 'unread' }, states)).toEqual([event, pledge]);
    expect(filterAlerts(all, { ...none, type: 'upkeep', urgent: true }, states)).toEqual([water]);
    expect(filterAlerts(all, { ...none, type: 'upkeep', category: 'supply' }, states)).toEqual([pledge]);
    expect(filterAlerts(all, { ...none, type: 'market', category: 'supply' }, states)).toEqual([]);
    expect(filterAlerts(all, { ...none, type: 'mentions', query: 'spice', read: 'unread' }, states)).toEqual([event]);
  });

  it('marks as read only the unread alerts of the filtered list, at most 120', () => {
    const shown = filterAlerts(all, { ...none, type: 'upkeep' }, states);
    expect(unreadIds(shown, states)).toEqual([pledge.id]);
    const many = Array.from({ length: 130 }, (_, index) => alert('f', { id: index.toString(16).padStart(64, '0') }));
    expect(unreadIds(many, [])).toHaveLength(120);
  });
});
