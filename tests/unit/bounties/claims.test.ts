import { describe, expect, it } from 'vitest';
import { CLAIM_FEED_WINDOW_MS, claimsFrom } from '../../../src/features/bounties/server/claims';
import type { Bounty } from '../../../src/features/bounties/server/engine';

const NOW = Date.parse('2026-12-08T20:00:00.000Z');

function bounty(id: string, patch: Partial<Bounty>): Bounty {
  return {
    id: `bt_${id.repeat(16)}`,
    rev: 3,
    state: 'claimed',
    poster: { owner: '100000000000000001', name: 'Poster Secret', ids: ['111'] },
    target: { id: '222', name: 'Feyd' },
    amount: '25000',
    createdAt: NOW - 3 * 86_400_000,
    updatedAt: NOW,
    expiresAt: NOW + 86_400_000,
    kill: { id: 'k1', at: NOW - 7_200_000, killerId: '333', killerName: 'Paul' },
    claimant: { owner: '100000000000000002', name: 'Paul' },
    claimedAt: NOW - 3_600_000,
    ...patch,
  };
}

describe('bounty claim feed (#73)', () => {
  it('lists paid bounties of the last day, oldest first, with names only', () => {
    const claims = claimsFrom(
      [
        bounty('a1', { claimedAt: NOW - 60_000 }),
        bounty('b2', { claimedAt: NOW - 3_600_000, kill: null }),
        bounty('c3', { claimedAt: NOW - CLAIM_FEED_WINDOW_MS - 1 }),
        bounty('d4', { state: 'expired', claimedAt: undefined }),
        bounty('e5', { state: 'paying', claimedAt: undefined }),
      ],
      NOW,
    );
    expect(claims).toEqual([
      {
        id: `bt_${'b2'.repeat(16)}`,
        targetName: 'Feyd',
        hunterName: null,
        amount: '25000',
        claimedAt: '2026-12-08T19:00:00.000Z',
      },
      {
        id: `bt_${'a1'.repeat(16)}`,
        targetName: 'Feyd',
        hunterName: 'Paul',
        amount: '25000',
        claimedAt: '2026-12-08T19:59:00.000Z',
      },
    ]);
    // The poster stays anonymous and no Discord or Console id leaves the server.
    const text = JSON.stringify(claims);
    for (const hidden of ['Poster Secret', '100000000000000001', '100000000000000002', '222', '333'])
      expect(text).not.toContain(hidden);
  });
});
