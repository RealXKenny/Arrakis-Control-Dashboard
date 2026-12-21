import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/bases';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { getLinkedPlayer } from '../../src/features/player/server/linked-player';
import { loadPlayerBases } from '../../src/features/player/server/handler';
import { readUpkeepSnapshot, saveUpkeepSnapshot } from '../../src/features/upkeep/server/watch';
import { readWaterSamples } from '../../src/features/upkeep/server/water-samples';
import { waterEmptyAt } from '../../src/features/bot/server/bases';

const config = vi.hoisted(() => ({ BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined }));
vi.mock('../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dash.example', ...config }),
}));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: vi.fn() }));
vi.mock('../../src/features/player/server/handler', () => ({ loadPlayerBases: vi.fn() }));
vi.mock('../../src/features/portal/view-model', () => ({ buildPortalProfile: vi.fn(() => ({})) }));
vi.mock('../../src/features/upkeep/server/care-bases', () => ({
  careBases: vi.fn(() => ({
    bases: [{ id: '11', name: 'Home', owned: true, water: { percent: 40.4, text: '' }, generatorSeconds: 3600 }],
    limited: false,
    unsupported: 0,
  })),
}));
vi.mock('../../src/features/upkeep/server/store', () => ({ readUpkeep: vi.fn(async () => ({ bases: [] })) }));
vi.mock('../../src/features/upkeep/server/watch', () => ({
  readUpkeepSnapshot: vi.fn(),
  saveUpkeepSnapshot: vi.fn(async () => undefined),
  snapshotIsCurrent: vi.fn(() => false),
}));
vi.mock('../../src/features/upkeep/server/water-samples', () => ({
  readWaterSamples: vi.fn(async () => null),
  recordWaterSample: vi.fn(async () => true),
}));

const USER = '123456789012345678';
const GUILD = '223456789012345678';
async function call(query: string, authorization = `Bearer ${config.BOT_API_TOKEN}`) {
  const res = responseMock();
  await route({ method: 'GET', url: `/api/v1/bot/bases${query}`, headers: { authorization } }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 3, retryAfter: 60 });
  vi.mocked(readUpkeepSnapshot).mockResolvedValue(null);
  vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: true, pawnId: 7, controllerId: 8 } as never);
  vi.mocked(loadPlayerBases).mockResolvedValue({});
});

it('needs the bot token and a member and server id', async () => {
  expect((await call(`?userId=${USER}&guildId=${GUILD}`, 'Bearer wrong')).res.statusCode).toBe(401);
  expect((await call(`?userId=abc&guildId=${GUILD}`)).res.statusCode).toBe(400);
  expect((await call(`?userId=${USER}&guildId=${GUILD}&other=1`)).res.statusCode).toBe(400);
});

it("reads the member's own linked character and answers names and readings only", async () => {
  const { res, body } = await call(`?userId=${USER}&guildId=${GUILD}&roles=323456789012345678`);
  expect(res.statusCode).toBe(200);
  expect(getLinkedPlayer).toHaveBeenCalledWith(
    expect.objectContaining({ userId: USER, guildId: GUILD, roleIds: ['323456789012345678'] }),
    expect.anything(),
  );
  expect(loadPlayerBases).toHaveBeenCalledWith('7');
  expect(saveUpkeepSnapshot).toHaveBeenCalled();
  expect(body).toMatchObject({ ok: true, status: 'ok', source: 'live', url: 'https://dash.example/upkeep' });
  expect(body.bases).toEqual([
    expect.objectContaining({ name: 'Home', waterPercent: 40, waterEmptyAt: null, waterAlertPercent: 10 }),
  ]);
  expect(Date.parse(body.bases[0].generatorRunsOutAt) - Date.parse(body.observedAt)).toBe(3_600_000);
  expect(JSON.stringify(body)).not.toContain('"11"');
});

it('says when the member has no linked character, or when a member asks too often', async () => {
  vi.mocked(getLinkedPlayer).mockResolvedValueOnce({ linked: false } as never);
  expect((await call(`?userId=${USER}&guildId=${GUILD}`)).body).toMatchObject({ status: 'unlinked' });
  vi.mocked(checkRateLimit).mockResolvedValueOnce({ allowed: true, remaining: 1, retryAfter: 60 });
  vi.mocked(checkRateLimit).mockResolvedValueOnce({ allowed: false, remaining: 0, retryAfter: 30 });
  expect((await call(`?userId=${USER}&guildId=${GUILD}`)).res.statusCode).toBe(429);
});

it('estimates when the water runs dry from the observed rate of use', () => {
  const samples = [
    { t: '2026-12-08T10:00:00Z', percent: 50 },
    { t: '2026-12-08T12:00:00Z', percent: 40 },
  ];
  expect(waterEmptyAt(samples, { usagePerHour: 5 } as never)).toBe('2026-12-08T20:00:00.000Z');
  expect(waterEmptyAt(samples, { usagePerHour: null } as never)).toBeNull();
  expect(waterEmptyAt(null, null)).toBeNull();
  void readWaterSamples;
});
