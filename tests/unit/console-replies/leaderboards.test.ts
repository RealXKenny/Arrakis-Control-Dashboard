import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL' }) }));

import { consoleReplay } from '../../helpers/console-replies';
import { crawlSolaris, crawlOnline } from '../../../src/features/solaris/server/leaderboard';
import { crawlHoldings } from '../../../src/features/holdings/server/leaderboard';
import { crawlFactionSplit } from '../../../src/features/factions/server/split';
import { crawlPlaytime } from '../../../src/features/playtime/server/leaderboard';
import { fetchCombat, parseCombat } from '../../../src/features/pvp/server/leaderboard';
import { crawlTerritory } from '../../../src/features/map/server/territory';
import {
  crawlPlayerDirectory,
  parseCombatTotals,
  parseDirectoryTotals,
} from '../../../src/features/weekly-races/server/race';
import { parseSolarisBalance } from '../../../src/features/casino/server/console-gateway';

/** The crawls are paced for the Console (#214); these tests check what they read, not when. */
const UNPACED = { minPerSecond: 1e6, maxPerSecond: 1e6, maxInFlight: 100 };

/**
 * Leaderboard readers against the example Console replies (#141). Each test runs the real crawl through
 * `consoleReplay`, so a Console change that the examples capture (a renamed field, a new wrapper) fails here.
 */
describe('Console examples: player directory and leaderboards', () => {
  it('Solaris board: directory, currency, carried coins, owned bases and base storage', async () => {
    const client = consoleReplay();
    const board = await crawlSolaris(client, null, { pace: UNPACED });
    expect(board.unreadable).toBe(0);
    expect(board.players).toBe(2);
    expect(board.rows.find((row) => row.id === '101')).toMatchObject({
      name: 'Arrakis Demo',
      bank: '12533085',
      coins: '2500',
      stored: '1500',
      balance: String(12533085 + 2500 + 1500),
    });
    expect(new Set(client.calls.map((call) => call.route))).toEqual(
      new Set([
        'GET /api/players',
        'GET /api/players/{id}/currency',
        'GET /api/players/{id}/solaris-coin',
        'GET /api/players/{id}/bases',
        'GET /api/bases/{id}/inventory',
      ]),
    );
    expect((await crawlOnline(consoleReplay(), UNPACED)).unreadable).toBe(0);
  });

  it('Ice and builders board: carried Processed Ice, owned bases and their pieces', async () => {
    const board = await crawlHoldings(consoleReplay(), UNPACED);
    expect(board.unreadable).toBe(0);
    expect(board.iceSupported).toBe(true);
    expect(board.basesSupported).toBe(true);
    expect(board.ice[0]).toMatchObject({ total: 40 + 25 });
    expect(board.builders[0]).toMatchObject({ pieces: 420, placeables: 35 });
  });

  it('Faction split: each character’s reputation', async () => {
    const split = await crawlFactionSplit(consoleReplay());
    expect(split).toMatchObject({ atreides: 2, harkonnen: 0, unknown: 0 });
  });

  it('Playtime board and weekly race totals: directory playtime columns', async () => {
    const board = await crawlPlaytime(consoleReplay());
    expect(board.entries[0]).toMatchObject({ rank: 1, name: 'Arrakis Demo', seconds: 360000 });
    const rows = await crawlPlayerDirectory(consoleReplay());
    expect(parseDirectoryTotals(rows).get('101')).toEqual({ name: 'Arrakis Demo', value: 360000 });
  });

  it('PvP board, race kills and the character page: combat history', async () => {
    const reply = await fetchCombat(consoleReplay());
    const board = parseCombat(reply);
    expect(board.supported).toBe(true);
    expect(board.entries[0]).toMatchObject({ rank: 1, name: 'Arrakis Demo', kills: 12, deaths: 3 });
    expect(board.recentKills).toHaveLength(1);
    expect(board.recordedSince).toBe(Date.parse('2026-11-01T00:00:00.000Z'));
    expect(parseCombatTotals(reply)?.get('201')).toEqual({ name: 'Arrakis Demo', value: 12 });
  });

  it('Territory: guild directory, rosters and owned base positions', async () => {
    const reading = await crawlTerritory(consoleReplay());
    expect(reading).toMatchObject({ guilds: 1, members: 2, unreadable: 0 });
    expect(JSON.stringify(reading.maps)).toContain('HaggaBasin');
  });

  it('Casino and bank: the Solari Credit balance', async () => {
    const reply = await consoleReplay().request('GET', '/api/players/101/currency');
    expect(parseSolarisBalance(reply)).toBe(12533085n);
  });
});
