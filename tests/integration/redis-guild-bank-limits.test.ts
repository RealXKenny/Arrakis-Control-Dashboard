import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { guildBankKeys } from '../../src/lib/redis/keys';

/**
 * Guild bank daily withdrawal limits and officer approval (#104), through the real guild bank service on a real
 * Redis. Only the roster check, the read budget and the audit log are stubbed.
 */

const roles = vi.hoisted(() => ({ byAccount: new Map<string, { role: number; bank: boolean; memberId: string }>() }));
vi.mock('../../src/lib/assert-server', () => ({}));
vi.mock('../../src/server/read-budget', () => ({ spendReadBudget: async () => ({ allowed: true }) }));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('../../src/config/env', async (original) => {
  const actual = await original<typeof import('../../src/config/env')>();
  return { ...actual, getServerEnv: () => ({ ...actual.getServerEnv(), BANK_ENABLED: true }) };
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
const GUILD = 'guild-104';
const session = (id: string) => ({ user: { id }, guildId: 'discord', roleIds: [] }) as never;
const leader = session('leader');
const officer = session('officer');
const officer2 = session('officer2');
const member = session('member');
let keyCounter = 0;
const key = () => `limit-key-${(keyCounter += 1)}`;
const withdraw = (who: never, amount: string, idempotencyKey = key()) =>
  service.actOnGuildBank(who, GUILD, { action: 'withdraw', asset: 'solaris', amount, idempotencyKey });

beforeAll(async () => {
  direct = connectDirect(target);
  service = await import('../../src/features/bank/server/guild-service');
  store = await import('../../src/features/bank/server/guild-store');
});
beforeEach(async () => {
  await direct.flushdb();
  roles.byAccount.clear();
  roles.byAccount.set('leader', { role: 100, bank: true, memberId: '1' });
  roles.byAccount.set('officer', { role: 50, bank: true, memberId: '2' });
  roles.byAccount.set('officer2', { role: 50, bank: true, memberId: '3' });
  roles.byAccount.set('member', { role: 1, bank: false, memberId: '4' });
  await store.applyGuildVaultStep(GUILD, { type: 'credit_solaris', key: 'seed.guild', amount: 10_000n });
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('guild bank daily withdrawal limits (#104)', () => {
  it('changes nothing until the leader sets a limit, and only the leader may set one', async () => {
    expect((await withdraw(officer, '5000')).move?.state).toBe('completed');
    await expect(
      service.actOnGuildBank(officer, GUILD, { action: 'limits', solarisPerDay: '100', itemsPerDay: null }),
    ).rejects.toMatchObject({ code: 'GUILD_LEADER_REQUIRED' });
    await expect(
      service.actOnGuildBank(leader, GUILD, { action: 'limits', solarisPerDay: '0', itemsPerDay: null }),
    ).rejects.toMatchObject({ code: 'INVALID_GUILD_BANK_LIMITS' });
    const saved = await service.actOnGuildBank(leader, GUILD, {
      action: 'limits',
      solarisPerDay: '100',
      itemsPerDay: 5,
    });
    expect(saved.limits).toEqual({ solarisPerDay: '100', itemsPerDay: 5 });
    expect(await direct.ttl(guildBankKeys.limits(GUILD))).toBe(-1);
    const view = await service.loadGuildBank(officer, GUILD);
    expect(view.limits).toEqual({ solarisPerDay: '100', itemsPerDay: 5 });
    // Withdrawals are counted even before a limit exists, so a limit set mid-day covers the whole day.
    expect(view.allowance).toMatchObject({ solarisUsed: '5000', itemsUsed: 0 });
    expect((await service.loadGuildBank(leader, GUILD)).allowance).toBeNull();
    expect((await service.loadGuildBank(member, GUILD)).allowance).toBeNull();
    // Clearing both removes the document: back to no limits.
    await service.actOnGuildBank(leader, GUILD, { action: 'limits', solarisPerDay: null, itemsPerDay: null });
    expect(await direct.exists(guildBankKeys.limits(GUILD))).toBe(0);
  });

  it('holds a withdrawal past the limit for another manager, who approves it, and logs who approved', async () => {
    await service.actOnGuildBank(leader, GUILD, { action: 'limits', solarisPerDay: '100', itemsPerDay: null });
    expect((await withdraw(officer, '60')).move?.state).toBe('completed');

    const retryKey = key();
    const held = await withdraw(officer, '50', retryKey);
    expect(held.overLimit).toBe(true);
    expect(held.move).toBeUndefined();
    expect(held.request).toMatchObject({ status: 'pending', overLimit: true, canDecide: false, amount: '50' });
    // A retried click finds the same request rather than making a second one.
    expect((await withdraw(officer, '50', retryKey)).request?.id).toBe(held.request?.id);
    expect((await service.loadGuildBank(officer, GUILD)).allowance?.solarisUsed).toBe('60');
    expect((await service.loadGuildBank(officer, GUILD)).solaris).toBe('9940');

    // Four eyes: the officer cannot decide their own request; another officer can.
    await expect(
      service.actOnGuildBank(officer, GUILD, { action: 'approve', requestId: held.request!.id }),
    ).rejects.toMatchObject({ code: 'GUILD_BANK_SELF_APPROVAL' });
    const view = await service.loadGuildBank(officer2, GUILD);
    expect(view.requests.find((row) => row.id === held.request!.id)?.canDecide).toBe(true);
    const approved = await service.actOnGuildBank(officer2, GUILD, { action: 'approve', requestId: held.request!.id });
    expect(approved.move).toMatchObject({ state: 'completed', overLimit: true, approvedByName: 'OFFICER2' });
    const log = (await service.loadGuildBank(officer, GUILD)).log;
    expect(log[0]).toMatchObject({ memberName: 'OFFICER', approvedByName: 'OFFICER2', overLimit: true });
    // Ordinary direct withdrawals carry no approver.
    expect(log[1]).toMatchObject({ approvedByName: null, overLimit: false });
  });

  it('lets a declined over-limit request move nothing', async () => {
    await service.actOnGuildBank(leader, GUILD, { action: 'limits', solarisPerDay: '10', itemsPerDay: null });
    const held = await withdraw(officer, '11');
    const denied = await service.actOnGuildBank(leader, GUILD, {
      action: 'deny',
      requestId: held.request!.id,
      reason: 'too much',
    });
    expect(denied.request).toMatchObject({ status: 'denied', deciderName: 'LEADER', overLimit: true });
    expect((await service.loadGuildBank(officer, GUILD)).solaris).toBe('10000');
  });

  it('never limits the leader', async () => {
    await service.actOnGuildBank(leader, GUILD, { action: 'limits', solarisPerDay: '1', itemsPerDay: null });
    expect((await withdraw(leader, '9000')).move?.state).toBe('completed');
  });

  it('lets only one of two simultaneous withdrawals fit under the limit', async () => {
    await service.actOnGuildBank(leader, GUILD, { action: 'limits', solarisPerDay: '100', itemsPerDay: null });
    const results = await Promise.all([withdraw(officer, '60'), withdraw(officer, '60')]);
    expect(results.filter((result) => result.move?.state === 'completed')).toHaveLength(1);
    expect(results.filter((result) => result.overLimit)).toHaveLength(1);
  });

  it('gives back the allowance of a withdrawal that moved nothing', async () => {
    await service.actOnGuildBank(leader, GUILD, { action: 'limits', solarisPerDay: '50000', itemsPerDay: null });
    const failed = await withdraw(officer, '20000');
    expect(failed.move).toMatchObject({ state: 'failed', failureCode: 'INSUFFICIENT_GUILD_FUNDS' });
    expect((await service.loadGuildBank(officer, GUILD)).allowance?.solarisUsed).toBe('0');
  });

  it('forbids self-approval of an ordinary request too', async () => {
    const request = await service.actOnGuildBank(officer, GUILD, {
      action: 'request',
      asset: 'solaris',
      amount: '5',
    });
    await expect(
      service.actOnGuildBank(officer, GUILD, { action: 'approve', requestId: request.request!.id }),
    ).rejects.toMatchObject({ code: 'GUILD_BANK_SELF_APPROVAL' });
  });
});
