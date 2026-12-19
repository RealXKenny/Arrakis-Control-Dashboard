import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

/**
 * Bank history downloads (#103) through the real services on a real Redis: the player bank file reads the member's
 * own trade index, the guild bank file pages the guild log. Only the roster check, the read budget and the audit log
 * are stubbed.
 */

const roster = vi.hoisted(() => new Set<string>());
vi.mock('../../src/lib/assert-server', () => ({}));
vi.mock('../../src/server/read-budget', () => ({ spendReadBudget: async () => ({ allowed: true }) }));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('../../src/config/env', async (original) => {
  const actual = await original<typeof import('../../src/config/env')>();
  return { ...actual, getServerEnv: () => ({ ...actual.getServerEnv(), BANK_ENABLED: true }) };
});
vi.mock('../../src/features/guilds/server/member-access', () => ({
  requireGuildMember: async (session: { user: { id: string } }) => {
    if (!roster.has(session.user.id))
      throw Object.assign(new Error('Only guild members can do that.'), {
        statusCode: 403,
        code: 'GUILD_MEMBER_REQUIRED',
      });
    return {
      canEdit: session.user.id === 'leader',
      role: session.user.id === 'leader' ? 100 : 1,
      permissions: { bank: session.user.id === 'leader', projects: false, recruits: false, events: false },
      authorName: session.user.id === 'leader' ? '=Leader' : 'Member',
      memberId: session.user.id === 'leader' ? '1' : '2',
      roster: [{ player_id: '1' }, { player_id: '2' }],
    };
  },
}));

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let guilds: typeof import('../../src/features/bank/server/guild-service');
let exporter: typeof import('../../src/features/bank/server/history-export');
let vault: typeof import('../../src/features/bank/server/vault-store');
const GUILD = 'guild-103';
const session = (id: string) => ({ user: { id, username: id }, guildId: 'discord', roleIds: [] }) as never;
const wide = () => ({ from: Date.now() - 86_400_000, to: Date.now() + 60_000 });
let keys = 0;

beforeAll(async () => {
  direct = connectDirect(target);
  guilds = await import('../../src/features/bank/server/guild-service');
  exporter = await import('../../src/features/bank/server/history-export');
  vault = await import('../../src/features/bank/server/vault-store');
});
beforeEach(async () => {
  await direct.flushdb();
  roster.clear();
  roster.add('leader');
  roster.add('member');
  await vault.vaultStore.apply('leader', { type: 'credit_solaris', key: 'seed', amount: 5000n });
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('bank history downloads (#103)', () => {
  it('exports the guild log for members, with formula-looking names defused', async () => {
    for (const amount of ['100', '200', '300'])
      await guilds.actOnGuildBank(session('leader'), GUILD, {
        action: 'deposit',
        asset: 'solaris',
        amount,
        idempotencyKey: `history-${(keys += 1)}`,
      });
    const csv = await guilds.exportGuildBankHistory(session('member'), GUILD, wide());
    const lines = csv.trim().split('\r\n');
    expect(lines).toHaveLength(4);
    expect(lines.slice(1).map((line) => line.split(',')[2])).toEqual(['300', '200', '100']);
    expect(lines[1]).toContain("'=Leader");
    const none = await guilds.exportGuildBankHistory(session('member'), GUILD, {
      from: Date.now() - 2 * 86_400_000,
      to: Date.now() - 86_400_000,
    });
    expect(none.trim().split('\r\n')).toHaveLength(1);
  });

  it('refuses anyone who is not on the guild roster', async () => {
    await expect(guilds.exportGuildBankHistory(session('outsider'), GUILD, wide())).rejects.toMatchObject({
      statusCode: 403,
    });
  });

  it('exports the member’s own trades and nobody else’s', async () => {
    const { createTrade } = await import('../../src/features/bank/trades/service');
    const store = await import('../../src/features/bank/server/trade-store');
    await createTrade(
      {
        vault: vault.vaultStore,
        trades: store.tradeStore,
        readLot: vault.readLot,
        now: () => Date.now(),
        newCode: () => 'ABCDEF23',
        audit: vi.fn(),
        assertEnabled: () => undefined,
      },
      {
        id: `tr_${'1'.repeat(32)}`,
        proposer: { owner: 'leader', name: 'Leader' },
        offer: { solaris: '250', items: [] },
      },
    );
    const mine = (await exporter.exportBankHistory(session('leader'), wide())).trim().split('\r\n');
    expect(mine).toHaveLength(2);
    expect(mine[1].split(',').slice(1, 4)).toEqual(['trade', '', '250']);
    const theirs = (await exporter.exportBankHistory(session('member'), wide())).trim().split('\r\n');
    expect(theirs).toHaveLength(1);
  });
});
