import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => new Map<string, string>());
const redis = vi.hoisted(() => ({
  get: vi.fn(async (key: string) => (store.has(key) ? JSON.parse(store.get(key)!) : null)),
  set: vi.fn(async (key: string, value: unknown) => {
    store.set(key, typeof value === 'string' ? value : JSON.stringify(value));
    return 'OK';
  }),
  // Mirrors the Lua compare-and-set: write only when the stored revision matches.
  eval: vi.fn(async (_script: string, [key]: string[], [expected, next]: Array<string | number>) => {
    const current = store.has(key) ? (JSON.parse(store.get(key)!).revision as number) : 0;
    if (current !== Number(expected)) return 0;
    store.set(key, String(next));
    return 1;
  }),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => redis }));
import {
  readBotControlReport,
  readBotSwitches,
  saveBotControlReport,
  setBotModulePaused,
} from '../../../src/features/bot/server/control-store';

const ACTOR = '100000000000000001';

describe('bot control store', () => {
  beforeEach(() => {
    store.clear();
    vi.clearAllMocks();
  });

  it('starts with nothing paused', async () => {
    expect(await readBotSwitches()).toEqual({ revision: 0, paused: [], updatedAt: null, updatedBy: null });
  });

  it('pauses and resumes a module, one revision per change', async () => {
    const paused = await setBotModulePaused({
      module: 'leveling',
      paused: true,
      expectedRevision: 0,
      actor: ACTOR,
      now: 5,
    });
    expect(paused).toEqual({ revision: 1, paused: ['leveling'], updatedAt: 5, updatedBy: ACTOR });
    await setBotModulePaused({ module: 'chatbot', paused: true, expectedRevision: 1, actor: ACTOR, now: 6 });
    expect((await readBotSwitches()).paused).toEqual(['chatbot', 'leveling']);
    await setBotModulePaused({ module: 'leveling', paused: false, expectedRevision: 2, actor: ACTOR, now: 7 });
    expect(await readBotSwitches()).toMatchObject({ revision: 3, paused: ['chatbot'] });
  });

  it('refuses a change made from a stale page', async () => {
    await setBotModulePaused({ module: 'leveling', paused: true, expectedRevision: 0, actor: ACTOR });
    await expect(
      setBotModulePaused({ module: 'chatbot', paused: true, expectedRevision: 0, actor: ACTOR }),
    ).rejects.toMatchObject({ code: 'STATE_CONFLICT' });
    expect((await readBotSwitches()).paused).toEqual(['leveling']);
  });

  it('treats a damaged record as nothing paused', async () => {
    store.set('arrakis:bot-control:v1:switches', JSON.stringify({ revision: 'x', paused: ['all'] }));
    expect((await readBotSwitches()).paused).toEqual([]);
  });

  it('keeps only known modules from the bot report', async () => {
    await saveBotControlReport(
      {
        version: '2.0.31',
        appliedRevision: 1,
        modules: [
          { id: 'chatbot', configured: true, running: true },
          { id: 'future-module', configured: true, running: true },
        ],
      },
      42,
    );
    expect(await readBotControlReport()).toEqual({
      version: '2.0.31',
      appliedRevision: 1,
      modules: [{ id: 'chatbot', configured: true, running: true }],
      receivedAt: 42,
    });
  });
});
