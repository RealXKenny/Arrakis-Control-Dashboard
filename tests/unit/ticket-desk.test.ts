import { describe, expect, it } from 'vitest';
import { discordFileUrl, fromDiscord, parseTextTranscript } from '../../src/features/ticket-desk/messages';
import { canWorkTicket, deskRequestSchema } from '../../src/features/ticket-desk/model';

const OPENER = '100000000000000002';
const STAFF = '400000000000000001';
const BOT = '700000000000000001';

const raw = (author: object, extra: object = {}) => ({
  id: '1',
  type: 0,
  timestamp: '2026-12-22T10:00:00.000Z',
  author,
  content: 'hi',
  ...extra,
});

describe('ticket desk access', () => {
  it('shows a ticket to administrators and to roles that see its channel, nobody else', () => {
    const ticket = { staffRoleIds: ['r1'] };
    expect(canWorkTicket(ticket, 'admin', [])).toBe(true);
    expect(canWorkTicket(ticket, 'moderator', ['r2'])).toBe(false);
    expect(canWorkTicket(ticket, 'moderator', ['r1'])).toBe(true);
    expect(canWorkTicket(ticket, 'member', [])).toBe(false);
  });

  it('accepts only known actions and a reply with text', () => {
    expect(deskRequestSchema.safeParse({ action: 'reply', text: ' hello ' }).data).toEqual({
      action: 'reply',
      text: 'hello',
    });
    expect(deskRequestSchema.safeParse({ action: 'reply', text: '  ' }).success).toBe(false);
    expect(deskRequestSchema.safeParse({ action: 'delete' }).success).toBe(false);
    expect(deskRequestSchema.safeParse({ action: 'close', actorId: STAFF }).success).toBe(false);
  });
});

describe('ticket messages', () => {
  it("shows the bot's dashboard reply as the staff member's own, but never a member's copy of it", () => {
    const content = '-# 🖥️ **Sam\\_B** · via the dashboard\nTry again now.';
    const byBot = fromDiscord(raw({ id: BOT, username: 'Arrakis', bot: true }, { content }), new Map());
    expect(byBot).toMatchObject({ name: 'Sam_B', content: 'Try again now.', staff: true, viaDashboard: true });
    const byMember = fromDiscord(raw({ id: OPENER, username: 'chani' }, { content }), new Map());
    expect(byMember).toMatchObject({ name: 'chani', content, staff: false });
  });

  it('resolves mentions, marks system messages and keeps only Discord file links', () => {
    const message = fromDiscord(
      raw(
        { id: STAFF, username: 'gurney' },
        {
          type: 7,
          content: `<@${OPENER}> welcome`,
          mentions: [{ id: OPENER, username: 'chani' }],
          attachments: [
            { url: 'https://cdn.discordapp.com/attachments/1/2/a.png', filename: 'a.png', content_type: 'image/png' },
            { url: 'https://evil.example/a.png', filename: 'b.png' },
          ],
        },
      ),
      new Map([[STAFF, { name: 'Gurney', staff: true }]]),
    );
    expect(message).toMatchObject({ name: 'Gurney', staff: true, system: true, content: '@chani welcome' });
    expect(message?.attachments.map((file) => file.name)).toEqual(['a.png']);
    expect(discordFileUrl('http://cdn.discordapp.com/x')).toBeNull();
    expect(discordFileUrl('https://cdn.discordapp.com.evil.example/x')).toBeNull();
  });

  it('reads an older plain-text transcript into messages', () => {
    const text = [
      'SUPPORT TICKET #1',
      'CONVERSATION (2 messages)',
      '====',
      '',
      `[2026-12-21T18:19:57.580Z] Arrakis Control#1767 (${BOT})`,
      '[Panel]',
      '## Ticket #1: Test',
      '[Control] Claim Ticket',
      '',
      `[2026-12-21T18:20:27.657Z] gurney (${STAFF})`,
      'On it.',
      '[Attachment] log.txt: https://cdn.discordapp.com/attachments/1/2/log.txt',
    ].join('\n');
    const messages = parseTextTranscript(text, { openerId: OPENER, staffIds: [STAFF, null] });
    expect(messages.map((message) => [message.name, message.bot, message.staff, message.content])).toEqual([
      ['Arrakis Control', true, false, ''],
      ['gurney', false, true, 'On it.'],
    ]);
    expect(messages[0]!.embeds[0]!.text).toContain('[Control] Claim Ticket');
    expect(messages[1]!.attachments).toHaveLength(1);
    expect(parseTextTranscript('Ticket #8\n', { openerId: OPENER, staffIds: [] })).toEqual([]);
  });
});
