import { beforeEach, describe, expect, it, vi } from 'vitest';
import { firstCommunityEvent, type CommunityEvent } from '../../../src/features/events/contracts';
import { buildDiscordScheduledEvent, scheduledEventLocation } from '../../../src/features/events/discord';

const mocks = vi.hoisted(() => ({
  env: {} as Record<string, unknown>,
  list: vi.fn(),
  request: vi.fn(),
  hash: new Map<string, string>(),
  keys: new Map<string, string>(),
}));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => mocks.env }));
vi.mock('../../../src/features/events/server/store', () => ({ listCommunityEvents: mocks.list }));
vi.mock('../../../src/server/integrations/discord-bot', () => ({ discordBotRequest: mocks.request }));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    async command([name, , field, value]: string[]) {
      if (name === 'HGET') return mocks.hash.get(field) ?? null;
      if (name === 'HSET') return mocks.hash.set(field, value) && 1;
      if (name === 'HDEL') return Number(mocks.hash.delete(field));
      if (name === 'HKEYS') return [...mocks.hash.keys()];
      throw new Error(`unexpected ${name}`);
    },
    async get(key: string) {
      return mocks.keys.get(key) ?? null;
    },
    async set(key: string, value: string, options: { nx?: boolean } = {}) {
      if (options.nx && mocks.keys.has(key)) return null;
      mocks.keys.set(key, value);
      return 'OK';
    },
    async eval(_script: string, [key]: string[]) {
      mocks.keys.delete(key);
      return 1;
    },
  }),
}));
import { listScheduledEventIds, syncDiscordScheduledEvent } from '../../../src/features/events/server/scheduled-event';

const GUILD = '1539748867833200600';
const DISCORD_ID = '1539748867833200999';
const HOUR = 3_600_000;
const reply = (status: number, body?: unknown, headers: Record<string, string> = {}) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers });

function scheduled(overrides: Partial<CommunityEvent> = {}): CommunityEvent {
  return {
    ...firstCommunityEvent(),
    status: 'open',
    startsAt: new Date(Date.now() + 24 * HOUR).toISOString(),
    endsAt: new Date(Date.now() + 26 * HOUR).toISOString(),
    ...overrides,
  };
}

const state = () => JSON.parse(mocks.hash.get('base-building-competition') ?? 'null');
const calls = () => mocks.request.mock.calls.map(([path, method = 'GET']) => `${method} ${path}`);

beforeEach(() => {
  vi.clearAllMocks();
  mocks.hash.clear();
  mocks.keys.clear();
  mocks.env = { DISCORD_BOT_TOKEN: 'fixture-token', DISCORD_GUILD_ID: GUILD, APP_URL: 'https://dashboard.test' };
  mocks.list.mockResolvedValue([scheduled()]);
});

describe('Discord scheduled event body', () => {
  it('mirrors a published, scheduled event as an external event linking to the dashboard', () => {
    const event = scheduled({ prizeSolaris: 500_000, attendeeSolaris: 2_000 });
    const body = buildDiscordScheduledEvent(event, 'https://dashboard.test');
    expect(body).toMatchObject({
      name: 'Base Building Competition',
      entity_type: 3,
      privacy_level: 2,
      channel_id: null,
      scheduled_start_time: event.startsAt,
      scheduled_end_time: event.endsAt,
      entity_metadata: { location: 'https://dashboard.test/events#base-building-competition' },
    });
    expect(body?.description).toContain('500,000 Solaris coins');
    expect(body?.description).toContain('2,000 Solaris for every signed-up member who attends');
    expect(body?.description).toContain('Sign up and full details: https://dashboard.test/events#');
  });

  it('gives an event without an end the calendar default of two hours', () => {
    const start = Date.now() + HOUR;
    const body = buildDiscordScheduledEvent(scheduled({ startsAt: new Date(start).toISOString(), endsAt: null }));
    expect(Date.parse(body!.scheduled_end_time) - start).toBe(2 * HOUR);
  });

  it('keeps drafts, unscheduled, finished and cancelled events out of the Events tab', () => {
    expect(buildDiscordScheduledEvent(scheduled({ visibility: 'draft' }))).toBeNull();
    expect(buildDiscordScheduledEvent(scheduled({ startsAt: null, endsAt: null }))).toBeNull();
    expect(buildDiscordScheduledEvent(scheduled({ status: 'cancelled' }))).toBeNull();
    expect(buildDiscordScheduledEvent(scheduled({ status: 'completed' }))).toBeNull();
    const past = scheduled({
      startsAt: new Date(Date.now() - 3 * HOUR).toISOString(),
      endsAt: new Date(Date.now() - HOUR).toISOString(),
    });
    expect(buildDiscordScheduledEvent(past)).toBeNull();
  });

  it('stays inside Discord limits and never links a local or credentialed address', () => {
    const body = buildDiscordScheduledEvent(
      scheduled({ title: 't'.repeat(120), summary: 's'.repeat(300), prizeItems: 'p'.repeat(500) }),
      'https://dashboard.test',
    );
    expect(body!.name.length).toBeLessThanOrEqual(100);
    expect(body!.description.length).toBeLessThanOrEqual(1000);
    expect(scheduledEventLocation({ id: 'x' }, 'http://localhost:2008')).toBe('Dune: Awakening');
    expect(scheduledEventLocation({ id: 'x' }, 'https://user:pass@dashboard.test')).toBe('Dune: Awakening');
    expect(scheduledEventLocation({ id: 'x'.repeat(80) }, 'https://dashboard.test')).toBe('Dune: Awakening');
  });
});

describe('Discord scheduled event sync', () => {
  it('creates the Discord event once and then leaves an unchanged event alone', async () => {
    mocks.request.mockResolvedValueOnce(reply(200, [])).mockResolvedValueOnce(reply(200, { id: DISCORD_ID }));
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'created' });
    expect(calls()).toEqual([`GET /guilds/${GUILD}/scheduled-events`, `POST /guilds/${GUILD}/scheduled-events`]);
    expect(mocks.request.mock.calls[1][2]).toMatchObject({ name: 'Base Building Competition', entity_type: 3 });
    expect(state()).toMatchObject({ discordEventId: DISCORD_ID });

    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'unchanged' });
    expect(mocks.request).toHaveBeenCalledTimes(2);
  });

  it('adopts the event a lost create answer already made instead of making a second one', async () => {
    // The same event for the stored list and the Discord row: two scheduled() calls a millisecond apart would start apart.
    const event = scheduled();
    mocks.list.mockResolvedValue([event]);
    const body = buildDiscordScheduledEvent(event, 'https://dashboard.test')!;
    mocks.request.mockResolvedValueOnce(
      reply(200, [{ id: DISCORD_ID, status: 1, ...body, scheduled_start_time: body.scheduled_start_time }]),
    );
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'created' });
    expect(calls()).toEqual([`GET /guilds/${GUILD}/scheduled-events`]);
    expect(state()).toMatchObject({ discordEventId: DISCORD_ID });
  });

  it('updates the same Discord event after an edit', async () => {
    mocks.request.mockResolvedValueOnce(reply(200, [])).mockResolvedValueOnce(reply(200, { id: DISCORD_ID }));
    await syncDiscordScheduledEvent('base-building-competition');
    mocks.list.mockResolvedValue([scheduled({ title: 'Renamed competition' })]);
    mocks.request.mockResolvedValueOnce(reply(200, { id: DISCORD_ID }));
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'updated' });
    expect(calls()[2]).toBe(`PATCH /guilds/${GUILD}/scheduled-events/${DISCORD_ID}`);
    expect(mocks.request.mock.calls[2][2]).toMatchObject({ name: 'Renamed competition' });
  });

  it('keeps a running event on its start time when it is edited', async () => {
    mocks.hash.set(
      'base-building-competition',
      JSON.stringify({
        discordEventId: DISCORD_ID,
        fingerprint: 'old',
        startsAt: Date.now() - HOUR,
        endsAt: Date.now() + HOUR,
      }),
    );
    mocks.list.mockResolvedValue([
      scheduled({
        startsAt: new Date(Date.now() - HOUR).toISOString(),
        endsAt: new Date(Date.now() + HOUR).toISOString(),
      }),
    ]);
    mocks.request.mockResolvedValueOnce(reply(200, { id: DISCORD_ID }));
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'updated' });
    expect(mocks.request.mock.calls[0][2]).not.toHaveProperty('scheduled_start_time');
  });

  it('deletes the Discord event when the dashboard event is unpublished before it starts', async () => {
    mocks.hash.set(
      'base-building-competition',
      JSON.stringify({
        discordEventId: DISCORD_ID,
        fingerprint: 'x',
        startsAt: Date.now() + HOUR,
        endsAt: Date.now() + 2 * HOUR,
      }),
    );
    mocks.list.mockResolvedValue([scheduled({ visibility: 'draft' })]);
    mocks.request.mockResolvedValueOnce(reply(204));
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'removed' });
    expect(calls()).toEqual([`DELETE /guilds/${GUILD}/scheduled-events/${DISCORD_ID}`]);
    expect(state()).toBeNull();
  });

  it('ends a running Discord event early when the dashboard event is deleted', async () => {
    mocks.hash.set(
      'base-building-competition',
      JSON.stringify({
        discordEventId: DISCORD_ID,
        fingerprint: 'x',
        startsAt: Date.now() - HOUR,
        endsAt: Date.now() + HOUR,
      }),
    );
    mocks.list.mockResolvedValue([]);
    mocks.request.mockResolvedValueOnce(reply(200, { id: DISCORD_ID }));
    expect(await listScheduledEventIds()).toEqual(['base-building-competition']);
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'removed' });
    expect(calls()).toEqual([`PATCH /guilds/${GUILD}/scheduled-events/${DISCORD_ID}`]);
    expect(mocks.request.mock.calls[0][2]).toEqual({ status: 3 });
    expect(await listScheduledEventIds()).toEqual([]);
  });

  it('adds the event again when someone removed it by hand in Discord', async () => {
    mocks.hash.set(
      'base-building-competition',
      JSON.stringify({
        discordEventId: DISCORD_ID,
        fingerprint: 'old',
        startsAt: Date.now() + HOUR,
        endsAt: Date.now() + 2 * HOUR,
      }),
    );
    mocks.request
      .mockResolvedValueOnce(reply(404))
      .mockResolvedValueOnce(reply(200, []))
      .mockResolvedValueOnce(reply(200, { id: '1539748867833201000' }));
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'created' });
    expect(state()).toMatchObject({ discordEventId: '1539748867833201000' });
  });

  it('backs off after Discord refuses, for example without the Create Events permission', async () => {
    mocks.request.mockResolvedValueOnce(reply(200, [])).mockResolvedValueOnce(reply(403, { code: 50013 }));
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'failed' });
    expect(state().retryAt).toBeGreaterThan(Date.now() + 200_000);
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'busy' });
    expect(mocks.request).toHaveBeenCalledTimes(2);
  });

  it('pauses every Discord write after a rate limit', async () => {
    mocks.request.mockResolvedValueOnce(reply(200, [])).mockResolvedValueOnce(reply(429, {}, { 'retry-after': '30' }));
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'failed' });
    expect(mocks.keys.get('arrakis:{discord-bot}:cooldown')).toBe('1');
  });

  it('never creates an event for a draft, an event that already started or an unknown outcome twice', async () => {
    mocks.list.mockResolvedValue([scheduled({ visibility: 'draft' })]);
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'unchanged' });
    mocks.list.mockResolvedValue([
      scheduled({
        startsAt: new Date(Date.now() - HOUR).toISOString(),
        endsAt: new Date(Date.now() + HOUR).toISOString(),
      }),
    ]);
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'unchanged' });
    expect(mocks.request).not.toHaveBeenCalled();

    mocks.list.mockResolvedValue([scheduled()]);
    mocks.request.mockResolvedValueOnce(reply(200, [])).mockRejectedValueOnce(new Error('timeout'));
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'unknown' });
    expect(state()).toBeNull();
  });

  it('does nothing without the bot token or the Discord server id', async () => {
    mocks.env = { DISCORD_GUILD_ID: GUILD };
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'unconfigured' });
    mocks.env = { DISCORD_BOT_TOKEN: 'fixture-token', DISCORD_GUILD_ID: 'guild' };
    expect(await syncDiscordScheduledEvent('base-building-competition')).toEqual({ status: 'unconfigured' });
    expect(mocks.request).not.toHaveBeenCalled();
  });
});
