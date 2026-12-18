import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { BotSettings, BotSettingsHistory } from '../../../src/features/admin/components/admin-bot-tabs';
import type { BotControlView, BotSettingsChange } from '../../../src/features/bot/control';

function view(values: Record<string, string>, history: BotSettingsChange[] = []): BotControlView {
  return {
    switches: { revision: 1, paused: [], updatedAt: null, updatedBy: null },
    pauseHistory: [],
    settingsHistory: history,
    scheduledAnnouncements: [],
    report: null,
    guild: {
      guildId: '200000000000000000',
      channels: [
        { id: '300000000000000000', name: 'Community', type: 'category', parentId: null, position: 0 },
        { id: '300000000000000001', name: 'general', type: 'text', parentId: '300000000000000000', position: 1 },
        { id: '300000000000000002', name: 'ask-the-bot', type: 'text', parentId: '300000000000000000', position: 2 },
        { id: '300000000000000003', name: 'trading', type: 'text', parentId: null, position: 3 },
      ],
      roles: [],
      panels: [],
      settings: [
        {
          key: 'CHATBOT_CHANNEL_IDS',
          kind: 'channels',
          group: 'Chatbot',
          label: 'Chatbot channels',
          value: '300000000000000001',
        },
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
  renderToStaticMarkup(createElement(BotSettings, { view: value, busy: null, send: vi.fn() }));

describe('channel list settings on the Bot page (#57)', () => {
  it('shows the value in use and offers every non-category channel while nothing is picked', () => {
    const html = render(view({}));
    expect(html).toContain('Chatbot channels');
    expect(html).toContain('CHATBOT_CHANNEL_IDS');
    expect(html).toContain('Default (bot environment)');
    expect(html).toContain('value="300000000000000002"');
    expect(html).toContain('value="300000000000000003"');
    expect(html).not.toContain('value="300000000000000000"');
    expect(html).not.toContain('Use the default');
  });

  it('lists the picks with remove buttons, leaves them out of the picker and offers the default', () => {
    const html = render(view({ CHATBOT_CHANNEL_IDS: '300000000000000002,300000000000000003' }));
    expect(html).toContain('aria-label="Remove');
    expect(html.match(/aria-label="Remove /g)).toHaveLength(2);
    expect(html).not.toContain('<option value="300000000000000002"');
    expect(html).toContain('<option value="300000000000000001"');
    expect(html).toContain('Add a channel');
    expect(html).toContain('Use the default');
  });

  it('names every channel of a list in the settings history', () => {
    const html = renderToStaticMarkup(
      createElement(BotSettingsHistory, {
        view: view({ CHATBOT_CHANNEL_IDS: '300000000000000002,300000000000000003' }, [
          {
            id: '00000000-0000-4000-8000-000000000001',
            at: Date.UTC(2027, 0, 8),
            actor: '100000000000000001',
            kind: 'setting',
            target: 'CHATBOT_CHANNEL_IDS',
            before: null,
            after: '300000000000000002,300000000000000003',
            undoOf: null,
          },
        ]),
        busy: null,
        send: vi.fn(),
      }),
    );
    expect(html).toContain('Default → #ask-the-bot, #trading');
  });
});
