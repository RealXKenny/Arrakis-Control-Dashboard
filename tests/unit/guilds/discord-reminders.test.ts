import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  hashes: new Map<string, Map<string, string>>(),
  lists: new Map<string, string[]>(),
  operations: [] as unknown[],
  polls: [] as unknown[],
  events: [] as unknown[],
  registrations: [] as unknown[],
  reminderChannel: undefined as string | undefined,
  roster: new Set<string>() as Set<string> | Error,
}));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({
    APP_URL: 'https://dash.example',
    EVENT_REMINDER_MINUTES: '60,10',
    EVENT_REMINDER_CHANNEL_ID: state.reminderChannel,
  }),
}));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    command: async ([name, key, ...rest]: string[]) => {
      const hash = state.hashes.get(key) ?? new Map<string, string>();
      state.hashes.set(key, hash);
      const list = state.lists.get(key) ?? [];
      state.lists.set(key, list);
      if (name === 'HGETALL') return [...hash].flat();
      if (name === 'HGET') return hash.get(rest[0]) ?? null;
      if (name === 'HSET') hash.set(rest[0], rest[1]);
      if (name === 'LPUSH') list.unshift(rest[0]);
      if (name === 'LRANGE') return list;
      return 1;
    },
    expire: async () => 1,
  }),
}));
vi.mock('../../../src/features/guilds/server/operations-store', () => ({
  readGuildOperations: async () => state.operations,
}));
vi.mock('../../../src/features/player/server/handler', () => ({
  guildRosterMemberIds: async () => {
    if (state.roster instanceof Error) throw state.roster;
    return state.roster;
  },
}));
vi.mock('../../../src/features/guilds/server/polls-store', () => ({ readGuildPolls: async () => state.polls }));
vi.mock('../../../src/features/events/server/store', () => ({ listCommunityEvents: async () => state.events }));
vi.mock('../../../src/features/events/server/registrations-store', () => ({
  readEventRegistration: async () => ({ revision: null, entries: state.registrations }),
}));

import {
  recordOperationChange,
  rememberGuildMember,
  reminderFeed,
  saveReminderSettings,
} from '../../../src/features/guilds/server/discord-reminders';

const NOW = Date.parse('2026-12-01T20:00:00Z');
const DISCORD = '123456789012345678';
const operation = (startsAt: string, extra: Record<string, unknown> = {}) => ({
  id: '00000000-0000-4000-8000-000000000001',
  title: 'Spice run',
  meetingPoint: 'Arrakeen gate',
  startsAt,
  status: 'scheduled',
  signups: [{ memberId: 'pawn-1' }, { memberId: 'pawn-unknown' }],
  ...extra,
});

beforeEach(() => {
  state.hashes.clear();
  state.lists.clear();
  state.operations = [];
  state.polls = [];
  state.events = [];
  state.registrations = [];
  state.roster = new Set();
});

it('sends nothing until a leader opts in, then reminds known sign-ups inside the window only (#29)', async () => {
  await rememberGuildMember('guild-1', 'pawn-1', DISCORD);
  state.operations = [operation('2026-12-01T21:00:00Z')];
  expect(await reminderFeed(NOW)).toEqual([]);
  await saveReminderSettings('guild-1', {
    enabled: true,
    minutes: [10, 60],
    delivery: 'dm',
    channelId: null,
    changes: true,
    polls: false,
  });
  const [item] = await reminderFeed(NOW);
  expect(item).toMatchObject({
    kind: 'operation-reminder',
    recipients: [DISCORD],
    delivery: { mode: 'dm', channelId: null },
    url: 'https://dash.example/guild?tab=operations',
  });
  expect(item.id).toContain(':60');
  // 20 minutes after the 60-minute mark the reminder is stale and the 10-minute one is not due yet.
  expect(await reminderFeed(NOW + 20 * 60_000)).toEqual([]);
  expect((await reminderFeed(NOW + 50 * 60_000))[0].id).toContain(':10');
});

it('announces time changes and cancellations to sign-ups, and polls in a channel', async () => {
  await rememberGuildMember('guild-1', 'pawn-1', DISCORD);
  await saveReminderSettings('guild-1', {
    enabled: true,
    minutes: [60],
    delivery: 'channel',
    channelId: '987654321098765432',
    changes: true,
    polls: true,
  });
  const before = operation('2026-12-02T20:00:00Z');
  await recordOperationChange('guild-1', before as never, { ...before, meetingPoint: 'Harko' } as never, NOW);
  await recordOperationChange('guild-1', before as never, null, NOW + 1);
  await recordOperationChange('guild-1', before as never, { ...before } as never, NOW + 2);
  state.polls = [
    { id: 'p1', question: 'Next target?', createdAt: '2026-12-01T19:30:00Z', closesAt: '2026-12-03T00:00:00Z' },
    { id: 'p2', question: 'Old poll', createdAt: '2026-11-20T00:00:00Z', closesAt: '2026-12-01T19:00:00Z' },
  ];
  const items = await reminderFeed(NOW);
  expect(items.map((item) => item.kind).sort()).toEqual([
    'operation-cancelled',
    'operation-changed',
    'poll-closed',
    'poll-opened',
  ]);
  expect(items.find((item) => item.kind === 'operation-changed')!.text).toContain('New meeting point');
  expect(items.every((item) => item.delivery.channelId === '987654321098765432')).toBe(true);
});

it('reminds registered members of community events by DM', async () => {
  state.events = [
    { id: 'race', title: 'Race', startsAt: '2026-12-01T20:10:00Z', status: 'open', visibility: 'published' },
    { id: 'draft', title: 'Draft', startsAt: '2026-12-01T20:10:00Z', status: 'open', visibility: 'draft' },
  ];
  state.registrations = [
    { owner: DISCORD, status: 'registered' },
    { owner: '223456789012345678', status: 'waitlisted' },
  ];
  const items = await reminderFeed(NOW);
  expect(items).toHaveLength(1);
  expect(items[0]).toMatchObject({
    kind: 'event-reminder',
    recipients: [DISCORD],
    url: 'https://dash.example/events#race',
    eventId: 'race',
  });
});

it('also pings the sign-ups in EVENT_REMINDER_CHANNEL_ID when it is set', async () => {
  state.reminderChannel = '987654321098765432';
  state.events = [
    { id: 'race', title: 'Race', startsAt: '2026-12-01T20:10:00Z', status: 'open', visibility: 'published' },
  ];
  state.registrations = [{ owner: DISCORD, status: 'registered' }];
  try {
    const items = await reminderFeed(NOW);
    expect(items.map((item) => item.delivery)).toEqual([
      { mode: 'dm', channelId: null },
      { mode: 'channel', channelId: '987654321098765432' },
    ]);
    expect(new Set(items.map((item) => item.id)).size).toBe(2);
    expect(items[1].recipients).toEqual([DISCORD]);
  } finally {
    state.reminderChannel = undefined;
  }
});

describe('guild events (#128)', () => {
  const OTHER = '223456789012345678';
  const LEFT = '323456789012345678';
  const settings = (delivery: 'dm' | 'channel') =>
    saveReminderSettings('guild-1', {
      enabled: true,
      minutes: [60],
      delivery,
      channelId: delivery === 'channel' ? '987654321098765432' : null,
      changes: true,
      polls: false,
    });

  beforeEach(async () => {
    await rememberGuildMember('guild-1', 'pawn-1', DISCORD);
    await rememberGuildMember('guild-1', 'pawn-2', OTHER);
    await rememberGuildMember('guild-1', 'pawn-left', LEFT);
  });

  it('reminds every member still on the roster, not members who left', async () => {
    await settings('dm');
    state.roster = new Set(['pawn-1', 'pawn-2', 'pawn-unmapped']);
    state.operations = [operation('2026-12-01T21:00:00Z', { calendar: true, signups: [] })];
    const [item] = await reminderFeed(NOW);
    expect(item).toMatchObject({ kind: 'operation-reminder', title: 'Guild event: Spice run' });
    expect(item.recipients.sort()).toEqual([DISCORD, OTHER].sort());
  });

  it('falls back to the sign-ups when the roster cannot be read', async () => {
    await settings('dm');
    state.roster = new Error('Console down');
    state.operations = [operation('2026-12-01T21:00:00Z', { calendar: true })];
    const [item] = await reminderFeed(NOW);
    expect(item.recipients).toEqual([DISCORD]);
  });

  it('still posts a guild event in the channel when nobody can be mentioned', async () => {
    await settings('channel');
    state.operations = [operation('2026-12-01T21:00:00Z', { calendar: true, signups: [] })];
    const [item] = await reminderFeed(NOW);
    expect(item).toMatchObject({ recipients: [], delivery: { mode: 'channel' } });
    // An ordinary operation with nobody to mention is still skipped.
    state.operations = [operation('2026-12-01T21:00:00Z', { signups: [] })];
    expect(await reminderFeed(NOW)).toEqual([]);
  });

  it('announces a guild event change to the whole guild', async () => {
    await settings('dm');
    state.roster = new Set(['pawn-1', 'pawn-2']);
    const before = operation('2026-12-02T20:00:00Z', { calendar: true, signups: [] });
    await recordOperationChange('guild-1', before as never, { ...before, meetingPoint: 'Harko' } as never, NOW);
    const [item] = await reminderFeed(NOW);
    expect(item.kind).toBe('operation-changed');
    expect(item.recipients.sort()).toEqual([DISCORD, OTHER].sort());
  });
});
