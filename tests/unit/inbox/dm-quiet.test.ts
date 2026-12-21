import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({
  hold: vi.fn(),
  members: vi.fn(),
  state: vi.fn(),
  release: vi.fn(),
  peek: vi.fn(),
}));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dashboard.example.com' }),
}));
vi.mock('../../../src/features/inbox/server/dm-digest-store', () => ({ MAX_ENTRIES: 20 }));
vi.mock('../../../src/features/inbox/server/dm-quiet-store', () => ({
  holdForQuiet: store.hold,
  readQuietMembers: store.members,
  quietState: store.state,
  releaseQuietMember: store.release,
}));
vi.mock('../../../src/features/inbox/server/preferences-store', () => ({ peekNotifications: store.peek }));

import { discordDmKindOf } from '../../../src/features/inbox/discord-dms';
import { defaultNotifications } from '../../../src/features/inbox/preferences';
import { buildDigestItem } from '../../../src/features/inbox/server/dm-digest';
import { routeQuietHours } from '../../../src/features/inbox/server/dm-quiet';

const ALICE = '100000000000000001';
const BOB = '100000000000000002';
// 23:30 in Berlin on 16 December: inside 22:00–07:00 quiet hours.
const NIGHT = Date.parse('2026-12-16T22:30:00Z');
// 08:30 in Berlin on 17 December: quiet hours are over.
const MORNING = Date.parse('2026-12-17T07:30:00Z');
const dm = (id: string, kind: string, recipients: string[], extra: Record<string, unknown> = {}) => ({
  id,
  kind,
  delivery: { mode: 'dm', channelId: null },
  recipients,
  title: `Title of ${id}`,
  text: 'Long text the bundle leaves out.',
  url: 'https://dashboard.example.com/upkeep',
  ...extra,
});
function quietRecord(urgentDms: string[] = []) {
  const record = defaultNotifications();
  record.config.quiet = {
    ...record.config.quiet,
    enabled: true,
    start: '22:00',
    end: '07:00',
    timeZone: 'Europe/Berlin',
    urgentDms: urgentDms as never,
  };
  return record;
}

beforeEach(() => {
  vi.clearAllMocks();
  store.hold.mockResolvedValue(true);
  store.members.mockResolvedValue([]);
  store.state.mockResolvedValue({ sealed: {}, pending: false });
  store.release.mockResolvedValue(undefined);
  store.peek.mockImplementation(async (user: string) => (user === ALICE ? quietRecord() : defaultNotifications()));
});

describe('quiet hours for Discord DMs (#131)', () => {
  it('holds optional DMs for members in quiet hours and keeps the others on the item', async () => {
    const out = await routeQuietHours([dm('m1', 'market-price', [ALICE, BOB])], discordDmKindOf, NIGHT);
    expect(out.held).toBe(false);
    expect(out.items).toEqual([expect.objectContaining({ id: 'm1', recipients: [BOB] })]);
    expect(store.hold).toHaveBeenCalledWith(ALICE, 'm1', expect.stringContaining('"id":"m1"'));
  });

  it('sends kinds the member marked urgent during quiet hours', async () => {
    store.peek.mockResolvedValue(quietRecord(['market']));
    const out = await routeQuietHours(
      [dm('m1', 'market-price', [ALICE]), dm('u1', 'upkeep-low', [ALICE], { upkeep: { urgent: false } })],
      discordDmKindOf,
      NIGHT,
    );
    expect(out.items.map((item) => item.id)).toEqual(['m1']);
    expect(store.hold).toHaveBeenCalledTimes(1);
    expect(store.hold).toHaveBeenCalledWith(ALICE, 'u1', expect.any(String));
  });

  it('never holds channel posts, critical upkeep alerts or kinds that are not optional DMs', async () => {
    const items = [
      { ...dm('c1', 'event-reminder', [ALICE]), delivery: { mode: 'channel', channelId: '100000000000000009' } },
      dm('u1', 'upkeep-low', [ALICE], { upkeep: { urgent: true } }),
      dm('d1', 'inbox-digest', [ALICE]),
    ];
    const out = await routeQuietHours(items, discordDmKindOf, NIGHT);
    expect(out.items.map((item) => item.id)).toEqual(['c1', 'u1', 'd1']);
    expect(store.hold).not.toHaveBeenCalled();
  });

  it('sends everything outside quiet hours', async () => {
    const out = await routeQuietHours([dm('m1', 'market-price', [ALICE])], discordDmKindOf, MORNING);
    expect(out.items.map((item) => item.id)).toEqual(['m1']);
    expect(store.hold).not.toHaveBeenCalled();
  });

  it('keeps recipients whose settings cannot be read out of this poll, without holding', async () => {
    store.peek.mockImplementation(async (user: string) => {
      if (user === ALICE) throw new Error('down');
      return defaultNotifications();
    });
    const out = await routeQuietHours([dm('m1', 'market-price', [ALICE, BOB])], discordDmKindOf, NIGHT);
    expect(out.held).toBe(true);
    expect(out.items).toEqual([expect.objectContaining({ recipients: [BOB] })]);
    expect(store.hold).not.toHaveBeenCalled();
  });

  it('reads each member once per poll', async () => {
    await routeQuietHours(
      [dm('m1', 'market-price', [ALICE]), dm('m2', 'market-price', [ALICE])],
      discordDmKindOf,
      NIGHT,
    );
    expect(store.peek).toHaveBeenCalledTimes(1);
  });

  it('cuts the bundle once quiet hours end, in the member time zone, and serves it as a quiet digest', async () => {
    store.members.mockResolvedValue([ALICE]);
    const entry = JSON.stringify({
      id: 'm1',
      kind: 'market-price',
      title: 'Spice dropped',
      url: 'https://dashboard.example.com/market',
      heldAt: '2026-12-16T22:31:00.000Z',
    });
    store.state.mockResolvedValue({ sealed: { '2026-12-17': { m1: entry } }, pending: false });
    const out = await routeQuietHours([], discordDmKindOf, MORNING);
    expect(store.state).toHaveBeenCalledWith(ALICE, '2026-12-17', '2026-12-16', true);
    expect(out.items).toEqual([
      expect.objectContaining({
        id: `inbox-quiet:${ALICE}:2026-12-17`,
        kind: 'inbox-digest',
        recipients: [ALICE],
        title: 'Alerts from your quiet hours',
        digest: expect.objectContaining({ day: '2026-12-17', source: 'quiet', more: 0 }),
      }),
    ]);
    expect(store.release).not.toHaveBeenCalled();
  });

  it('does not cut during quiet hours and releases members with nothing left', async () => {
    store.members.mockResolvedValue([ALICE, BOB]);
    store.state.mockImplementation(async (user: string) =>
      user === ALICE ? { sealed: {}, pending: true } : { sealed: {}, pending: false },
    );
    const out = await routeQuietHours([], discordDmKindOf, NIGHT);
    expect(out.items).toEqual([]);
    expect(store.state).toHaveBeenCalledWith(ALICE, '2026-12-16', '2026-12-15', false);
    expect(store.release).toHaveBeenCalledTimes(1);
    expect(store.release).toHaveBeenCalledWith(BOB);
  });

  it('cuts nothing new while settings are unreadable', async () => {
    store.members.mockResolvedValue([ALICE]);
    store.peek.mockRejectedValue(new Error('down'));
    store.state.mockResolvedValue({ sealed: {}, pending: true });
    await routeQuietHours([], discordDmKindOf, MORNING);
    expect(store.state).toHaveBeenCalledWith(ALICE, expect.any(String), expect.any(String), false);
  });

  it('keeps the daily digest wording and id for digest bundles', () => {
    const fields = {
      m1: JSON.stringify({ id: 'm1', kind: 'market-price', title: 'T', url: 'u', heldAt: '2026-12-16T22:00:00Z' }),
    };
    expect(buildDigestItem(ALICE, '2026-12-17', fields)).toMatchObject({
      id: `inbox-digest:${ALICE}:2026-12-17`,
      title: 'Your daily Arrakis Control digest',
      digest: { day: '2026-12-17', more: 0 },
    });
    expect(buildDigestItem(ALICE, '2026-12-17', fields)?.digest).not.toHaveProperty('source');
    expect(buildDigestItem(ALICE, '2026-12-17', fields, 'quiet')?.text).toContain('during your quiet hours');
  });
});
