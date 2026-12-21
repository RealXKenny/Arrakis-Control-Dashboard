import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  profile: vi.fn(),
  world: vi.fn(),
  layout: vi.fn(),
}));

vi.mock('../../../src/features/portal/server/load', () => ({
  loadPortalProfile: state.profile,
  loadWorld: state.world,
}));
vi.mock('../../../src/features/portal/server/layout-store', () => ({ readPortalLayout: state.layout }));

import { startPortalReads } from '../../../src/features/portal/server/portal-reads';

const session = { user: { id: 'user-1' } } as Parameters<typeof startPortalReads>[0];

describe('startPortalReads', () => {
  beforeEach(() => {
    state.profile.mockReset();
    state.world.mockReset();
    state.layout.mockReset();
  });

  it('starts each Portal read once, in parallel, before any card waits', async () => {
    state.profile.mockResolvedValue({ status: 'ok' });
    state.world.mockResolvedValue({ map: 'DeepDesert' });
    state.layout.mockResolvedValue({ version: 1 });

    const reads = startPortalReads(session, 'DeepDesert');

    expect(state.profile).toHaveBeenCalledTimes(1);
    expect(state.profile).toHaveBeenCalledWith(session);
    expect(state.world).toHaveBeenCalledTimes(1);
    expect(state.world).toHaveBeenCalledWith('DeepDesert');
    expect(state.layout).toHaveBeenCalledTimes(1);
    expect(state.layout).toHaveBeenCalledWith('user-1');

    // Several cards awaiting the same read share it; nothing is read twice.
    await Promise.all([reads.profile, reads.profile, reads.world, reads.preferences]);
    expect(state.profile).toHaveBeenCalledTimes(1);
    expect(state.world).toHaveBeenCalledTimes(1);
    await expect(reads.preferences).resolves.toEqual({ record: { version: 1 }, available: true });
  });

  it('keeps a failed layout read as "settings unavailable", as before', async () => {
    state.profile.mockResolvedValue({ status: 'ok' });
    state.world.mockResolvedValue(null);
    state.layout.mockRejectedValue(new Error('redis down'));

    await expect(startPortalReads(session, 'HaggaBasin').preferences).resolves.toEqual({
      record: null,
      available: false,
    });
  });

  it('still hands a world failure to the card that awaits it, without an unhandled rejection first', async () => {
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    state.profile.mockResolvedValue({ status: 'ok' });
    state.world.mockRejectedValue(new Error('console down'));
    state.layout.mockResolvedValue(null);

    const reads = startPortalReads(session, 'HaggaBasin');
    await new Promise((resolve) => setTimeout(resolve, 0));

    await expect(reads.world).rejects.toThrow('console down');
    expect(unhandled).not.toHaveBeenCalled();
    process.off('unhandledRejection', unhandled);
  });
});
