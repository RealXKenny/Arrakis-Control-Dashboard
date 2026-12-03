import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  request: vi.fn(),
  grant: vi.fn(),
  delivery: vi.fn(() => true),
  audit: vi.fn(async () => undefined),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test', ADVENT_CALENDAR: true }),
}));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/features/seasons/server/delivery-gateway', () => ({
  deliveryAvailable: mocks.delivery,
  deliveryGateway: { grant: mocks.grant },
}));

import {
  claimDoor,
  deliverQueuedGifts,
  memberClaims,
  resetAdventForTests,
} from '../../../src/features/advent/server/claims';

const DEC_3 = Date.parse('2026-12-03T18:00:00Z');
const offline = { pawnId: '101', onlineStatus: 'Offline' };
const online = { pawnId: '101', onlineStatus: 'Online' };

beforeEach(() => {
  resetAdventForTests();
  for (const mock of [mocks.request, mocks.grant, mocks.audit]) mock.mockReset();
  mocks.delivery.mockReturnValue(true);
});

describe('advent claims', () => {
  it('delivers an opened door at once when the character is offline, and only once', async () => {
    mocks.grant.mockResolvedValue('delivered');
    expect(await claimDoor('u1', 3, offline, DEC_3)).toBe('delivered');
    expect(mocks.grant).toHaveBeenCalledWith('101', {
      type: 'item',
      itemId: 'HealthPack_Channeled_2',
      quantity: 5,
      quality: 0,
    });
    expect(await claimDoor('u1', 3, offline, DEC_3)).toBe('delivered');
    expect(mocks.grant).toHaveBeenCalledTimes(1);
    expect(await memberClaims('u1', DEC_3)).toEqual({ 3: 'delivered' });
  });

  it('refuses doors that have not opened yet', async () => {
    await expect(claimDoor('u1', 4, offline, DEC_3)).rejects.toMatchObject({ code: 'DOOR_LOCKED' });
    await expect(claimDoor('u1', 26, offline, DEC_3)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(mocks.grant).not.toHaveBeenCalled();
  });

  it('queues the gift while in game and the worker delivers it once the character logs out', async () => {
    expect(await claimDoor('u1', 1, online, DEC_3)).toBe('queued');
    expect(mocks.grant).not.toHaveBeenCalled();

    mocks.request.mockResolvedValue({ rows: [{ actor_id: 101, online_status: 'Online' }], totalCount: 1 });
    expect(await deliverQueuedGifts(DEC_3)).toEqual({ delivered: 0, waiting: 1 });
    expect(mocks.grant).not.toHaveBeenCalled();

    mocks.request.mockResolvedValue({ rows: [], totalCount: 0 });
    mocks.grant.mockResolvedValue('delivered');
    expect(await deliverQueuedGifts(DEC_3)).toEqual({ delivered: 1, waiting: 0 });
    expect(await memberClaims('u1', DEC_3)).toEqual({ 1: 'delivered' });
    expect(await deliverQueuedGifts(DEC_3)).toEqual({ delivered: 0, waiting: 0 });
    expect(mocks.grant).toHaveBeenCalledTimes(1);
  });

  it('never resends a delivery the Console did not confirm', async () => {
    mocks.grant.mockResolvedValue('uncertain');
    expect(await claimDoor('u1', 2, offline, DEC_3)).toBe('uncertain');
    expect(await claimDoor('u1', 2, offline, DEC_3)).toBe('uncertain');
    mocks.request.mockResolvedValue({ rows: [], totalCount: 0 });
    expect(await deliverQueuedGifts(DEC_3)).toEqual({ delivered: 0, waiting: 0 });
    expect(mocks.grant).toHaveBeenCalledTimes(1);
  });

  it('gives one gift per character per door, whichever account opens it', async () => {
    mocks.grant.mockResolvedValue('delivered');
    await claimDoor('u1', 1, offline, DEC_3);
    await expect(claimDoor('u2', 1, offline, DEC_3)).rejects.toMatchObject({ code: 'ADVENT_CONFLICT' });
    expect(await claimDoor('u2', 2, offline, DEC_3)).toBe('delivered');
    expect(mocks.grant).toHaveBeenCalledTimes(2);
  });

  it('keeps claims queued while in-game delivery is not configured', async () => {
    mocks.delivery.mockReturnValue(false);
    expect(await claimDoor('u1', 1, offline, DEC_3)).toBe('queued');
    expect(await deliverQueuedGifts(DEC_3)).toEqual({ delivered: 0, waiting: 0 });
    mocks.delivery.mockReturnValue(true);
    mocks.request.mockResolvedValue({ rows: [], totalCount: 0 });
    mocks.grant.mockResolvedValue('delivered');
    expect(await deliverQueuedGifts(DEC_3)).toEqual({ delivered: 1, waiting: 0 });
  });
});
