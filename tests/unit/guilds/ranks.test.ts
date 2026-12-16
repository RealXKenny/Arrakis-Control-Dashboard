import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RANK_PERMISSIONS,
  canonicalRankPermissions,
  permissionsForRole,
  rankPermissionsInputSchema,
  storedRankPermissionsSchema,
} from '../../../src/features/guilds/ranks';

describe('guild rank permissions model (#116)', () => {
  it('keeps the pre-#116 behaviour by default: officers manage the bank, everything else is leader-only', () => {
    expect(permissionsForRole(50, DEFAULT_RANK_PERMISSIONS)).toEqual({
      bank: true,
      projects: false,
      recruits: false,
      events: false,
    });
    expect(Object.values(permissionsForRole(1, DEFAULT_RANK_PERMISSIONS)).some(Boolean)).toBe(false);
  });

  it('always gives the leader everything, even when a document lists nothing', () => {
    expect(permissionsForRole(100, { officer: [], member: [] })).toEqual({
      bank: true,
      projects: true,
      recruits: true,
      events: true,
    });
  });

  it('gives unknown, missing and in-between ranks nothing, whatever officers and members hold', () => {
    const generous = { officer: ['bank', 'projects', 'recruits', 'events'], member: ['events'] } as const;
    for (const role of [null, 2, 49, 51, 99])
      expect(
        Object.values(permissionsForRole(role, { officer: [...generous.officer], member: [...generous.member] })),
      ).not.toContain(true);
  });

  it('applies each rank’s own list only', () => {
    const ranks = { officer: ['events' as const], member: ['projects' as const] };
    expect(permissionsForRole(50, ranks)).toMatchObject({ events: true, projects: false, bank: false });
    expect(permissionsForRole(1, ranks)).toMatchObject({ events: false, projects: true, bank: false });
  });

  it('rejects unknown permissions, duplicates, extra ranks and leader settings', () => {
    const ok = { revision: null, ranks: { officer: ['bank'], member: [] } };
    expect(rankPermissionsInputSchema.safeParse(ok).success).toBe(true);
    expect(rankPermissionsInputSchema.safeParse({ ...ok, ranks: { officer: ['admin'], member: [] } }).success).toBe(
      false,
    );
    expect(
      rankPermissionsInputSchema.safeParse({ ...ok, ranks: { officer: ['bank', 'bank'], member: [] } }).success,
    ).toBe(false);
    expect(
      rankPermissionsInputSchema.safeParse({ ...ok, ranks: { officer: [], member: [], leader: [] } }).success,
    ).toBe(false);
    expect(rankPermissionsInputSchema.safeParse({ ...ok, revision: 'not-a-uuid' }).success).toBe(false);
    expect(
      storedRankPermissionsSchema.safeParse({
        guildId: '2',
        revision: crypto.randomUUID(),
        ranks: { officer: [], member: [] },
        updatedAt: new Date().toISOString(),
        updatedBy: 'Leader',
        extra: true,
      }).success,
    ).toBe(false);
  });

  it('stores permissions in one canonical order', () => {
    expect(canonicalRankPermissions({ officer: ['events', 'bank'], member: ['recruits', 'projects'] })).toEqual({
      officer: ['bank', 'events'],
      member: ['projects', 'recruits'],
    });
  });
});
