import { describe, expect, it, vi } from 'vitest';
import type { PersonalRecap } from '../../../src/features/unwrapped/model';

vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));

import { deleteShare, readShare, saveShare } from '../../../src/features/unwrapped/server/share';

const recap: PersonalRecap = {
  year: 2026,
  linked: true,
  character: 'Stilgar',
  dungeons: {
    records: 1,
    dungeons: 1,
    serverRecords: 0,
    fastest: { dungeonId: 'd', difficulty: 1, durationMs: 1000, party: ['Chani', 'Stilgar'] },
  },
  solaris: null,
  journey: null,
  tracking: false,
};

describe('shared Unwrapped links', () => {
  it('keeps one link per member, drops other players, and stops when turned off', async () => {
    const first = await saveShare('123456789012345678', recap);
    expect((await readShare(first.slug))?.recap.dungeons?.fastest?.party).toEqual([]);
    expect((await readShare(first.slug))?.recap.tracking).toBeNull();
    expect((await saveShare('123456789012345678', recap)).slug).toBe(first.slug);
    await deleteShare('123456789012345678');
    expect(await readShare(first.slug)).toBeNull();
    expect(await readShare('not-a-link')).toBeNull();
  });
});
