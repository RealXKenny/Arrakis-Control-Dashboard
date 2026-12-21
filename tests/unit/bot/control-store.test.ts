import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => new Map<string, string>());
const redis = vi.hoisted(() => ({
  get: vi.fn(async (key: string) => (store.has(key) ? JSON.parse(store.get(key)!) : null)),
  set: vi.fn(async (key: string, value: unknown) => {
    store.set(key, typeof value === 'string' ? value : JSON.stringify(value));
    return 'OK';
  }),
  // Mirrors the Lua scripts in JavaScript: compare-and-set, and the job queue's enqueue / hand-out / finish.
  eval: vi.fn(async (script: string, [key]: string[], args: Array<string | number>) => {
    const list = () => (store.has(key) ? (JSON.parse(store.get(key)!) as Array<Record<string, unknown>>) : []);
    if (script.includes('table.insert(list, cjson.decode')) {
      const items = list();
      if (items.filter((item) => item.status === 'queued').length >= Number(args[1])) return 0;
      items.push(JSON.parse(String(args[0])));
      while (items.length > Number(args[2])) items.shift();
      store.set(key, JSON.stringify(items));
      return 1;
    }
    if (script.includes("item.status = 'sent'")) {
      const items = list();
      const out: unknown[] = [];
      for (const item of items)
        if (item.status === 'queued' && out.length < Number(args[1])) {
          item.status = 'sent';
          item.sentAt = Number(args[0]);
          out.push({ id: item.id, type: item.type, params: item.params });
        }
      if (out.length) store.set(key, JSON.stringify(items));
      return JSON.stringify(out);
    }
    if (script.includes('result.ok')) {
      const items = list();
      const results = JSON.parse(String(args[1])) as Array<{ id: string; ok: boolean; message: string }>;
      for (const item of items)
        for (const result of results)
          if (item.id === result.id && item.status === 'sent') {
            item.status = result.ok ? 'done' : 'failed';
            item.result = result.message;
            item.finishedAt = Number(args[0]);
          }
      store.set(key, JSON.stringify(items));
      return 1;
    }
    const current = store.has(key) ? (JSON.parse(store.get(key)!).revision as number) : 0;
    if (current !== Number(args[0])) return 0;
    store.set(key, String(args[1]));
    return 1;
  }),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => redis }));
import {
  finishBotActions,
  handOutBotActions,
  queueBotAction,
  readBotActions,
  readBotControlReport,
  readBotGuild,
  readBotSettings,
  readBotSwitches,
  saveBotControlReport,
  saveBotGuild,
  setBotModulePaused,
  setBotSetting,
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
    expect(paused).toEqual({
      revision: 1,
      paused: ['leveling'],
      pausedAt: { leveling: 5 },
      updatedAt: 5,
      updatedBy: ACTOR,
    });
    await setBotModulePaused({ module: 'chatbot', paused: true, expectedRevision: 1, actor: ACTOR, now: 6 });
    expect(await readBotSwitches()).toMatchObject({
      paused: ['chatbot', 'leveling'],
      pausedAt: { chatbot: 6, leveling: 5 },
    });
    await setBotModulePaused({ module: 'leveling', paused: false, expectedRevision: 2, actor: ACTOR, now: 7 });
    const resumed = await readBotSwitches();
    expect(resumed).toMatchObject({ revision: 3, paused: ['chatbot'], pausedAt: { chatbot: 6 } });
    expect(resumed.pausedAt).not.toHaveProperty('leveling');
  });

  it('keeps the first pause time and dates older switches by their last change', async () => {
    // Switches saved before per-module times existed.
    store.set(
      'arrakis:bot-control:v1:switches',
      JSON.stringify({ revision: 4, paused: ['honeypot'], updatedAt: 40, updatedBy: ACTOR }),
    );
    await setBotModulePaused({ module: 'leveling', paused: true, expectedRevision: 4, actor: ACTOR, now: 50 });
    await setBotModulePaused({ module: 'leveling', paused: true, expectedRevision: 5, actor: ACTOR, now: 60 });
    expect((await readBotSwitches()).pausedAt).toEqual({ honeypot: 40, leveling: 50 });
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
      settings: null,
      receivedAt: 42,
    });
  });

  it('hands each job to the bot once and records its answer', async () => {
    const job = await queueBotAction({
      type: 'refresh-panel',
      params: { label: 'music panel' },
      summary: 'music panel',
      actor: ACTOR,
      now: 1,
    });
    expect(await handOutBotActions(2)).toEqual([
      { id: job.id, type: 'refresh-panel', params: { label: 'music panel' } },
    ]);
    // A second ask (or a restarted bot) never gets the same job again.
    expect(await handOutBotActions(3)).toEqual([]);
    await finishBotActions([{ id: job.id, ok: true, message: 'Updated.' }], 4);
    await finishBotActions([{ id: job.id, ok: false, message: 'late duplicate' }], 5);
    expect(await readBotActions()).toEqual([
      expect.objectContaining({ id: job.id, status: 'done', result: 'Updated.', sentAt: 2, finishedAt: 4 }),
    ]);
  });

  it('refuses an eleventh waiting job', async () => {
    for (let i = 0; i < 10; i += 1)
      await queueBotAction({ type: 'refresh-all-panels', params: {}, summary: 'Every panel', actor: ACTOR });
    await expect(
      queueBotAction({ type: 'refresh-all-panels', params: {}, summary: 'Every panel', actor: ACTOR }),
    ).rejects.toMatchObject({ code: 'TOO_MANY_JOBS' });
    expect(await handOutBotActions()).toHaveLength(5);
  });

  it('sets and clears channel overrides with a revision check', async () => {
    await setBotSetting({
      key: 'WELCOME_CHANNEL_ID',
      value: '300000000000000001',
      expectedRevision: 0,
      actor: ACTOR,
      now: 9,
    });
    expect(await readBotSettings()).toEqual({
      revision: 1,
      values: { WELCOME_CHANNEL_ID: '300000000000000001' },
      updatedAt: 9,
      updatedBy: ACTOR,
    });
    await expect(
      setBotSetting({ key: 'WELCOME_CHANNEL_ID', value: null, expectedRevision: 0, actor: ACTOR }),
    ).rejects.toMatchObject({ code: 'STATE_CONFLICT' });
    await setBotSetting({ key: 'WELCOME_CHANNEL_ID', value: null, expectedRevision: 1, actor: ACTOR });
    expect((await readBotSettings()).values).toEqual({});
  });

  it('reads a damaged settings record as no overrides', async () => {
    store.set('arrakis:bot-control:v1:settings', JSON.stringify({ revision: 3, values: { DISCORD_TOKEN: 'x' } }));
    expect(await readBotSettings()).toMatchObject({ revision: 0, values: {} });
  });

  it('keeps the bot server directory', async () => {
    const guild = {
      guildId: '200000000000000000',
      channels: [{ id: '300000000000000001', name: 'news', type: 'text' as const, parentId: null, position: 0 }],
      roles: [{ id: '400000000000000001', name: 'Raiders', color: 0, position: 1, managed: false, elevated: false }],
      panels: ['music panel'],
      settings: [
        { key: 'WELCOME_CHANNEL_ID', kind: 'channel' as const, group: 'Welcome', label: 'Welcome', value: null },
      ],
    };
    await saveBotGuild(guild, 7);
    expect(await readBotGuild()).toEqual({ ...guild, receivedAt: 7 });
  });
});
