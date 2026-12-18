import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BotCommandUsageCard } from '../../../src/features/admin/components/admin-bot-usage';
import { COMMAND_USAGE_TOP, commandUsageShare, type BotCommandUsage } from '../../../src/features/bot/control';

const usage = (patch: Partial<BotCommandUsage> = {}): BotCommandUsage => ({
  days: 30,
  since: '2027-05-20',
  total: 300,
  used: [
    { name: 'bank balance', uses: 200 },
    { name: 'Report message', uses: 70 },
    { name: 'other', uses: 30 },
  ],
  unused: ['poll create', 'server broadcast'],
  receivedAt: 1,
  ...patch,
});

const render = (value: BotCommandUsage | null) =>
  renderToStaticMarkup(createElement(BotCommandUsageCard, { usage: value }));

describe('command usage card (#142)', () => {
  it('shares uses of the total and has no share without uses', () => {
    expect(commandUsageShare(30, 120)).toBe(0.25);
    expect(commandUsageShare(5, 0)).toBeNull();
  });

  it('lists the most used commands, the counting start and the unused commands', () => {
    const html = render(usage());
    expect(html).toContain('/bank balance');
    expect(html).toContain('Report message');
    expect(html).not.toContain('/Report message');
    expect(html).toContain('Other commands');
    expect(html).toContain('2027-05-20');
    expect(html).toContain('Not used in the last 30 days');
    expect(html).toContain('/poll create');
    expect(html).not.toContain('Other used commands');
  });

  it('folds commands past the top list into a closed box', () => {
    const used = Array.from({ length: COMMAND_USAGE_TOP + 3 }, (_, index) => ({
      name: `cmd ${index}`,
      uses: 50 - index,
    }));
    const html = render(usage({ used, unused: [], since: null }));
    expect(html).toContain('Other used commands');
    expect(html.match(/<tr class="border-t/g)).toHaveLength(COMMAND_USAGE_TOP);
    expect(html).not.toContain('Counted since');
  });

  it('explains a missing reading and an empty window', () => {
    expect(render(null)).toContain('The bot has not sent command usage yet');
    expect(render(usage({ total: 0, used: [], unused: [] }))).toContain('No commands were used in the last 30 days.');
  });
});
