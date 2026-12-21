import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  env: vi.fn(() => ({ LOG_LEVEL: 'INFO' }) as Record<string, unknown>),
  member: vi.fn(async (id: string) => (id === '301914254000000001' ? { username: 'kenny', roles: [] } : null)),
  audit: vi.fn(async () => [] as unknown[]),
  twoStep: vi.fn(async () => ({ enrolled: true })),
}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: mocks.env }));
vi.mock('../../../src/features/auth/server/discord-roles', () => ({
  readGuildMember: mocks.member,
  parseRoleIds: (value?: string) => (value ? value.split(',') : undefined),
}));
vi.mock('../../../src/lib/security/audit', () => ({ readAuditSince: mocks.audit }));
vi.mock('../../../src/features/admin/server/two-step', () => ({ twoStepStatus: mocks.twoStep }));

import { bucketCounts, ownerDashboard, settle } from '../../../src/features/staff/server/dashboard';
import { compactSolaris, ago } from '../../../src/features/staff/components/staff-dashboard';
import { eventLabel, outcomeState } from '../../../src/features/staff/components/staff-format';

const DAY = 86_400_000;

describe('staff dashboard helpers', () => {
  it('counts events into buckets, oldest first, ignoring events outside the window', () => {
    const now = 10 * DAY;
    const series = bucketCounts([now - 1, now, now - DAY - 1, now - 3 * DAY - 1, now + 5], now, DAY, 3, (at) =>
      String(at / DAY),
    );
    expect(series).toEqual([
      { label: '7', value: 0 },
      { label: '8', value: 1 },
      { label: '9', value: 2 },
    ]);
  });

  it('settles a slow or failing source to null without throwing', async () => {
    await expect(settle(Promise.resolve(3))).resolves.toBe(3);
    await expect(settle(Promise.reject(new Error('down')))).resolves.toBeNull();
    await expect(settle(new Promise(() => undefined), 5)).resolves.toBeNull();
    await expect(settle(async () => 'lazy')).resolves.toBe('lazy');
  });

  it('formats Solaris, ages and audit event names', () => {
    expect(compactSolaris('999')).toBe('999');
    expect(compactSolaris('1250000')).toBe('1.2M');
    expect(compactSolaris('12345678901234567890')).toMatch(/B$/);
    expect(compactSolaris('not a number')).toBe('not a number');
    expect(ago(Date.now() - 5 * 60_000)).toBe('5 min ago');
    expect(ago(null)).toBe('—');
    expect(eventLabel('staff.member_timeout')).toBe('Member timeout');
    expect(outcomeState('denied')).toBe('warn');
    expect(outcomeState('success')).toBe('good');
  });
});

describe('owner dashboard', () => {
  it('scores security settings and never returns setting values', async () => {
    mocks.env.mockReturnValue({
      LOG_LEVEL: 'INFO',
      OWNER_DISCORD_USER_IDS: '301914254000000001',
      DISCORD_BOT_TOKEN: 'secret-bot-token',
      AUDIT_LOG_REDIS: true,
      VERIFIED_MEMBER_ROLE_ID: '1',
      MODERATOR_DISCORD_ROLE_IDS: '1,2',
    });
    const data = await ownerDashboard('301914254000000001', 20 * DAY);
    // Missing: staff two-step switch (20) and backups (10).
    expect(data.score.value).toBe(70);
    expect(data.score.checks.filter((check) => !check.ok).map((check) => check.weight)).toEqual([20, 10]);
    expect(data.roster).toEqual([expect.objectContaining({ name: 'kenny', inServer: true, tier: 'Owner' })]);
    expect(data.tierRoles.find((row) => row.tier === 'Moderator')?.roles).toBe(2);
    expect(data.staffActions?.total14d).toBe(0);
    expect(JSON.stringify(data)).not.toContain('secret-bot-token');
  });
});
