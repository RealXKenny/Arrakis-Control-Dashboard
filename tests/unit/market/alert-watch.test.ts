import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dash.example' }),
}));

import type { Watch } from '../../../src/features/market/planner';
import { planMarketAlerts, type WatchDmState } from '../../../src/features/market/server/alert-watch';

const NOW = Date.parse('2026-12-08T12:00:00Z');
const USER = '123456789012345678';
const watch = (patch: Partial<Watch> = {}): Watch => ({
  id: '0b8f7a3e-6a55-4b1e-9d2f-1f1c1f1c1f1c',
  templateId: 'SpiceMelange',
  name: 'Spice Melange',
  grade: null,
  below: '100',
  above: null,
  cooldownMinutes: 60,
  ...patch,
});
const prices = (lowest: string | null) => new Map([['spicemelange:*', lowest]]);
const plan = (lowest: string | null, state = new Map<string, WatchDmState>(), now = NOW, watches = [watch()]) =>
  planMarketAlerts(USER, watches, prices(lowest), state, now);

describe('market price alert DMs', () => {
  it('sends one DM when the lowest price crosses the low threshold, with values for the bot', () => {
    const { items, next } = plan('90');
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      kind: 'market-price',
      delivery: { mode: 'dm', channelId: null },
      recipients: [USER],
      url: 'https://dash.example/market/planner',
      market: { item: 'Spice Melange', grade: null, condition: 'below', lowest: '90', threshold: '100' },
    });
    expect(items[0].id).not.toContain(USER);
    expect(next.get(watch().id)).toEqual({ condition: 'below', notifiedAt: new Date(NOW).toISOString() });
  });

  it('stays quiet while the price stays across the threshold, and alerts again after it recovers', () => {
    const first = plan('90');
    const later = NOW + 3 * 3_600_000;
    expect(plan('80', first.next, later).items).toEqual([]);
    const recovered = plan('150', first.next, later);
    expect(recovered.items).toEqual([]);
    expect(plan('95', recovered.next, later + 60_000).items).toHaveLength(1);
  });

  it('keeps the cooldown even when the price flickers back across', () => {
    const first = plan('90');
    const within = plan('150', first.next, NOW + 5 * 60_000);
    expect(plan('90', within.next, NOW + 10 * 60_000).items).toEqual([]);
  });

  it('never alerts on an unknown reading and keeps the last known state', () => {
    const first = plan('90');
    const unknown = plan(null, first.next, NOW + 3 * 3_600_000);
    expect(unknown.items).toEqual([]);
    expect(unknown.next.get(watch().id)?.condition).toBe('below');
    expect(plan(null).items).toEqual([]);
  });

  it('alerts on the high threshold and skips watches without thresholds', () => {
    const high = watch({ below: null, above: '500', grade: 3 });
    const { items } = plan(null, new Map(), NOW, [high]);
    expect(items).toEqual([]);
    const crossed = planMarketAlerts(USER, [high], new Map([['spicemelange:3', '600']]), new Map(), NOW);
    expect(crossed.items[0].market).toMatchObject({ condition: 'above', grade: 3, threshold: '500' });
    expect(crossed.items[0].title).toContain('grade 3');
    expect(plan('1', new Map(), NOW, [watch({ below: null, above: null })]).items).toEqual([]);
  });
});
