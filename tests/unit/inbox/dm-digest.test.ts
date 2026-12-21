import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({
  members: vi.fn(),
  hold: vi.fn(),
  state: vi.fn(),
}));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dashboard.example.com' }),
}));
vi.mock('../../../src/features/inbox/server/dm-digest-store', () => ({
  MAX_ENTRIES: 20,
  readDigestMembers: store.members,
  holdForDigest: store.hold,
  digestState: store.state,
}));

import {
  bypassesDigest,
  discordDmKindOf,
  isTimeZone,
  localDayAndHour,
  normalizeDigest,
} from '../../../src/features/inbox/discord-dms';
import { buildDigestItem, digestEntry, routeDigests } from '../../../src/features/inbox/server/dm-digest';

const ALICE = '100000000000000001';
const BOB = '100000000000000002';
const dm = (id: string, kind: string, recipients: string[], extra: Record<string, unknown> = {}) => ({
  id,
  kind,
  delivery: { mode: 'dm', channelId: null },
  recipients,
  title: `Title of ${id}`,
  text: 'Long text the digest leaves out.',
  url: 'https://dashboard.example.com/upkeep',
  ...extra,
});

beforeEach(() => {
  vi.clearAllMocks();
  store.members.mockResolvedValue(new Map([[ALICE, { hour: 8, timeZone: 'Europe/Berlin' }]]));
  store.hold.mockResolvedValue(true);
  store.state.mockResolvedValue({});
});

describe('digest settings model (#114)', () => {
  it('accepts an hour 0–23 and a known time zone, null for instant DMs, and nothing else', () => {
    expect(normalizeDigest({ hour: 0, timeZone: 'UTC' })).toEqual({ hour: 0, timeZone: 'UTC' });
    expect(normalizeDigest({ hour: 23, timeZone: 'America/New_York' })).toEqual({
      hour: 23,
      timeZone: 'America/New_York',
    });
    expect(normalizeDigest(null)).toBeNull();
    for (const bad of [
      { hour: 24, timeZone: 'UTC' },
      { hour: -1, timeZone: 'UTC' },
      { hour: '8', timeZone: 'UTC' },
      { hour: 8, timeZone: 'Nowhere/Town' },
      [],
      'x',
      undefined,
    ])
      expect(normalizeDigest(bad)).toBeUndefined();
    expect(isTimeZone('Europe/Berlin')).toBe(true);
    expect(isTimeZone('../etc')).toBe(false);
  });

  it('reads the local day and hour in the member time zone, across midnight', () => {
    const at = Date.parse('2026-12-17T04:30:00Z');
    expect(localDayAndHour(at, 'America/New_York')).toEqual({ day: '2026-12-16', hour: 23 });
    expect(localDayAndHour(at, 'Asia/Tokyo')).toEqual({ day: '2026-12-17', hour: 13 });
    expect(localDayAndHour(Date.parse('2026-12-17T00:15:00Z'), 'UTC')).toEqual({ day: '2026-12-17', hour: 0 });
  });

  it('lets only critical upkeep alerts skip the digest', () => {
    expect(bypassesDigest({ kind: 'upkeep-low', upkeep: { urgent: true } })).toBe(true);
    expect(bypassesDigest({ kind: 'upkeep-low', upkeep: { urgent: false } })).toBe(false);
    expect(bypassesDigest({ kind: 'market-price' })).toBe(false);
  });
});

describe('routing the reminders feed through the digest (#114)', () => {
  it('holds optional DMs for digest members and keeps everyone else on instant DMs', async () => {
    const shared = dm('event-reminder:e1', 'event-reminder', [ALICE, BOB]);
    const market = dm('market-price:a:1', 'market-price', [ALICE], { market: { item: 'Spice', lowest: '9' } });
    const channel = {
      ...dm('operation-reminder:o1', 'operation-reminder', [ALICE]),
      delivery: { mode: 'channel', channelId: '3' },
    };
    const urgent = dm('upkeep-low:a:urgent', 'upkeep-low', [ALICE], { upkeep: { urgent: true } });
    const { items, held } = await routeDigests([shared, market, channel, urgent], discordDmKindOf);
    expect(held).toBe(false);
    expect(items).toEqual([{ ...shared, recipients: [BOB] }, channel, urgent]);
    expect(store.hold).toHaveBeenCalledTimes(2);
    const [user, id, entry] = store.hold.mock.calls[1] as [string, string, string];
    expect([user, id]).toEqual([ALICE, 'market-price:a:1']);
    const parsed = JSON.parse(entry);
    expect(parsed).toMatchObject({ id: 'market-price:a:1', kind: 'market-price', market: { item: 'Spice' } });
    expect(parsed).not.toHaveProperty('recipients');
    expect(parsed).not.toHaveProperty('text');
  });

  it('cuts the digest only once the chosen local hour has come', async () => {
    // 06:59 UTC is 07:59 in Berlin: not yet.
    await routeDigests([], discordDmKindOf, Date.parse('2026-12-17T06:59:00Z'));
    expect(store.state).toHaveBeenLastCalledWith(ALICE, '2026-12-17', '2026-12-16', false);
    await routeDigests([], discordDmKindOf, Date.parse('2026-12-17T07:00:00Z'));
    expect(store.state).toHaveBeenLastCalledWith(ALICE, '2026-12-17', '2026-12-16', true);
  });

  it('serves a sealed digest as one inbox-digest DM', async () => {
    const entry = digestEntry(dm('upkeep-low:a:1', 'upkeep-low', [ALICE], { upkeep: { urgent: false, base: 'Home' } }));
    store.state.mockResolvedValueOnce({ '2026-12-17': { 'upkeep-low:a:1': entry, '#overflow': '2' } });
    const { items } = await routeDigests([], discordDmKindOf, Date.parse('2026-12-17T09:00:00Z'));
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: `inbox-digest:${ALICE}:2026-12-17`,
      kind: 'inbox-digest',
      delivery: { mode: 'dm', channelId: null },
      recipients: [ALICE],
      url: 'https://dashboard.example.com/inbox',
      digest: { day: '2026-12-17', more: 2, entries: [{ id: 'upkeep-low:a:1', upkeep: { base: 'Home' } }] },
    });
    expect((items[0] as { text: string }).text).toContain('3 alerts since your last digest');
  });

  it('holds every optional DM back when the digest settings cannot be read', async () => {
    store.members.mockRejectedValueOnce(new Error('redis down'));
    const channel = { ...dm('poll-opened:p', 'poll-opened', [BOB]), delivery: { mode: 'channel', channelId: '3' } };
    const { items, held } = await routeDigests([dm('bounty:b', 'bounty', [BOB]), channel], discordDmKindOf);
    expect(held).toBe(true);
    expect(items).toEqual([channel]);
  });

  it('never sends instantly to a digest member when a hold fails', async () => {
    store.hold.mockResolvedValueOnce(false);
    const { items } = await routeDigests([dm('bounty:b', 'bounty', [ALICE])], discordDmKindOf);
    expect(items).toEqual([]);
  });

  it('passes the feed through untouched when nobody chose the digest', async () => {
    store.members.mockResolvedValueOnce(new Map());
    const feed = [dm('bounty:b', 'bounty', [ALICE])];
    expect((await routeDigests(feed, discordDmKindOf)).items).toEqual(feed);
    expect(store.state).not.toHaveBeenCalled();
  });
});

describe('digest entries', () => {
  it('drops typed details from an oversized entry but keeps its headline', () => {
    const entry = JSON.parse(
      digestEntry(dm('market-price:x', 'market-price', [ALICE], { market: { item: 'x'.repeat(2000) } })),
    );
    expect(entry).toMatchObject({ id: 'market-price:x', kind: 'market-price', title: 'Title of market-price:x' });
    expect(entry).not.toHaveProperty('market');
  });

  it('lists entries oldest first, counts extra ones and skips damaged fields', () => {
    const fields: Record<string, string> = {
      '#overflow': '0',
      broken: '{not json',
      mismatched: JSON.stringify({ id: 'other', kind: 'bounty' }),
    };
    for (let index = 0; index < 22; index++)
      fields[`bounty:${index}`] = JSON.stringify({
        id: `bounty:${index}`,
        kind: 'bounty',
        title: `B${index}`,
        heldAt: new Date(Date.UTC(2026, 11, 17, 0, 0, 22 - index)).toISOString(),
      });
    const item = buildDigestItem(ALICE, '2026-12-17', fields)!;
    expect(item.digest.entries).toHaveLength(20);
    expect(item.digest.entries[0].id).toBe('bounty:21');
    expect(item.digest.more).toBe(2);
    expect(buildDigestItem(ALICE, '2026-12-17', { '#overflow': '0' })).toBeNull();
  });
});
