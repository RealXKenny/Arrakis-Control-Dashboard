import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test' }) }));

import { characterStats, formatPlaytime } from '../../../src/features/player/character';
import { loadExtraStats } from '../../../src/features/player/server/handler';

describe('character stats', () => {
  it('reads the survival bars, Processed Ice, dungeon runs, combat and playtime', () => {
    const stats = characterStats({
      vitals: {
        currentHealth: 820,
        maxHealth: 1000,
        maxHealthEstimated: true,
        hydration: 50,
        maxHydration: 100,
        spiceAddictionLevel: 3,
        maxSpiceAddictionLevel: 100,
        heatExhaustion: 70,
        maxHeatExhaustion: 100,
        sunstroke: true,
        coldLevel: 40,
        maxColdLevel: 100,
        frostbiteStageName: 'Cold',
      },
      'processed-ice': { capabilities: { processedIce: true }, total: 12 },
      dungeons: { totalRuns: 7 },
      combat: { kills: 3, deaths: 2, kd: 1.5 },
      playtime: { seconds: 90_000 },
    });
    expect(stats).toMatchObject({
      health: { value: 820, max: 1000, estimated: true },
      heat: { value: 70, sunstroke: true },
      cold: { value: 40, stage: 'Cold' },
      processedIce: 12,
      dungeonRuns: 7,
      combat: { kills: 3, deaths: 2, kd: 1.5 },
      playtimeSeconds: 90_000,
    });
    expect(formatPlaytime(90_000)).toBe('1 d 1 h');
    expect(formatPlaytime(3_900)).toBe('1 h 5 min');
  });

  it('leaves out what the Console did not report instead of showing zero', () => {
    const stats = characterStats({
      vitals: { coldLevel: null },
      'processed-ice': { capabilities: { processedIce: false } },
    });
    expect(stats).toMatchObject({
      cold: { value: null, stage: null },
      processedIce: null,
      dungeonRuns: null,
      combat: null,
      playtimeSeconds: null,
    });
  });

  it('loads only this character’s combat row, dungeon total and playtime', async () => {
    const request = vi.fn(async (_method: string, route: string) => {
      if (route === '/api/players/11/dungeons')
        return { capabilities: { dungeons: true }, totalRuns: 4, runs: [{ completionId: 1 }] };
      if (route === '/api/players/combat')
        return { supported: true, leaderboard: [{ controllerId: '99', kills: 5, deaths: 1, kd: 5 }] };
      if (route === '/api/players')
        return {
          rows: [
            { actor_id: 12, total_playtime_seconds: 5 },
            { actor_id: 11, total_playtime_seconds: 3600 },
          ],
        };
      throw new Error(route);
    });
    const stats = await loadExtraStats('11', 99, 'Paul', { request });
    expect(stats).toEqual({
      dungeons: { totalRuns: 4 },
      combat: { kills: 5, deaths: 1, kd: 5, recordedSince: null },
      playtime: { seconds: 3600 },
    });
    expect(request).toHaveBeenCalledWith('GET', '/api/players/combat', {
      timeoutMs: 8000,
      retryRead: false,
      query: { controllerId: '99', leaderboardLimit: 10, killsLimit: 10 },
    });
  });

  it('reports no combat when the character has no recorded fights, and survives failed reads', async () => {
    const request = vi.fn(async (_method: string, route: string) => {
      if (route === '/api/players/combat') return { supported: true, leaderboard: [] };
      throw new Error('down');
    });
    expect(await loadExtraStats('11', 99, 'Paul', { request })).toEqual({
      dungeons: null,
      combat: { kills: 0, deaths: 0, kd: null, recordedSince: null },
      playtime: null,
    });
  });
});
