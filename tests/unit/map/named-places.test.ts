import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NamedPlace } from '../../../src/features/map/named-places';

const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  rate: vi.fn(),
  level: vi.fn(),
  staffApi: vi.fn(),
  audit: vi.fn(),
  hash: new Map<string, string>(),
}));
vi.mock('../../../src/server/http', async (original) => {
  const { AppError } = await import('../../../src/lib/errors');
  return {
    ...(await original<typeof import('../../../src/server/http')>()),
    requireApiSession: async () => {
      const session = await mocks.session();
      if (!session) throw new AppError('Sign in.', 401, 'UNAUTHORIZED', true);
      return session;
    },
  };
});
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.rate }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/features/staff/server/levels', () => ({ effectiveStaffLevel: mocks.level }));
vi.mock('../../../src/features/staff/server/access', () => ({ requireStaffApi: mocks.staffApi }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL' }) }));
/** A tiny stand-in for the three Lua scripts, keyed by their first comment line, over one in-memory hash. */
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    async eval(script: string, _keys: string[], args: Array<string | number>) {
      if (script.includes('map-place-read')) return [...mocks.hash.entries()].flat();
      if (script.includes('map-place-create')) {
        if (mocks.hash.size >= Number(args[2])) return 'full';
        mocks.hash.set(String(args[0]), String(args[1]));
        return 'ok';
      }
      const raw = mocks.hash.get(String(args[0]));
      if (!raw) return 'missing';
      if (JSON.parse(raw).revision !== args[1]) return 'conflict';
      if (args[2] === '') mocks.hash.delete(String(args[0]));
      else mocks.hash.set(String(args[0]), String(args[2]));
      return 'ok';
    },
  }),
}));

import { PLACE_LIMITS, placeActionSchema, placeMarker, visiblePlaces } from '../../../src/features/map/named-places';
import { getPlaces, postPlace, readPlaces } from '../../../src/features/map/server/named-places';

const MEMBER = { user: { id: '100000000000000001', username: 'member' } };
const MOD = { user: { id: '100000000000000002', username: 'mod', global_name: 'Mod Erator' } };
const place = (patch: Partial<NamedPlace> = {}): NamedPlace => ({
  id: '00000000-0000-4000-8000-000000000001',
  map: 'HaggaBasin',
  x: 100,
  y: -200,
  name: 'Trading post',
  kind: 'trading-post',
  note: null,
  visibility: 'everyone',
  createdAt: '2027-06-01T00:00:00.000Z',
  updatedAt: '2027-06-01T00:00:00.000Z',
  updatedByName: 'Mod',
  revision: '00000000-0000-4000-8000-0000000000aa',
  ...patch,
});
const get = (map: string) => getPlaces(new Request(`https://dashboard.test/api/v2/map/places?map=${map}`));
const post = (body: unknown) =>
  postPlace(
    new Request('https://dashboard.test/api/v2/map/places', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://dashboard.test' },
      body: JSON.stringify(body),
    }),
  );
const create = {
  action: 'create',
  map: 'HaggaBasin',
  x: 10.4,
  y: 20.6,
  name: 'Rally point',
  kind: 'meeting',
  visibility: 'everyone',
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.hash.clear();
  mocks.session.mockResolvedValue(MEMBER);
  mocks.rate.mockResolvedValue({ allowed: true, retryAfter: 0 });
  mocks.level.mockResolvedValue('member');
  mocks.staffApi.mockResolvedValue({ session: MOD, sessionId: 's', level: 'moderator' });
});

describe('named places model (#202)', () => {
  it('shows staff-only places only to staff, one map at a time, by name', () => {
    const places = [
      place({ id: '00000000-0000-4000-8000-000000000002', name: 'Zeta' }),
      place({ id: '00000000-0000-4000-8000-000000000003', name: 'Alpha', visibility: 'staff' }),
      place({ id: '00000000-0000-4000-8000-000000000004', name: 'Deep', map: 'DeepDesert' }),
    ];
    expect(visiblePlaces(places, 'HaggaBasin', false).map((entry) => entry.name)).toEqual(['Zeta']);
    expect(visiblePlaces(places, 'HaggaBasin', true).map((entry) => entry.name)).toEqual(['Alpha', 'Zeta']);
  });

  it('accepts one-line names within the limits and only known kinds and maps', () => {
    expect(placeActionSchema.safeParse(create).success).toBe(true);
    expect(placeActionSchema.safeParse({ ...create, name: 'Two\nlines' }).success).toBe(false);
    expect(placeActionSchema.safeParse({ ...create, name: 'x'.repeat(PLACE_LIMITS.name + 1) }).success).toBe(false);
    expect(placeActionSchema.safeParse({ ...create, kind: 'base' }).success).toBe(false);
    expect(placeActionSchema.safeParse({ ...create, map: 'Arrakeen' }).success).toBe(false);
    expect(placeActionSchema.safeParse({ ...create, x: 9e9 }).success).toBe(false);
    expect(placeActionSchema.safeParse({ ...create, owner: 'x' }).success).toBe(false);
  });

  it('draws a place as a map marker with its kind as sub-type', () => {
    expect(placeMarker(place({ visibility: 'staff' }), [['Note', 'n']])).toEqual({
      type: 'place',
      subtype: 'trading-post',
      id: 'place:00000000-0000-4000-8000-000000000001',
      placeId: '00000000-0000-4000-8000-000000000001',
      name: 'Trading post',
      x: 100,
      y: -200,
      staffOnly: true,
      facts: [['Note', 'n']],
    });
  });
});

describe('named places API (#202)', () => {
  it('lets moderators create, edit and remove places, audits each change and keeps revisions', async () => {
    const created = await (await post({ ...create, note: '  Bring water ' })).json();
    expect(created.place).toMatchObject({ x: 10, y: 21, note: 'Bring water', updatedByName: 'Mod Erator' });
    expect(mocks.staffApi).toHaveBeenCalledWith('moderator', expect.any(Request), 30);
    const edited = await (
      await post({
        ...create,
        action: 'update',
        map: undefined,
        id: created.place.id,
        revision: created.place.revision,
        name: 'Renamed',
        visibility: 'staff',
      })
    ).json();
    expect(edited.place).toMatchObject({ name: 'Renamed', visibility: 'staff' });
    expect(edited.place.revision).not.toBe(created.place.revision);
    // The revision the first editor started from is now stale.
    await expect(
      post({ ...create, action: 'update', map: undefined, id: created.place.id, revision: created.place.revision }),
    ).rejects.toMatchObject({ code: 'MAP_PLACE_CONFLICT' });
    await expect(
      post({ action: 'remove', id: created.place.id, revision: created.place.revision }),
    ).rejects.toMatchObject({
      code: 'MAP_PLACE_CONFLICT',
    });
    await post({ action: 'remove', id: created.place.id, revision: edited.place.revision });
    expect(await readPlaces()).toEqual([]);
    expect(mocks.audit.mock.calls.map(([entry]) => entry.event)).toEqual([
      'map.place_created',
      'map.place_updated',
      'map.place_removed',
    ]);
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({
        actor: MOD.user.id,
        data: expect.objectContaining({ name: 'Renamed', visibility: 'staff' }),
      }),
    );
  });

  it('refuses members, a full list and a missing place', async () => {
    mocks.staffApi.mockRejectedValueOnce(Object.assign(new Error('Staff only'), { statusCode: 403 }));
    await expect(post(create)).rejects.toThrow('Staff only');
    for (let index = 0; index < PLACE_LIMITS.places; index += 1) mocks.hash.set(`k${index}`, '{}');
    await expect(post(create)).rejects.toMatchObject({ code: 'MAP_PLACES_FULL' });
    mocks.hash.clear();
    await expect(
      post({
        action: 'remove',
        id: '00000000-0000-4000-8000-000000000009',
        revision: '00000000-0000-4000-8000-000000000009',
      }),
    ).rejects.toMatchObject({ code: 'MAP_PLACE_NOT_FOUND' });
    expect(mocks.audit).not.toHaveBeenCalled();
  });

  it('reads staff-only places only for fresh staff and skips damaged records', async () => {
    mocks.hash.set(place().id, JSON.stringify(place()));
    const hidden = place({ id: '00000000-0000-4000-8000-000000000005', visibility: 'staff', name: 'Hideout' });
    mocks.hash.set(hidden.id, JSON.stringify(hidden));
    mocks.hash.set('broken', '{oops');
    expect(await (await get('HaggaBasin')).json()).toEqual({ places: [place()], canEdit: false });
    mocks.level.mockResolvedValue('moderator');
    const staff = await (await get('HaggaBasin')).json();
    expect(staff.canEdit).toBe(true);
    expect(staff.places.map((entry: NamedPlace) => entry.name)).toEqual(['Hideout', 'Trading post']);
    // A failed staff check falls back to the member view.
    mocks.level.mockRejectedValueOnce(new Error('discord down'));
    expect((await (await get('HaggaBasin')).json()).places).toHaveLength(1);
    expect((await (await get('DeepDesert')).json()).places).toEqual([]);
    await expect(get('Arrakeen')).rejects.toMatchObject({ statusCode: 400 });
    mocks.rate.mockResolvedValueOnce({ allowed: false, retryAfter: 5 });
    await expect(get('HaggaBasin')).rejects.toMatchObject({ statusCode: 429 });
  });
});
