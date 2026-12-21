import { describe, expect, it } from 'vitest';
import { communityXpProblem } from '../../../src/features/bot/community-xp';

describe('community XP settings', () => {
  const boost = { id: 'a', startsAt: 0, endsAt: 48 * 3_600_000 };
  const role = { level: 5, roleId: '300000000000000001' };

  it('accepts a weekend boost and distinct level roles', () => {
    expect(communityXpProblem([boost], [role])).toBeNull();
  });

  it('refuses a boost that is too short or long, and repeated levels or roles', () => {
    expect(communityXpProblem([{ ...boost, endsAt: 60_000 }], [])).not.toBeNull();
    expect(communityXpProblem([{ ...boost, endsAt: 8 * 24 * 3_600_000 }], [])).not.toBeNull();
    expect(communityXpProblem([], [role, { ...role, roleId: '300000000000000002' }])).not.toBeNull();
    expect(communityXpProblem([], [role, { ...role, level: 6 }])).not.toBeNull();
  });
});
