import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/server-config';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { loadServerConfig } from '../../src/features/server-config/server/load-server-config';

const config = vi.hoisted(() => ({ BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined }));
vi.mock('../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...config }) }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/features/server-config/server/load-server-config', () => ({ loadServerConfig: vi.fn() }));

async function call(authorization?: string, url = '/api/v1/bot/server-config') {
  const res = responseMock();
  await route({ method: 'GET', url, headers: { authorization } }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

const setting = {
  id: 'pvp_mode',
  label: 'PvP mode',
  description: 'Long help text the bot does not need.',
  category: 'Combat',
  value: 'Limited',
  defaultValue: 'Limited',
  changed: false,
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 29, retryAfter: 60 });
  vi.mocked(loadServerConfig).mockResolvedValue({
    server: [
      {
        ...setting,
        id: 'vehicle_max_per_player',
        label: 'Vehicles per player',
        value: '100',
        defaultValue: '10',
        changed: true,
      },
    ],
    gameplay: [setting],
    clientGame: '[/Script/DuneSandbox.BuildingSettings]\nm_MaxNumLandclaimSegments=9',
    clientEngine: null,
    fetchedAt: Date.parse('2026-12-08T16:00:00Z'),
  });
});

it('needs the bot token', async () => {
  expect((await call()).res.statusCode).toBe(401);
  expect(loadServerConfig).not.toHaveBeenCalled();
});

it('serves the live settings without descriptions and takes no parameters', async () => {
  const { res, body } = await call(`Bearer ${config.BOT_API_TOKEN}`);
  expect(res.statusCode).toBe(200);
  expect(body).toEqual({
    ok: true,
    apiVersion: '1',
    fetchedAt: '2026-12-08T16:00:00.000Z',
    server: [
      {
        id: 'vehicle_max_per_player',
        label: 'Vehicles per player',
        category: 'Combat',
        value: '100',
        defaultValue: '10',
        changed: true,
      },
    ],
    gameplay: [
      {
        id: 'pvp_mode',
        label: 'PvP mode',
        category: 'Combat',
        value: 'Limited',
        defaultValue: 'Limited',
        changed: false,
      },
    ],
    clientGame: '[/Script/DuneSandbox.BuildingSettings]\nm_MaxNumLandclaimSegments=9',
    clientEngine: null,
  });
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, '/api/v1/bot/server-config?x=1')).res.statusCode).toBe(400);
});

it('answers 503 when the Console cannot be read', async () => {
  vi.mocked(loadServerConfig).mockResolvedValue(null);
  const { res, body } = await call(`Bearer ${config.BOT_API_TOKEN}`);
  expect(res.statusCode).toBe(503);
  expect(body.code).toBe('SERVER_CONFIG_UNAVAILABLE');
});
