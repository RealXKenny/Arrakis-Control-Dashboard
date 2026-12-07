import { afterEach, expect, it, vi } from 'vitest';
const state = vi.hoisted(() => ({ request: vi.fn(), factions: vi.fn() }));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/server/cookies', () => ({ cookies: () => ({ get: () => undefined }) }));
vi.mock('../../../src/features/auth/server/session', () => ({ getSession: async () => null }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: state.request }) }));
vi.mock('../../../src/features/portal/server/population', () => ({ readPopulationHistory: async () => null }));
vi.mock('../../../src/features/factions/server/split', () => ({ peekFactionSplit: state.factions }));
import { readWorld } from '../../../src/features/portal/server/world';

afterEach(() => vi.useRealTimers());

const council = (term: number) => ({ term: { term_id: term }, tasks: [{ completed: false }] });

it('never serves a world reading that is minutes old on the first visit after a quiet spell', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  const start = Date.parse('2026-12-06T21:57:00Z');
  vi.setSystemTime(start);
  state.factions.mockResolvedValue(null);
  let term = 15;
  state.request.mockImplementation(async (_method: string, path: string) =>
    path === '/api/admin/landsraad' ? council(term) : null,
  );
  expect((await readWorld('HaggaBasin')).council?.term).toBe('15');

  // A minute later the 30-second snapshot is stale but recent: served at once while it refreshes.
  term = 16;
  vi.setSystemTime(start + 60_000);
  expect((await readWorld('HaggaBasin')).council?.term).toBe('15');
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect((await readWorld('HaggaBasin')).council?.term).toBe('16');

  // Hours later the old snapshot is not shown: the page waits for the new reading.
  term = 17;
  vi.setSystemTime(start + 7 * 3_600_000);
  expect((await readWorld('HaggaBasin')).council?.term).toBe('17');
});

it('reads the faction split at serve time, so it appears as soon as the first count lands', async () => {
  state.request.mockResolvedValue(null);
  state.factions.mockResolvedValueOnce(null);
  expect((await readWorld('DeepDesert')).factions).toBeNull();
  const split = { atreides: 12, harkonnen: 7, unaligned: 31, unknown: 0, truncated: false };
  state.factions.mockResolvedValue({ split, fetchedAt: Date.parse('2026-12-07T04:40:00Z') });
  expect(await readWorld('DeepDesert')).toMatchObject({ factions: split, factionsAt: '2026-12-07T04:40:00.000Z' });
});
