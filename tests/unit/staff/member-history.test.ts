import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ env: vi.fn(() => ({ LOG_LEVEL: 'INFO' }) as Record<string, string>) }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: mocks.env }));

import { buildTimeline } from '../../../src/features/staff/model';
import {
  readDiscordActions,
  rememberMember,
  resetMemberDirectory,
  saveDiscordActions,
  scoreEntry,
  searchMembers,
} from '../../../src/features/staff/server/member-directory';
import { moderationEventsSchema } from '../../../src/features/bot/server/moderation-events';

const paul = '345678901234567890';
const chani = '345678901234567891';
const guild = '123456789012345678';

beforeEach(() => {
  mocks.env.mockReturnValue({ DISCORD_GUILD_ID: guild, DISCORD_BOT_TOKEN: 'fixture-token' });
  resetMemberDirectory();
});
afterEach(() => vi.unstubAllGlobals());

describe('staff member search', () => {
  it('finds members by character name, Discord name and id, best match first', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([])));
    await rememberMember(paul, { username: 'paul_a', character: "Muad'Dib" });
    await rememberMember(chani, { username: 'chani', displayName: 'Chani Kynes', character: 'Sihaya' });
    expect((await searchMembers('muad')).map((match) => [match.id, match.matched])).toEqual([[paul, 'character']]);
    expect((await searchMembers('chani'))[0]).toMatchObject({ id: chani, character: 'Sihaya', matched: 'name' });
    expect((await searchMembers(paul))[0]).toMatchObject({ id: paul, matched: 'id', character: "Muad'Dib" });
    expect(await searchMembers('x')).toEqual([]);
    expect(scoreEntry({ username: 'Stilgar', displayName: null, character: null, seenAt: 0 }, 'stilgar').score).toBe(3);
  });

  it("adds members only Discord's search knows, keeping the character the dashboard saw", async () => {
    await rememberMember(paul, { username: 'paul_a', character: "Muad'Dib" });
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          Response.json([
            { user: { id: paul, username: 'paul_a', global_name: 'Paul' }, nick: null },
            { user: { id: '345678901234567899', username: 'paulina', global_name: null }, nick: 'Lina' },
            { user: { id: 'bad' } },
          ]),
        ),
    );
    const matches = await searchMembers('paul');
    expect(matches.map((match) => match.id)).toEqual([paul, '345678901234567899']);
    expect(matches[0]).toMatchObject({ character: "Muad'Dib", inServer: true });
    expect(matches[1]).toMatchObject({ displayName: 'Lina', matched: 'discord' });
  });
});

describe('member history', () => {
  it('keeps each Discord action once and merges everything newest first', async () => {
    const action = {
      id: '500000000000000001',
      targetId: paul,
      action: 'timeout' as const,
      moderatorId: chani,
      moderatorName: 'Chani',
      viaBot: false,
      reason: 'Spam',
      until: Date.parse('2026-12-09T10:00:00Z'),
      at: Date.parse('2026-12-08T10:00:00Z'),
    };
    expect(await saveDiscordActions([action])).toBe(1);
    expect(await saveDiscordActions([action])).toBe(0);
    const discord = await readDiscordActions(paul);
    const timeline = buildTimeline({
      discord,
      audit: [
        { id: 'a1', at: '2026-12-08T12:00:00Z', event: 'staff.member_ban', actor: chani, data: { target: paul } },
        { id: 'a2', at: '2026-12-08T13:00:00Z', event: 'staff.member_lookup', actor: chani, data: { target: paul } },
      ],
      notes: [{ id: 'n1', by: chani, at: Date.parse('2026-12-08T11:00:00Z'), text: 'Warned in DMs' }],
      accountCreatedAt: Date.parse('2026-11-01T00:00:00Z'),
    });
    expect(timeline.map((entry) => entry.title)).toEqual([
      'Dashboard ban',
      'Staff note',
      'Timed out in Discord',
      'Signed up to the dashboard',
    ]);
    expect(timeline[2]).toMatchObject({ by: 'Chani', tone: 'warn', source: 'discord' });
    expect(timeline[2]!.detail).toContain('Spam');
  });

  it('accepts only well-formed bot events', () => {
    const event = {
      id: '500000000000000001',
      action: 'ban',
      targetId: paul,
      targetName: 'paul_a',
      moderatorId: null,
      moderatorName: 'AutoMod',
      viaBot: true,
      reason: null,
      until: null,
      at: '2026-12-08T10:00:00.000Z',
    };
    expect(moderationEventsSchema.safeParse({ events: [event] }).success).toBe(true);
    expect(moderationEventsSchema.safeParse({ events: [{ ...event, action: 'nuke' }] }).success).toBe(false);
    for (const action of ['warn', 'warning-removed'])
      expect(moderationEventsSchema.safeParse({ events: [{ ...event, action }] }).success).toBe(true);
    expect(moderationEventsSchema.safeParse({ events: [{ ...event, targetId: '@everyone' }] }).success).toBe(false);
    expect(moderationEventsSchema.safeParse({ events: [] }).success).toBe(false);
  });

  it('shows a Discord player report verdict with its outcome, note and moderator', () => {
    const timeline = buildTimeline({
      discord: [],
      audit: [
        {
          id: 'r1',
          at: '2026-12-08T14:00:00Z',
          event: 'moderation.player_report',
          actor: chani,
          data: { target: paul, verdict: 'warning', note: 'Two clips', moderatorName: 'Chani' },
        },
        {
          id: 'r2',
          at: '2026-12-08T15:00:00Z',
          event: 'moderation.player_report',
          actor: chani,
          data: { target: paul, verdict: 'no-action' },
        },
      ],
      notes: [],
      accountCreatedAt: null,
    });
    expect(timeline).toMatchObject([
      {
        title: 'Player report reviewed in Discord',
        detail: 'No rule broken',
        by: chani,
        tone: 'info',
        source: 'discord',
      },
      { title: 'Player report reviewed in Discord', detail: 'Warning given · Two clips', by: 'Chani', tone: 'warn' },
    ]);
  });
});

describe('warnings from the bot (#53)', () => {
  it('shows a warning as a warn-toned Discord entry and its removal as a good one', () => {
    const base = { moderatorId: '400000000000000001', moderatorName: 'Gurney', viaBot: true, until: null };
    const timeline = buildTimeline({
      discord: [
        {
          ...base,
          id: 'w1',
          action: 'warn',
          reason: '2 points (5 in 30 days): Spam',
          at: Date.parse('2026-12-08T10:00:00Z'),
        },
        {
          ...base,
          id: 'w2',
          action: 'warning-removed',
          reason: 'Warning #12 (2 points) removed: Spam',
          at: Date.parse('2026-12-08T11:00:00Z'),
        },
      ],
      audit: [],
      notes: [],
      accountCreatedAt: null,
    });
    expect(timeline.map((entry) => [entry.title, entry.tone, entry.by])).toEqual([
      ['Discord warning removed', 'good', 'Gurney'],
      ['Warned in Discord', 'warn', 'Gurney'],
    ]);
    expect(timeline[1]!.detail).toBe('2 points (5 in 30 days): Spam');
  });
});
