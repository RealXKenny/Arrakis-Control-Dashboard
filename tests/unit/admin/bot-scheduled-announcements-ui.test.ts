import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AnnouncementPreview, BotScheduledAnnouncements } from '../../../src/features/admin/components/admin-bot-tabs';
import type { BotControlView, ScheduledAnnouncement } from '../../../src/features/bot/control';

const entry = (patch: Partial<ScheduledAnnouncement>): ScheduledAnnouncement => ({
  id: '00000000-0000-4000-8000-000000000001',
  params: { channelId: '300000000000000001', title: 'Wipe', body: 'Tuesday.' },
  summary: 'Wipe → #news',
  postAt: Date.UTC(2027, 2, 10, 18),
  createdAt: Date.UTC(2027, 2, 9),
  createdBy: '100000000000000001',
  status: 'scheduled',
  jobId: null,
  result: null,
  finishedAt: null,
  ...patch,
});

const view = (scheduledAnnouncements: ScheduledAnnouncement[]) =>
  ({ scheduledAnnouncements, guild: null }) as unknown as BotControlView;

const render = (entries: ScheduledAnnouncement[]) =>
  renderToStaticMarkup(createElement(BotScheduledAnnouncements, { view: view(entries), busy: null, send: vi.fn() }));

describe('scheduled announcements on the Bot page (#152)', () => {
  it('lists each post with its time, channel and status, and offers Cancel only while it waits', () => {
    const html = render([
      entry({}),
      entry({ id: '00000000-0000-4000-8000-000000000002', status: 'queued', summary: 'Done → #news' }),
      entry({ id: '00000000-0000-4000-8000-000000000003', status: 'failed', result: 'Ten jobs are already waiting.' }),
    ]);
    expect(html).toContain('Wipe → #news');
    expect(html).toContain('2027-03-10 18:00 UTC');
    expect(html).toContain('Scheduled');
    expect(html).toContain('Sent to the bot');
    expect(html).toContain('Ten jobs are already waiting.');
    expect(html.match(/>Cancel</g)).toHaveLength(1);
  });

  it('says when nothing is scheduled', () => {
    expect(render([])).toContain('Nothing scheduled.');
  });

  it('previews the ping, title, message, buttons and the picked time', () => {
    const html = renderToStaticMarkup(
      createElement(AnnouncementPreview, {
        channel: 'news',
        role: 'Raiders',
        title: 'Wipe',
        body: 'Line one\nLine two',
        buttons: [{ label: 'Rules', url: 'https://example.com' }],
        translate: true,
        postAt: Date.UTC(2027, 2, 10, 18),
        timeProblem: null,
      }),
    );
    expect(html).toContain('#news');
    expect(html).toContain('@Raiders');
    expect(html).toContain('Line one\nLine two');
    expect(html).toContain('Rules');
    expect(html).toContain('Translate · Übersetzen · Traduire');
    expect(html).toContain('2027-03-10 18:00 UTC');
  });
});
