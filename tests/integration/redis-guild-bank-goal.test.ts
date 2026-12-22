import { easternDay } from '../../src/lib/time/eastern';
import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { guildBankKeys } from '../../src/lib/redis/keys';

/**
 * Guild bank savings goal (#129), through the real guild bank service on a real Redis. Only the roster check, the read
 * budget and the audit log are stubbed. The bank is switched off here on purpose: a goal moves nothing, so managers
 * can set it while deposits and withdrawals are refused.
 */

const roles = vi.hoisted(() => ({ byAccount: new Map<string, { role: number; bank: boolean; memberId: string }>() }));
const audit = vi.hoisted(() => ({ recordAudit: vi.fn() }));
vi.mock('../../src/lib/assert-server', () => ({}));
vi.mock('../../src/server/read-budget', () => ({ spendReadBudget: async () => ({ allowed: true }) }));
vi.mock('../../src/lib/security/audit', () => audit);
vi.mock('../../src/config/env', async (original) => {
  const actual = await original<typeof import('../../src/config/env')>();
  return { ...actual, getServerEnv: () => ({ ...actual.getServerEnv(), BANK_ENABLED: false }) };
});
vi.mock('../../src/features/guilds/server/member-access', () => ({
  requireGuildMember: async (session: { user: { id: string } }) => {
    const entry = roles.byAccount.get(session.user.id);
    if (!entry) throw Object.assign(new Error('not a member'), { statusCode: 403 });
    return {
      canEdit: entry.role === 100,
      role: entry.role,
      permissions: { bank: entry.bank, projects: false, recruits: false, events: false },
      authorName: session.user.id.toUpperCase(),
      memberId: entry.memberId,
      roster: [...roles.byAccount.values()].map((row) => ({ player_id: row.memberId })),
    };
  },
}));

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let service: typeof import('../../src/features/bank/server/guild-service');
let store: typeof import('../../src/features/bank/server/guild-store');
const GUILD = 'guild-129';
const session = (id: string) => ({ user: { id }, guildId: 'discord', roleIds: [] }) as never;
const leader = session('leader');
const officer = session('officer');
const member = session('member');
// 30 days after today in New York, where the deadline day is counted.
const nextMonth = () =>
  new Date(Date.parse(`${easternDay(Date.now())}T00:00:00Z`) + 30 * 86_400_000).toISOString().slice(0, 10);

beforeAll(async () => {
  direct = connectDirect(target);
  service = await import('../../src/features/bank/server/guild-service');
  store = await import('../../src/features/bank/server/guild-store');
});
beforeEach(async () => {
  await direct.flushdb();
  audit.recordAudit.mockClear();
  roles.byAccount.clear();
  roles.byAccount.set('leader', { role: 100, bank: true, memberId: '1' });
  roles.byAccount.set('officer', { role: 50, bank: true, memberId: '2' });
  roles.byAccount.set('member', { role: 1, bank: false, memberId: '3' });
  await store.applyGuildVaultStep(GUILD, { type: 'credit_solaris', key: 'seed.guild', amount: 2_500n });
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('guild bank savings goal (#129)', () => {
  it('has no goal until a manager sets one, and every member then sees progress from the guild Solaris', async () => {
    expect((await service.loadGuildBank(member, GUILD)).goal).toBeNull();
    const deadline = nextMonth();
    const saved = await service.actOnGuildBank(officer, GUILD, {
      action: 'goal',
      name: ' New  base ',
      amount: '10000',
      deadline,
    });
    expect(saved.goal).toEqual({ name: 'New base', amount: '10000', deadline });
    expect(await direct.ttl(guildBankKeys.goal(GUILD))).toBe(-1);
    const view = await service.loadGuildBank(member, GUILD);
    expect(view.goal).toMatchObject({
      name: 'New base',
      amount: '10000',
      deadline,
      updatedByName: 'OFFICER',
      progress: { percent: 25, remaining: '7500', reached: false, daysLeft: 30 },
    });
    expect(audit.recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'guild_bank.goal_updated', actor: 'officer', outcome: 'success' }),
    );
  });

  it('moves with the vault: progress is read from the balance, never stored', async () => {
    await service.actOnGuildBank(leader, GUILD, { action: 'goal', name: 'Thopter', amount: '3000', deadline: null });
    expect((await service.loadGuildBank(member, GUILD)).goal?.progress).toMatchObject({ percent: 83, reached: false });
    await store.applyGuildVaultStep(GUILD, { type: 'credit_solaris', key: 'seed.more', amount: 600n });
    expect((await service.loadGuildBank(member, GUILD)).goal?.progress).toEqual({
      percent: 100,
      remaining: '0',
      reached: true,
      daysLeft: null,
    });
    expect(Object.keys(JSON.parse((await direct.get(guildBankKeys.goal(GUILD)))!))).not.toContain('progress');
  });

  it('refuses members without the Guild bank permission and invalid goals, and changes nothing', async () => {
    await expect(
      service.actOnGuildBank(member, GUILD, { action: 'goal', name: 'Mine', amount: '10', deadline: null }),
    ).rejects.toMatchObject({ code: 'GUILD_BANK_MANAGER_REQUIRED', statusCode: 403 });
    await expect(service.actOnGuildBank(member, GUILD, { action: 'goal', clear: true })).rejects.toMatchObject({
      code: 'GUILD_BANK_MANAGER_REQUIRED',
    });
    for (const bad of [
      { name: '', amount: '10', deadline: null },
      { name: 'Goal', amount: '0', deadline: null },
      { name: 'Goal', amount: '10', deadline: '2020-01-01' },
      { name: 'Goal', amount: '10', deadline: '2027-02-30' },
    ])
      await expect(service.actOnGuildBank(leader, GUILD, { action: 'goal', ...bad })).rejects.toMatchObject({
        code: 'INVALID_GUILD_BANK_GOAL',
        statusCode: 400,
      });
    expect(await direct.exists(guildBankKeys.goal(GUILD))).toBe(0);
  });

  it('lets a manager replace and clear the goal', async () => {
    await service.actOnGuildBank(leader, GUILD, { action: 'goal', name: 'First', amount: '10', deadline: null });
    await service.actOnGuildBank(officer, GUILD, { action: 'goal', name: 'Second', amount: '20', deadline: null });
    expect((await service.loadGuildBank(member, GUILD)).goal).toMatchObject({ name: 'Second', amount: '20' });
    expect((await service.actOnGuildBank(officer, GUILD, { action: 'goal', clear: true })).goal).toBeNull();
    expect(await direct.exists(guildBankKeys.goal(GUILD))).toBe(0);
    expect((await service.loadGuildBank(member, GUILD)).goal).toBeNull();
  });

  it('reports a damaged goal as unavailable instead of showing no goal', async () => {
    await direct.set(guildBankKeys.goal(GUILD), '{"name":"x","amount":"-1"}');
    await expect(service.loadGuildBank(member, GUILD)).rejects.toMatchObject({
      code: 'GUILD_BANK_GOAL_UNAVAILABLE',
      statusCode: 503,
    });
  });

  it('still refuses deposits while the bank is closed', async () => {
    await expect(
      service.actOnGuildBank(officer, GUILD, {
        action: 'deposit',
        asset: 'solaris',
        amount: '10',
        idempotencyKey: 'goal-closed-1',
      }),
    ).rejects.toMatchObject({ code: 'FEATURE_DISABLED' });
  });
});
