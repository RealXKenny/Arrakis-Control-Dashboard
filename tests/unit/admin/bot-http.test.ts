import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../src/lib/errors';
import type { BotGuildDirectory } from '../../../src/features/bot/control';

const gate = vi.hoisted(() => vi.fn());
const stepUp = vi.hoisted(() => vi.fn());
vi.mock('../../../src/features/admin/server/authorization', () => ({
  requireAdminApi: gate,
  requireAdminPageApi: (_page: string, ...args: unknown[]) => gate(...args),
}));
vi.mock('../../../src/features/admin/server/step-up', () => ({ requireStepUp: stepUp }));
vi.mock('../../../src/lib/security/audit', () => ({
  recordAudit: vi.fn().mockResolvedValue(undefined),
  readAuditEvents: vi.fn(),
}));
vi.mock('../../../src/features/server-status/server/bot-heartbeat', () => ({ readBotHeartbeat: vi.fn() }));
vi.mock('../../../src/features/bot/server/bot-stats-store', () => ({
  readBotStats: vi.fn(() => Promise.resolve(null)),
}));
vi.mock('../../../src/features/bot/server/control-store', async (original) => ({
  SETTING_KEY: (await original<typeof import('../../../src/features/bot/server/control-store')>()).SETTING_KEY,
  SETTING_VALUE: (await original<typeof import('../../../src/features/bot/server/control-store')>()).SETTING_VALUE,
  readBotSwitches: vi.fn(),
  readBotControlReport: vi.fn(),
  readBotGuild: vi.fn(),
  readBotActions: vi.fn(),
  readBotSettings: vi.fn(),
  queueBotAction: vi.fn(),
  setBotModulePaused: vi.fn(),
  setBotSetting: vi.fn(),
}));
vi.mock('../../../src/features/bot/server/settings-history', () => ({
  recordSettingsChange: vi.fn(),
  readSettingsHistory: vi.fn(),
  findSettingsChange: vi.fn(),
}));
vi.mock('../../../src/features/bot/server/scheduled-announcements', () => ({
  scheduleAnnouncement: vi.fn(),
  cancelScheduledAnnouncement: vi.fn(),
  readScheduledAnnouncements: vi.fn(),
}));
import { getAdminBot, postAdminBot } from '../../../src/features/admin/server/bot-http';
import {
  cancelScheduledAnnouncement,
  readScheduledAnnouncements,
  scheduleAnnouncement,
} from '../../../src/features/bot/server/scheduled-announcements';
import {
  findSettingsChange,
  readSettingsHistory,
  recordSettingsChange,
} from '../../../src/features/bot/server/settings-history';
import { readAuditEvents, recordAudit } from '../../../src/lib/security/audit';
import { readBotHeartbeat } from '../../../src/features/server-status/server/bot-heartbeat';
import { readBotStats } from '../../../src/features/bot/server/bot-stats-store';
import {
  queueBotAction,
  readBotActions,
  readBotControlReport,
  readBotGuild,
  readBotSettings,
  readBotSwitches,
  setBotModulePaused,
  setBotSetting,
} from '../../../src/features/bot/server/control-store';

const ADMIN = { session: { user: { id: '100000000000000001' } }, sessionId: 's1', level: 'admin' };
const GUILD: BotGuildDirectory = {
  guildId: '200000000000000000',
  channels: [
    { id: '300000000000000001', name: 'news', type: 'announcement', parentId: null, position: 0 },
    { id: '300000000000000002', name: 'Lounge', type: 'voice', parentId: null, position: 1 },
    { id: '300000000000000003', name: 'Tickets', type: 'category', parentId: null, position: 2 },
  ],
  roles: [
    { id: '200000000000000000', name: '@everyone', color: 0, position: 0, managed: false, elevated: false },
    { id: '400000000000000001', name: 'Raiders', color: 0, position: 2, managed: false, elevated: false },
    { id: '400000000000000002', name: 'Arrakis Bot', color: 0, position: 3, managed: true, elevated: false },
    { id: '400000000000000003', name: 'Moderators', color: 0, position: 4, managed: false, elevated: true },
  ],
  panels: ['music panel'],
  settings: [
    { key: 'WELCOME_CHANNEL_ID', kind: 'channel', group: 'Welcome', label: 'Welcome channel', value: null },
    { key: 'TICKET_CATEGORY_ID', kind: 'category', group: 'Tickets', label: 'Ticket category', value: null },
    { key: 'VERIFIED_ROLE_ID', kind: 'role', group: 'Roles', label: 'Verified role', value: null },
    { key: 'CHATBOT_CHANNEL_IDS', kind: 'channels', group: 'Chatbot', label: 'Chatbot channels', value: null },
  ],
  receivedAt: 1,
};
const post = (body: unknown) =>
  new Request('http://localhost/api/v2/admin/bot', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('admin bot page API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    gate.mockResolvedValue(ADMIN);
    stepUp.mockResolvedValue(undefined);
    vi.mocked(readBotSwitches).mockResolvedValue({ revision: 2, paused: [], updatedAt: null, updatedBy: null });
    vi.mocked(readBotControlReport).mockResolvedValue(null);
    vi.mocked(readBotGuild).mockResolvedValue(GUILD);
    vi.mocked(readBotActions).mockResolvedValue([]);
    vi.mocked(readBotSettings).mockResolvedValue({ revision: 0, values: {}, updatedAt: null, updatedBy: null });
    vi.mocked(readBotHeartbeat).mockRejectedValue(new Error('redis down'));
    vi.mocked(readAuditEvents).mockResolvedValue([]);
    vi.mocked(readSettingsHistory).mockResolvedValue([]);
    vi.mocked(readScheduledAnnouncements).mockResolvedValue([]);
    vi.mocked(scheduleAnnouncement).mockImplementation(
      async (input) => ({ id: '00000000-0000-4000-8000-00000000000a', status: 'scheduled', ...input }) as never,
    );
    vi.mocked(cancelScheduledAnnouncement).mockResolvedValue(undefined);
    vi.mocked(setBotModulePaused).mockResolvedValue(undefined as never);
    vi.mocked(setBotSetting).mockResolvedValue(undefined as never);
    vi.mocked(recordSettingsChange).mockImplementation(
      async (input) =>
        ({
          id: '00000000-0000-4000-8000-000000000001',
          at: 1,
          undoOf: null,
          ...input,
        }) as never,
    );
  });

  it('lists module pauses and resumes from the audit log, skipping entries it cannot read', async () => {
    vi.mocked(readAuditEvents).mockResolvedValue([
      {
        id: 'a2',
        at: '2026-12-14T10:05:00.000Z',
        event: 'admin.bot_module',
        outcome: 'success',
        actor: '100000000000000001',
        data: { module: 'chatbot', paused: false },
      },
      { id: 'a1', at: '2026-12-14T10:00:00.000Z', event: 'admin.bot_module', outcome: 'success', data: {} },
      {
        id: 'a0',
        at: '2026-12-14T09:00:00.000Z',
        event: 'admin.bot_module',
        outcome: 'success',
        data: { module: 'honeypot', paused: true },
      },
    ]);
    const body = await (await getAdminBot()).json();
    expect(readAuditEvents).toHaveBeenCalledWith('admin.bot_module', 50);
    expect(body.pauseHistory).toEqual([
      { at: Date.parse('2026-12-14T10:05:00Z'), module: 'chatbot', paused: false, actor: '100000000000000001' },
      { at: Date.parse('2026-12-14T09:00:00Z'), module: 'honeypot', paused: true, actor: null },
    ]);
  });

  it('shows an empty pause history when the audit log cannot be read', async () => {
    vi.mocked(readAuditEvents).mockRejectedValue(new Error('redis down'));
    expect((await (await getAdminBot()).json()).pauseHistory).toEqual([]);
  });

  it('reads the switches, report, directory and heartbeat for administrators', async () => {
    const body = await (await getAdminBot()).json();
    expect(gate).toHaveBeenCalledWith();
    expect(body).toMatchObject({
      switches: { revision: 2, paused: [] },
      report: null,
      heartbeat: null,
      guild: { panels: ['music panel'] },
      canRestart: false,
    });
  });

  it('adds the command usage from the stats feed (#142) and stays empty when it cannot be read', async () => {
    expect((await (await getAdminBot()).json()).commandUsage).toBeNull();
    const usage = { days: 30, since: null, total: 3, used: [{ name: 'help', uses: 3 }], unused: ['poll create'] };
    vi.mocked(readBotStats).mockResolvedValueOnce({ commandUsage: usage, receivedAt: 5 } as never);
    expect((await (await getAdminBot()).json()).commandUsage).toEqual({ ...usage, receivedAt: 5 });
    vi.mocked(readBotStats).mockRejectedValueOnce(new Error('redis down'));
    expect((await (await getAdminBot()).json()).commandUsage).toBeNull();
  });

  it('needs the step-up before a change, then saves and audits it', async () => {
    await postAdminBot(post({ action: 'module', module: 'chatbot', paused: true, revision: 2 }));
    expect(gate).toHaveBeenCalledWith(expect.any(Request), 20);
    expect(stepUp).toHaveBeenCalledWith(ADMIN.session, 's1');
    expect(setBotModulePaused).toHaveBeenCalledWith({
      module: 'chatbot',
      paused: true,
      expectedRevision: 2,
      actor: ADMIN.session.user.id,
    });
    expect(recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'admin.bot_module',
        outcome: 'success',
        data: { module: 'chatbot', paused: true },
      }),
    );
  });

  it('changes nothing without the step-up', async () => {
    stepUp.mockRejectedValue(new AppError('Verify first.', 403, 'STEP_UP_VERIFY_CODE', true));
    await expect(postAdminBot(post({ action: 'refresh-all-panels' }))).rejects.toThrow('Verify first.');
    expect(queueBotAction).not.toHaveBeenCalled();
  });

  it('refuses unknown actions, modules and extra fields', async () => {
    await expect(postAdminBot(post({ module: 'chatbot', paused: true, revision: 2 }))).rejects.toThrow();
    await expect(
      postAdminBot(post({ action: 'module', module: 'everything', paused: true, revision: 2 })),
    ).rejects.toThrow();
    await expect(postAdminBot(post({ action: 'refresh-all-panels', extra: 1 }))).rejects.toThrow();
    await expect(postAdminBot(post({ action: 'delete-guild' }))).rejects.toThrow();
    expect(setBotModulePaused).not.toHaveBeenCalled();
    expect(queueBotAction).not.toHaveBeenCalled();
  });

  it('queues a refresh only for a panel the bot reported', async () => {
    await postAdminBot(post({ action: 'refresh-panel', label: 'music panel' }));
    expect(queueBotAction).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'refresh-panel', params: { label: 'music panel' } }),
    );
    await expect(postAdminBot(post({ action: 'refresh-panel', label: 'nope' }))).rejects.toMatchObject({
      code: 'UNKNOWN_PANEL',
    });
    expect(recordAudit).toHaveBeenLastCalledWith(
      expect.objectContaining({ event: 'admin.bot_refresh_panel', outcome: 'failure' }),
    );
  });

  it('refuses jobs that need the directory before the bot sent one', async () => {
    vi.mocked(readBotGuild).mockResolvedValue(null);
    await expect(postAdminBot(post({ action: 'refresh-panel', label: 'music panel' }))).rejects.toMatchObject({
      code: 'BOT_DIRECTORY_MISSING',
    });
  });

  it('sends announcements only to text channels and never pings @everyone or bot roles', async () => {
    const base = { action: 'announce', channelId: '300000000000000001', title: 'Wipe', body: 'Tuesday.' };
    await postAdminBot(post({ ...base, roleId: '400000000000000001' }));
    expect(queueBotAction).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'announce',
        params: { channelId: '300000000000000001', title: 'Wipe', body: 'Tuesday.', roleId: '400000000000000001' },
      }),
    );
    await expect(postAdminBot(post({ ...base, channelId: '300000000000000002', roleId: null }))).rejects.toMatchObject({
      code: 'UNKNOWN_CHANNEL',
    });
    await expect(postAdminBot(post({ ...base, roleId: '200000000000000000' }))).rejects.toMatchObject({
      code: 'UNKNOWN_ROLE',
    });
    await expect(postAdminBot(post({ ...base, roleId: '400000000000000002' }))).rejects.toMatchObject({
      code: 'UNKNOWN_ROLE',
    });
    expect(queueBotAction).toHaveBeenCalledTimes(1);
  });

  it('passes link buttons to the bot as one JSON param and refuses anything but https links', async () => {
    const base = {
      action: 'announce',
      channelId: '300000000000000001',
      title: 'Roadmap',
      body: 'Ideas?',
      roleId: null,
    };
    const buttons = [{ label: 'Submit your ideas', url: 'https://github.com/example/repo/issues' }];
    await postAdminBot(post({ ...base, buttons }));
    expect(queueBotAction).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'announce',
        params: { channelId: '300000000000000001', title: 'Roadmap', body: 'Ideas?', buttons: JSON.stringify(buttons) },
      }),
    );
    // No buttons sends no param, so the job looks exactly like one from an older page.
    await postAdminBot(post({ ...base, buttons: [] }));
    expect(vi.mocked(queueBotAction).mock.calls[1]?.[0].params).not.toHaveProperty('buttons');
    for (const url of [
      'http://example.com',
      'javascript:alert(1)',
      'discord://-/channels/1',
      'https://user:pass@example.com',
      'example.com',
      `https://example.com/${'a'.repeat(512)}`,
    ]) {
      await expect(postAdminBot(post({ ...base, buttons: [{ label: 'Go', url }] }))).rejects.toMatchObject({
        code: 'INVALID_REQUEST',
      });
    }
    await expect(
      postAdminBot(post({ ...base, buttons: [{ label: ' ', url: 'https://example.com' }] })),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    await expect(
      postAdminBot(post({ ...base, buttons: Array.from({ length: 6 }, () => buttons[0]) })),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    // Labels share the message's 3,500 characters (Discord counts them toward the card's text).
    await expect(
      postAdminBot(
        post({ ...base, body: 'B'.repeat(3490), buttons: [{ label: 'Eleven char', url: 'https://example.com' }] }),
      ),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    expect(queueBotAction).toHaveBeenCalledTimes(2);
  });

  it('sends translate off only when staff untick the Translate button, and counts its label when on', async () => {
    const base = { action: 'announce', channelId: '300000000000000001', title: 'Wipe', body: 'Tuesday.', roleId: null };
    await postAdminBot(post({ ...base, translate: true }));
    await postAdminBot(post(base));
    await postAdminBot(post({ ...base, translate: false }));
    const params = vi.mocked(queueBotAction).mock.calls.map((call) => call[0].params);
    expect(params[0]).not.toHaveProperty('translate');
    expect(params[1]).not.toHaveProperty('translate');
    expect(params[2]).toMatchObject({ translate: 'off' });
    // The Translate label (33 characters) shares the message's 3,500 characters while the button is on.
    const long = { ...base, body: 'B'.repeat(3480) };
    await expect(postAdminBot(post(long))).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    await postAdminBot(post({ ...long, translate: false }));
    await expect(postAdminBot(post({ ...base, translate: 'yes' }))).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    expect(queueBotAction).toHaveBeenCalledTimes(4);
  });

  it('saves setting overrides that match the setting kind, and clears them with null', async () => {
    await postAdminBot(
      post({ action: 'setting', key: 'TICKET_CATEGORY_ID', value: '300000000000000003', revision: 0 }),
    );
    await postAdminBot(post({ action: 'setting', key: 'VERIFIED_ROLE_ID', value: null, revision: 1 }));
    expect(setBotSetting).toHaveBeenNthCalledWith(1, {
      key: 'TICKET_CATEGORY_ID',
      value: '300000000000000003',
      expectedRevision: 0,
      actor: ADMIN.session.user.id,
    });
    expect(setBotSetting).toHaveBeenNthCalledWith(2, expect.objectContaining({ key: 'VERIFIED_ROLE_ID', value: null }));
    await expect(
      postAdminBot(post({ action: 'setting', key: 'WELCOME_CHANNEL_ID', value: '300000000000000003', revision: 2 })),
    ).rejects.toMatchObject({ code: 'UNKNOWN_TARGET' });
    // A role setting never points at a role with moderation or admin power (members could be handed it).
    await expect(
      postAdminBot(post({ action: 'setting', key: 'VERIFIED_ROLE_ID', value: '400000000000000003', revision: 2 })),
    ).rejects.toMatchObject({ code: 'UNKNOWN_TARGET' });
    await expect(
      postAdminBot(post({ action: 'setting', key: 'OTHER_CHANNEL_ID', value: '300000000000000001', revision: 2 })),
    ).rejects.toMatchObject({ code: 'UNKNOWN_SETTING' });
    await expect(
      postAdminBot(post({ action: 'setting', key: 'DISCORD_TOKEN', value: '300000000000000001', revision: 2 })),
    ).rejects.toThrow();
    expect(setBotSetting).toHaveBeenCalledTimes(2);
  });

  it('saves a list of distinct channels for a list setting, and only there (#57)', async () => {
    await postAdminBot(
      post({
        action: 'setting',
        key: 'CHATBOT_CHANNEL_IDS',
        value: '300000000000000002,300000000000000001',
        revision: 0,
      }),
    );
    expect(setBotSetting).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'CHATBOT_CHANNEL_IDS', value: '300000000000000002,300000000000000001' }),
    );
    for (const value of [
      '300000000000000001,300000000000000001',
      '300000000000000001,300000000000000003',
      '300000000000000001,300000000000000009',
      '300000000000000001, 300000000000000002',
    ])
      await expect(
        postAdminBot(post({ action: 'setting', key: 'CHATBOT_CHANNEL_IDS', value, revision: 1 })),
        value,
      ).rejects.toBeDefined();
    // A single-id setting never takes a list.
    await expect(
      postAdminBot(
        post({
          action: 'setting',
          key: 'WELCOME_CHANNEL_ID',
          value: '300000000000000001,300000000000000002',
          revision: 1,
        }),
      ),
    ).rejects.toMatchObject({ code: 'UNKNOWN_TARGET' });
    expect(setBotSetting).toHaveBeenCalledTimes(1);
  });

  it('lets only an owner restart the bot', async () => {
    await expect(postAdminBot(post({ action: 'restart' }))).rejects.toMatchObject({ code: 'OWNER_REQUIRED' });
    expect(queueBotAction).not.toHaveBeenCalled();
    gate.mockResolvedValue({ ...ADMIN, level: 'owner' });
    const body = await (await postAdminBot(post({ action: 'restart' }))).json();
    expect(queueBotAction).toHaveBeenCalledWith(expect.objectContaining({ type: 'restart' }));
    expect(body.canRestart).toBe(true);
  });

  it('audits a refused change as a failure', async () => {
    vi.mocked(setBotModulePaused).mockRejectedValue(new AppError('changed', 409, 'STATE_CONFLICT', true));
    await expect(
      postAdminBot(post({ action: 'module', module: 'honeypot', paused: true, revision: 1 })),
    ).rejects.toThrow('changed');
    expect(recordAudit).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'failure' }));
  });
  it('records each saved setting and module change with its old and new value (#153)', async () => {
    vi.mocked(readBotSettings).mockResolvedValue({
      revision: 4,
      values: { WELCOME_CHANNEL_ID: '300000000000000001' },
      updatedAt: null,
      updatedBy: null,
    });
    await postAdminBot(post({ action: 'setting', key: 'WELCOME_CHANNEL_ID', value: null, revision: 4 }));
    expect(recordSettingsChange).toHaveBeenLastCalledWith({
      kind: 'setting',
      target: 'WELCOME_CHANNEL_ID',
      before: '300000000000000001',
      after: null,
      actor: '100000000000000001',
    });
    await postAdminBot(post({ action: 'module', module: 'chatbot', paused: true, revision: 2 }));
    expect(recordSettingsChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ kind: 'module', target: 'chatbot', before: 'running', after: 'paused' }),
    );
    // Pausing a module that is already paused changed nothing, so it adds nothing to the history.
    vi.mocked(recordSettingsChange).mockClear();
    vi.mocked(readBotSwitches).mockResolvedValue({
      revision: 3,
      paused: ['chatbot'],
      updatedAt: null,
      updatedBy: null,
    });
    await postAdminBot(post({ action: 'module', module: 'chatbot', paused: true, revision: 3 }));
    expect(recordSettingsChange).not.toHaveBeenCalled();
  });

  it('reports a change whose history entry could not be written instead of hiding it', async () => {
    vi.mocked(recordSettingsChange).mockRejectedValue(new Error('redis down'));
    const response = await postAdminBot(post({ action: 'module', module: 'chatbot', paused: true, revision: 2 })).catch(
      (error: AppError) => error,
    );
    expect(response).toBeInstanceOf(AppError);
    expect((response as AppError).code).toBe('HISTORY_WRITE_FAILED');
    expect(setBotModulePaused).toHaveBeenCalled();
  });

  it('undoes a change by applying its old value as a new, linked change (#153)', async () => {
    const id = '00000000-0000-4000-8000-0000000000aa';
    vi.mocked(findSettingsChange).mockResolvedValue({
      id,
      at: 1,
      actor: '100000000000000009',
      kind: 'setting',
      target: 'VERIFIED_ROLE_ID',
      before: '400000000000000001',
      after: null,
      undoOf: null,
    });
    await postAdminBot(post({ action: 'undo', id }));
    expect(setBotSetting).toHaveBeenCalledWith({
      key: 'VERIFIED_ROLE_ID',
      value: '400000000000000001',
      expectedRevision: 0,
      actor: '100000000000000001',
    });
    expect(recordSettingsChange).toHaveBeenLastCalledWith({
      kind: 'setting',
      target: 'VERIFIED_ROLE_ID',
      before: null,
      after: '400000000000000001',
      actor: '100000000000000001',
      undoOf: id,
    });
    expect(recordAudit).toHaveBeenLastCalledWith(
      expect.objectContaining({
        event: 'admin.bot_undo',
        outcome: 'success',
        data: expect.objectContaining({ undid: id }),
      }),
    );
  });

  it('undoes a module pause by resuming it with the current revision', async () => {
    const id = '00000000-0000-4000-8000-0000000000bb';
    vi.mocked(readBotSwitches).mockResolvedValue({
      revision: 7,
      paused: ['honeypot'],
      updatedAt: null,
      updatedBy: null,
    });
    vi.mocked(findSettingsChange).mockResolvedValue({
      id,
      at: 1,
      actor: '100000000000000001',
      kind: 'module',
      target: 'honeypot',
      before: 'running',
      after: 'paused',
      undoOf: null,
    });
    await postAdminBot(post({ action: 'undo', id }));
    expect(setBotModulePaused).toHaveBeenCalledWith({
      module: 'honeypot',
      paused: false,
      expectedRevision: 7,
      actor: '100000000000000001',
    });
  });

  it('refuses to undo a change that was changed again since, or whose old target is gone', async () => {
    const id = '00000000-0000-4000-8000-0000000000cc';
    vi.mocked(findSettingsChange).mockResolvedValue({
      id,
      at: 1,
      actor: '100000000000000001',
      kind: 'setting',
      target: 'WELCOME_CHANNEL_ID',
      before: null,
      after: '300000000000000001',
      undoOf: null,
    });
    // Someone else cleared it since: undoing would throw their change away.
    const stale = await postAdminBot(post({ action: 'undo', id })).catch((error: AppError) => error);
    expect((stale as AppError).statusCode).toBe(409);
    expect(setBotSetting).not.toHaveBeenCalled();

    // The old value is a role with moderation power now: never put back.
    vi.mocked(findSettingsChange).mockResolvedValue({
      id,
      at: 1,
      actor: '100000000000000001',
      kind: 'setting',
      target: 'VERIFIED_ROLE_ID',
      before: '400000000000000003',
      after: null,
      undoOf: null,
    });
    const elevated = await postAdminBot(post({ action: 'undo', id })).catch((error: AppError) => error);
    expect((elevated as AppError).code).toBe('UNKNOWN_TARGET');
    expect(setBotSetting).not.toHaveBeenCalled();

    vi.mocked(findSettingsChange).mockResolvedValue(null);
    const gone = await postAdminBot(post({ action: 'undo', id })).catch((error: AppError) => error);
    expect((gone as AppError).statusCode).toBe(404);
  });

  it('serves the settings history with the page and an empty one when it cannot be read', async () => {
    vi.mocked(readSettingsHistory).mockResolvedValue([
      {
        id: '00000000-0000-4000-8000-0000000000dd',
        at: 5,
        actor: '100000000000000001',
        kind: 'module',
        target: 'chatbot',
        before: 'running',
        after: 'paused',
        undoOf: null,
      },
    ]);
    expect((await (await getAdminBot()).json()).settingsHistory).toHaveLength(1);
    vi.mocked(readSettingsHistory).mockRejectedValue(new Error('redis down'));
    expect((await (await getAdminBot()).json()).settingsHistory).toEqual([]);
  });

  it('schedules an announcement with the same params instead of queueing it, inside the allowed window (#152)', async () => {
    const base = { action: 'announce', channelId: '300000000000000001', title: 'Wipe', body: 'Tuesday.', roleId: null };
    const at = Date.now() + 3_600_000;
    await postAdminBot(post({ ...base, roleId: '400000000000000001', translate: false, postAt: at }));
    expect(queueBotAction).not.toHaveBeenCalled();
    expect(scheduleAnnouncement).toHaveBeenCalledWith(
      expect.objectContaining({
        postAt: at,
        summary: 'Wipe → #news',
        actor: ADMIN.session.user.id,
        params: {
          channelId: '300000000000000001',
          title: 'Wipe',
          body: 'Tuesday.',
          roleId: '400000000000000001',
          translate: 'off',
        },
      }),
    );
    expect(recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'admin.bot_announce',
        outcome: 'success',
        data: expect.objectContaining({ scheduled: '00000000-0000-4000-8000-00000000000a' }),
      }),
    );
    // Too soon, too far ahead, and the usual channel check all refuse before anything is saved.
    for (const postAt of [Date.now() + 10_000, Date.now() + 31 * 86_400_000])
      await expect(postAdminBot(post({ ...base, postAt }))).rejects.toMatchObject({ code: 'BAD_SCHEDULE_TIME' });
    await expect(postAdminBot(post({ ...base, channelId: '300000000000000002', postAt: at }))).rejects.toMatchObject({
      code: 'UNKNOWN_CHANNEL',
    });
    expect(scheduleAnnouncement).toHaveBeenCalledTimes(1);
    // null still means "send now".
    await postAdminBot(post({ ...base, postAt: null }));
    expect(queueBotAction).toHaveBeenCalledTimes(1);
  });

  it('cancels a scheduled announcement and lists the schedule with the page (#152)', async () => {
    await postAdminBot(post({ action: 'cancel-announcement', id: '00000000-0000-4000-8000-00000000000a' }));
    expect(cancelScheduledAnnouncement).toHaveBeenCalledWith('00000000-0000-4000-8000-00000000000a');
    await expect(postAdminBot(post({ action: 'cancel-announcement', id: 'nope' }))).rejects.toMatchObject({
      code: 'INVALID_REQUEST',
    });
    vi.mocked(cancelScheduledAnnouncement).mockRejectedValueOnce(
      new AppError('That announcement is no longer waiting.', 409, 'NOT_SCHEDULED', true),
    );
    await expect(
      postAdminBot(post({ action: 'cancel-announcement', id: '00000000-0000-4000-8000-00000000000b' })),
    ).rejects.toMatchObject({ code: 'NOT_SCHEDULED' });
    vi.mocked(readScheduledAnnouncements).mockResolvedValue([{ id: 'x' } as never]);
    expect((await (await getAdminBot()).json()).scheduledAnnouncements).toHaveLength(1);
    vi.mocked(readScheduledAnnouncements).mockRejectedValue(new Error('redis down'));
    expect((await (await getAdminBot()).json()).scheduledAnnouncements).toEqual([]);
  });
});
