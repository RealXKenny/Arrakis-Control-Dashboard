import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { BotSettingsHistory } from '../../../src/features/admin/components/admin-bot-tabs';
import type { BotControlView, BotSettingsChange } from '../../../src/features/bot/control';

const change = (patch: Partial<BotSettingsChange>): BotSettingsChange => ({
  id: '00000000-0000-4000-8000-000000000001',
  at: Date.UTC(2027, 2, 8),
  actor: '100000000000000001',
  kind: 'setting',
  target: 'WELCOME_CHANNEL_ID',
  before: null,
  after: '300000000000000001',
  undoOf: null,
  ...patch,
});

function view(history: BotSettingsChange[], values: Record<string, string>, paused: string[] = []): BotControlView {
  return {
    switches: { revision: 1, paused: paused as never, updatedAt: null, updatedBy: null },
    pauseHistory: [],
    settingsHistory: history,
    scheduledAnnouncements: [],
    report: null,
    guild: {
      guildId: '200000000000000000',
      channels: [{ id: '300000000000000001', name: 'welcome', type: 'text', parentId: null, position: 0 }],
      roles: [],
      panels: [],
      settings: [
        { key: 'WELCOME_CHANNEL_ID', kind: 'channel', group: 'Welcome', label: 'Welcome channel', value: null },
      ],
      receivedAt: 1,
    },
    actions: [],
    settings: { revision: 3, values, updatedAt: null, updatedBy: null },
    canRestart: false,
    heartbeat: null,
    commandUsage: null,
    checkedAt: 1,
  };
}

const render = (value: BotControlView) =>
  renderToStaticMarkup(createElement(BotSettingsHistory, { view: value, busy: null, send: vi.fn() }));

describe('bot settings history (#153)', () => {
  it('names the setting and its old and new channel, and offers undo while the value is unchanged', () => {
    const html = render(view([change({})], { WELCOME_CHANNEL_ID: '300000000000000001' }));
    expect(html).toContain('Welcome channel');
    expect(html).toContain('Default → #welcome');
    expect(html).toContain('>Undo<');
  });

  it('offers no undo once the setting changed again, and marks undo entries', () => {
    const html = render(
      view(
        [
          change({ id: '00000000-0000-4000-8000-000000000002', undoOf: '00000000-0000-4000-8000-000000000003' }),
          change({ kind: 'module', target: 'chatbot', before: 'running', after: 'paused' }),
        ],
        {},
        [],
      ),
    );
    expect(html).not.toContain('>Undo<');
    expect(html.match(/Changed again since/g)).toHaveLength(2);
    expect(html).toContain('Undo of an earlier change');
    expect(html).toContain('Running → Paused');
  });

  it('says so when nothing has changed yet', () => {
    expect(render(view([], {}))).toContain('No changes yet.');
  });
});
