import { describe, expect, it } from 'vitest';
import { OUTAGE_BOARD_MAX_AGE_MS, outageFrom, parseOutage } from '../../../src/features/server-status/outage';

const now = Date.parse('2027-04-10T12:00:00Z');
const board = (consoleState: string, gameState = 'operational', checkedAt = now - 30_000) => ({
  checkedAt,
  components: [
    { id: 'console-api', state: consoleState },
    { id: 'game-server', state: gameState },
  ],
});
const closed = { open: false, since: null };

describe('outageFrom (#177)', () => {
  it('shows no banner while everything answered', () => {
    expect(
      outageFrom({ board: board('operational'), consoleChangedAt: null, gameChangedAt: null, breaker: closed, now }),
    ).toEqual({ kind: null, since: null, lastGoodAt: null, checkedAt: now });
  });

  it('reports the Console down from the worker board, with the time it last answered', () => {
    const state = outageFrom({
      board: board('down'),
      consoleChangedAt: now - 5 * 60_000,
      gameChangedAt: null,
      breaker: closed,
      now,
    });
    expect(state).toMatchObject({ kind: 'console', since: now - 5 * 60_000, lastGoodAt: now - 5 * 60_000 });
  });

  it('reports the Console down from this process breaker before the next status check', () => {
    const state = outageFrom({
      board: board('operational'),
      consoleChangedAt: null,
      gameChangedAt: null,
      breaker: { open: true, since: now - 40_000 },
      now,
    });
    expect(state).toMatchObject({ kind: 'console', since: now - 40_000 });
  });

  it('uses the earliest start when both sources report the outage', () => {
    const state = outageFrom({
      board: board('down'),
      consoleChangedAt: now - 120_000,
      gameChangedAt: null,
      breaker: { open: true, since: now - 300_000 },
      now,
    });
    expect(state.since).toBe(now - 300_000);
  });

  it('reports the game server down while the Console still answers', () => {
    const state = outageFrom({
      board: board('operational', 'down'),
      consoleChangedAt: null,
      gameChangedAt: now - 60_000,
      breaker: closed,
      now,
    });
    expect(state).toMatchObject({ kind: 'game', since: now - 60_000, lastGoodAt: null });
  });

  it('ignores a board too old to vouch for anything and never invents an outage from it', () => {
    const old = board('down', 'down', now - OUTAGE_BOARD_MAX_AGE_MS - 1);
    expect(outageFrom({ board: old, consoleChangedAt: null, gameChangedAt: null, breaker: closed, now }).kind).toBe(
      null,
    );
    expect(outageFrom({ board: null, consoleChangedAt: null, gameChangedAt: null, breaker: closed, now }).kind).toBe(
      null,
    );
  });

  it('does not treat a refused key (degraded) as unreachable', () => {
    expect(
      outageFrom({ board: board('degraded'), consoleChangedAt: null, gameChangedAt: null, breaker: closed, now }).kind,
    ).toBe(null);
  });
});

describe('parseOutage', () => {
  it('accepts the API answer and rejects anything unexpected', () => {
    expect(parseOutage({ ok: true, kind: 'console', since: 5, lastGoodAt: 5, checkedAt: 9 })).toEqual({
      kind: 'console',
      since: 5,
      lastGoodAt: 5,
      checkedAt: 9,
    });
    expect(parseOutage({ kind: null, since: null, lastGoodAt: null, checkedAt: 1 })?.kind).toBe(null);
    expect(parseOutage({ kind: 'everything', checkedAt: 1 })).toBe(null);
    expect(parseOutage({ kind: 'game' })).toBe(null);
    expect(parseOutage('down')).toBe(null);
    expect(parseOutage({ kind: 'game', since: -4, lastGoodAt: 'x', checkedAt: 1 })).toMatchObject({
      since: null,
      lastGoodAt: null,
    });
  });
});
