import { describe, expect, it } from 'vitest';
import { bountyHistory, bountyHistoryCounts, type PublicBounty } from '../../../src/features/bounties/model';
import { publicBounty } from '../../../src/features/bounties/server/service';
import type { Bounty } from '../../../src/features/bounties/server/engine';

/* #127: bounty expiry and refunds history. */
const row = (id: string, state: PublicBounty['state'], endedAt: number | null, createdAt = 0): PublicBounty => ({
  id,
  targetName: id,
  amount: '1000',
  state,
  createdAt,
  expiresAt: 0,
  kill: null,
  claimedAt: null,
  mine: true,
  posterName: 'Me',
  collectable: false,
  endedAt,
  endReason: null,
});

describe('bounty history', () => {
  const mine = [
    row('open', 'open', null),
    row('won', 'won', null),
    row('paid', 'claimed', 30),
    row('late', 'expired', 50),
    row('down', 'cancelled', 10),
    row('refunding', 'expired', null),
  ];

  it('lists only finished bounties, refunds in progress first, then the most recently ended', () => {
    expect(bountyHistory(mine).map((bounty) => bounty.id)).toEqual(['refunding', 'late', 'paid', 'down']);
    expect(bountyHistory(mine, 'expired').map((bounty) => bounty.id)).toEqual(['refunding', 'late']);
    expect(bountyHistory(mine, 'claimed').map((bounty) => bounty.id)).toEqual(['paid']);
    expect(bountyHistory(mine, 'cancelled').map((bounty) => bounty.id)).toEqual(['down']);
  });

  it('counts each filter', () => {
    expect(bountyHistoryCounts(mine)).toEqual({ all: 4, claimed: 1, expired: 2, cancelled: 1 });
    expect(bountyHistoryCounts([])).toEqual({ all: 0, claimed: 0, expired: 0, cancelled: 0 });
  });
});

describe('public bounty end time and reason', () => {
  const base: Bounty = {
    id: 'b1',
    rev: 3,
    state: 'open',
    poster: { owner: 'poster', name: 'Poster', ids: ['p1'] },
    target: { id: 't1', name: 'Target' },
    amount: '2000',
    createdAt: 1,
    updatedAt: 500,
    expiresAt: 400,
  };
  const poster = { owner: 'poster', ids: new Set<string>(), name: null, staff: false };
  const stranger = { owner: 'someone', ids: new Set<string>(), name: null, staff: false };
  const staff = { ...stranger, staff: true };

  it('gives a refunded bounty its refund time and a collected one its claim time', () => {
    expect(publicBounty({ ...base, state: 'expired', endedBy: 'expired' }, poster)).toMatchObject({
      state: 'expired',
      endedAt: 500,
      endReason: 'expired',
    });
    expect(publicBounty({ ...base, state: 'claimed', claimedAt: 450 }, poster)).toMatchObject({ endedAt: 450 });
  });

  it('has no end time while running or while the refund is still on its way', () => {
    expect(publicBounty(base, poster).endedAt).toBeNull();
    expect(publicBounty({ ...base, state: 'refunding', endedBy: 'poster' }, poster)).toMatchObject({
      state: 'cancelled',
      endedAt: null,
      endReason: 'poster',
    });
  });

  it('shows why a bounty ended only to its poster and staff', () => {
    const removed = { ...base, state: 'cancelled' as const, endedBy: 'staff' as const };
    expect(publicBounty(removed, stranger).endReason).toBeNull();
    expect(publicBounty(removed, staff).endReason).toBe('staff');
    expect(publicBounty(removed, poster).endReason).toBe('staff');
  });
});
