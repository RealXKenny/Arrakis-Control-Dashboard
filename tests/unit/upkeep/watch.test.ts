import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dash.example' }),
}));

import type { CareBase } from '../../../src/features/upkeep/care';
import { emptyUpkeep } from '../../../src/features/upkeep/model';
import { planUpkeepAlerts, snapshotIsCurrent } from '../../../src/features/upkeep/server/watch';

const NOW = Date.parse('2026-12-08T12:00:00Z');
const USER = '123456789012345678';
const base = (patch: Partial<CareBase> = {}): CareBase => ({
  id: '11',
  name: 'Home',
  owned: true,
  water: { percent: 50, text: '500 / 1,000' },
  generatorSeconds: 72 * 3600,
  ...patch,
});
const plan = (bases: CareBase[], state = new Map<string, { since: number; urgent: boolean }>(), now = NOW) =>
  planUpkeepAlerts(USER, bases, emptyUpkeep(), state, now, new Date(now).toISOString());

describe('low-upkeep DMs', () => {
  it('sends nothing while water and generator are above the alert levels', () => {
    const { items, next } = plan([base()]);
    expect(items).toEqual([]);
    expect(next.size).toBe(0);
  });

  it('sends one DM per drop with structured values for the bot', () => {
    const { items, next } = plan([base({ water: { percent: 8, text: '80 / 1,000' }, generatorSeconds: 10 * 3600 })]);
    expect(items.map((item) => item.upkeep.resource).sort()).toEqual(['generator', 'water']);
    const water = items.find((item) => item.upkeep.resource === 'water')!;
    expect(water).toMatchObject({
      kind: 'upkeep-low',
      delivery: { mode: 'dm', channelId: null },
      recipients: [USER],
      url: 'https://dash.example/upkeep',
      upkeep: { base: 'Home', percent: 8, urgent: false, runsOutAt: null },
    });
    const generator = items.find((item) => item.upkeep.resource === 'generator')!;
    expect(generator.upkeep.runsOutAt).toBe(new Date(NOW + 10 * 3600 * 1000).toISOString());
    expect(next.size).toBe(2);

    // The next check with the same low reading repeats nothing.
    const again = plan([base({ water: { percent: 7, text: '' }, generatorSeconds: 9 * 3600 })], next, NOW + 1800_000);
    expect(again.items).toEqual([]);
  });

  it('sends one more DM when a low reading becomes urgent, then stays quiet', () => {
    const first = plan([base({ water: { percent: 8, text: '' } })]);
    const urgent = plan([base({ water: { percent: 0, text: '' } })], first.next, NOW + 1800_000);
    expect(urgent.items).toHaveLength(1);
    expect(urgent.items[0].upkeep.urgent).toBe(true);
    expect(urgent.items[0].id).not.toBe(first.items[0].id);
    expect(plan([base({ water: { percent: 0, text: '' } })], urgent.next, NOW + 3600_000).items).toEqual([]);
  });

  it('alerts again only after the reading recovered, and keeps state through unknown readings', () => {
    const first = plan([base({ water: { percent: 8, text: '' } })]);
    const unknown = plan([base({ water: { percent: null, text: '' } })], first.next, NOW + 1800_000);
    expect(unknown.items).toEqual([]);
    expect(unknown.next.has('11:water')).toBe(true);
    const recovered = plan([base()], unknown.next, NOW + 3600_000);
    expect(recovered.next.size).toBe(0);
    const dropped = plan([base({ water: { percent: 5, text: '' } })], recovered.next, NOW + 7200_000);
    expect(dropped.items).toHaveLength(1);
    expect(dropped.items[0].id).not.toBe(first.items[0].id);
  });

  it('uses a background reading only for the same character while it is recent', () => {
    const owner = { userId: USER, controller: '2', player: '1' };
    const snapshot = {
      observedAt: new Date(NOW - 10 * 60_000).toISOString(),
      controller: '2',
      player: '1',
      bases: [],
      limited: false,
      unsupported: 0,
    };
    expect(snapshotIsCurrent(snapshot, owner, NOW)).toBe(true);
    expect(snapshotIsCurrent({ ...snapshot, player: '9' }, owner, NOW)).toBe(false);
    expect(snapshotIsCurrent(snapshot, owner, NOW + 60 * 60_000)).toBe(false);
    expect(snapshotIsCurrent(null, owner, NOW)).toBe(false);
  });
});
