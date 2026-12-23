import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL' }) }));

import {
  classifyContainer,
  classifyMap,
  classifyOverall,
  dayBar,
  lastDays,
  overallState,
  uptimeOver,
  confirmedEvents,
  withoutBlips,
  withoutRestart,
  RESTART_ALLOWANCE_MINUTES,
} from '../../../src/features/server-status/model';
import { botComponents, gameComponents, liveMapComponent } from '../../../src/features/server-status/server/checks';

const status = {
  schemaVersion: 1,
  data: {
    summary: { overall: 'WARMING', title: 'Arrakis' },
    containers: [
      { name: 'dune-postgres', status: 'Up 3 hours (healthy)' },
      { name: 'dune-rmq-game', status: 'Up 3 hours' },
      { name: 'dune-rmq-admin', status: 'stopped' },
      { name: 'dune-text-router', status: 'Up 2 hours' },
      { name: 'dune-director', status: 'Up 2 hours (unhealthy)' },
    ],
    listeners: [
      { name: 'Postgres localhost', port: 5432, protocol: 'TCP', status: 'OK' },
      { name: 'RabbitMQ game', port: 5672, protocol: 'TCP', status: 'OK' },
      { name: 'TextRouter', port: 7777, protocol: 'TCP', status: 'FAIL' },
      { name: 'Director', port: 7778, protocol: 'TCP', status: 'OK' },
    ],
    gameServers: [
      { map: 'Survival_1', status: 'READY', uptime: '2h' },
      { map: 'DeepDesert_1', status: 'WARMING', uptime: '1m' },
    ],
    fls: { directorHeartbeat: 'OK', populationDeclaration: 'WAIT' },
  },
};

it('reads every game service from the Console status', () => {
  const byId = Object.fromEntries(gameComponents(status).map((component) => [component.id, component]));
  expect(byId['game-server'].state).toBe('degraded');
  expect(byId.maps).toMatchObject({ state: 'degraded', note: '1/2' });
  expect(byId.maps.parts).toHaveLength(2);
  expect(byId.database.state).toBe('operational');
  expect(byId.rabbitmq.state).toBe('down');
  expect(byId['text-router']).toMatchObject({ state: 'down', detail: 'Running, but not accepting connections.' });
  expect(byId.director.state).toBe('degraded');
  expect(byId.gateway.state).toBe('unknown');
  expect(byId.funcom.state).toBe('degraded');
});

it('classifies Console and Docker wording', () => {
  expect(classifyOverall('READY').state).toBe('operational');
  expect(classifyOverall('ISSUE').state).toBe('degraded');
  expect(classifyOverall('STOPPED').state).toBe('down');
  expect(classifyOverall(undefined).state).toBe('unknown');
  expect(classifyMap('NOT RUNNING')).toBe('down');
  expect(classifyContainer('Up 1 minute (health: starting)')).toBe('degraded');
  expect(classifyContainer('missing')).toBe('down');
  expect(overallState(['operational', 'off', 'degraded'])).toBe('degraded');
  expect(overallState(['off'])).toBe('unknown');
});

it('judges the live map feed by its sources and age', () => {
  const now = Date.parse('2026-12-08T03:00:00Z');
  const fresh = { ok: true, ms: 40, value: { t: now / 1000 - 5, sources: [{ ready: true }, { ready: false }] } };
  expect(liveMapComponent(fresh, now)).toMatchObject({ state: 'operational', note: '1/2' });
  expect(liveMapComponent({ ...fresh, value: { t: now - 600_000, sources: [{ ready: true }] } }, now).state).toBe(
    'degraded',
  );
  expect(liveMapComponent({ ok: false, ms: 1, error: new Error('x') }, now).state).toBe('down');
});

it('turns the bot check-in into bot, database, chat bridge and music rows', () => {
  const now = Date.parse('2026-12-08T03:00:00Z');
  const heartbeat = {
    version: '2.0.23',
    intervalSeconds: 60,
    startedAt: '2026-12-08T01:00:00Z',
    gateway: { ready: true, pingMs: 40 },
    database: { configured: true, healthy: false },
    chatBridge: { configured: true, connected: true },
    music: { configured: false, connected: false },
    receivedAt: now - 30_000,
  };
  expect(botComponents(heartbeat, true, now).map((row) => row.state)).toEqual([
    'operational',
    'down',
    'operational',
    'off',
  ]);
  expect(botComponents(heartbeat, true, now + 10 * 60_000)[0].state).toBe('down');
  expect(botComponents(null, true, now)[0].state).toBe('unknown');
  expect(botComponents(heartbeat, false, now)[0].detail).toContain('BOT_API_TOKEN');
});

it('builds daily bars and weighted uptime', () => {
  const days = lastDays(Date.parse('2026-12-08T12:00:00Z'), 3);
  expect(days).toEqual(['2026-12-06', '2026-12-07', '2026-12-08']);
  const bars = [
    dayBar(days[0], undefined),
    dayBar(days[1], { operational: 1430, down: 10 }),
    dayBar(days[2], { operational: 700, degraded: 20 }),
  ];
  expect(bars.map((bar) => bar.state)).toEqual(['none', 'down', 'degraded']);
  expect(uptimeOver(bars, 3)).toBeCloseTo(1 - 10 / 2160);
  expect(uptimeOver([bars[0]], 1)).toBeNull();
});

it('the daily restart does not count against a game service day', () => {
  const restart = dayBar('2026-12-23', withoutRestart({ operational: 1430, down: 5, degraded: 8 }));
  expect(restart).toMatchObject({ state: 'operational', uptime: 1, down: 0, degraded: 0 });
  const outage = dayBar('2026-12-23', withoutRestart({ operational: 1380, down: 60 }));
  expect(outage).toMatchObject({ state: 'down', down: 60 - RESTART_ALLOWANCE_MINUTES });
});

describe('unconfirmed outages', () => {
  it('counts five minutes or fewer as up and more in full', () => {
    expect(withoutBlips({ operational: 100, down: 5, degraded: 3 })).toMatchObject({ operational: 108, down: 0 });
    expect(withoutBlips({ operational: 100, down: 6 })).toMatchObject({ operational: 100, down: 6 });
  });

  it('leaves a fault that cleared quickly out of the change list', () => {
    const event = (at: number, from: 'operational' | 'down', to: 'operational' | 'down') =>
      ({ at, id: 'redis', name: 'Redis', from, to, detail: '' }) as const;
    const events = [
      event(3_000_000, 'down', 'operational'),
      event(2_000_000, 'operational', 'down'),
      event(1_120_000, 'down', 'operational'),
      event(1_000_000, 'operational', 'down'),
    ];
    expect(confirmedEvents([...events]).map((e) => e.at)).toEqual([3_000_000, 2_000_000]);
  });
});
