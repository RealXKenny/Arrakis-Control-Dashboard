import { describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({ days: 30 }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ MARKETPLACE_LISTING_DAYS: env.days, LOG_LEVEL: 'INFO' }),
}));
import { listingState, publiclyVisible, type ListingStates } from '../../../src/features/bases/server/listing-state';

const DAY = 86_400_000;
const published = '2026-11-01T00:00:00.000Z';
const states = (renewed?: number, moderation?: ListingStates['moderation']): ListingStates => ({
  renewed: new Map(renewed ? [['a', renewed]] : []),
  moderation: moderation ?? new Map(),
});

describe('marketplace listing lifecycle (#22)', () => {
  it('expires a listing after its lifetime unless renewed', () => {
    const start = Date.parse(published);
    const summary = { id: 'a', publishedAt: published };
    expect(listingState(summary, states(), start + 29 * DAY)).toMatchObject({
      expired: false,
      expiresAt: start + 30 * DAY,
    });
    expect(publiclyVisible(listingState(summary, states(), start + 31 * DAY))).toBe(false);
    const renewed = start + 20 * DAY;
    expect(listingState(summary, states(renewed), start + 31 * DAY)).toMatchObject({
      expired: false,
      expiresAt: renewed + 30 * DAY,
    });
  });

  it('never expires when the lifetime is 0, but moderation still hides', () => {
    env.days = 0;
    const summary = { id: 'a', publishedAt: published };
    expect(listingState(summary, states(), Date.parse(published) + 3650 * DAY)).toMatchObject({
      expired: false,
      expiresAt: null,
    });
    const hidden = listingState(
      summary,
      states(undefined, new Map([['a', { status: 'hidden', reason: 'Spam', at: published }]])),
    );
    expect(publiclyVisible(hidden)).toBe(false);
    env.days = 30;
  });
});
