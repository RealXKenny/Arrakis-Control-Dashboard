import { beforeEach, describe, expect, it, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { createSeasonFixture } from '../../helpers/seasons-redis.mjs';
import { seasonTemplate } from '../../../src/features/seasons/contracts';
const mock = vi.hoisted(() => ({
  reply: null as ReturnType<typeof createSeasonFixture>,
  enabled: true,
  linked: vi.fn(),
  grant: vi.fn(),
  balance: vi.fn(),
  limit: vi.fn(),
}));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    command: async ([op, key, ...args]: (string | number)[]) =>
      mock.reply(String(op), String(key), args.map(String))?.value,
    eval: async (script: string, keys: string[], args: (string | number)[]) =>
      mock.reply('EVAL', script, [String(keys.length), ...keys, ...args.map(String)])?.value,
  }),
}));
vi.mock('../../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: mock.linked }));
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: mock.limit }));
vi.mock('../../../src/features/seasons/server/delivery-gateway', () => ({
  deliveryAvailable: () => mock.enabled,
  offline: (v: unknown) => v === 'Offline',
  currencyOf: (r: { type: string }) => (r.type === 'solaris' || r.type === 'house-credits' ? r.type : null),
  deliveryGateway: { grant: mock.grant, balance: mock.balance },
}));
vi.mock('../../../src/server/http', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../src/server/http')>()),
  requireApiSession: async () => ({ user: { id: 'member' } }),
}));
import { saveSeason, transitionSeason } from '../../../src/features/seasons/server/engine';
import { commit, loadMember, seasonKeys } from '../../../src/features/seasons/server/store';
import { claimGameReward } from '../../../src/features/seasons/server/claims';
import { readSeasonPassSummary } from '../../../src/features/seasons/server/pass-summary';
import { currentPassSeason, seasonPassSummary } from '../../../src/features/seasons/pass-summary';
import type { Definition, Season } from '../../../src/features/seasons/contracts';

/*
 * Season pass summary (#207, bot #134): the Portal card and the bot's /season read this, so it must agree with the
 * season pass page about the level, the next reward and every reward's claim state, and never claim or sync.
 */
beforeEach(() => {
  vi.clearAllMocks();
  mock.reply = createSeasonFixture();
  mock.enabled = true;
  mock.linked.mockResolvedValue({ linked: true, pawnId: '42', controllerId: '43', onlineStatus: 'Offline' });
  mock.grant.mockResolvedValue('delivered');
  mock.balance.mockResolvedValue(1000n);
  mock.limit.mockResolvedValue({ allowed: true });
});

async function publish(xp: number, mutate?: (d: Definition) => void) {
  const definition = seasonTemplate();
  definition.startsAt = new Date(Date.now() - 3600000).toISOString();
  definition.rewards[0].bundle = [{ type: 'solaris', amount: '500' }];
  definition.rewards[1].bundle = [{ type: 'solaris', amount: '10' }];
  mutate?.(definition);
  const draft = await saveSeason(randomUUID(), '', definition, 'creator');
  const season = await transitionSeason(draft.id, draft.revision, 'publish', 'creator');
  const member = await loadMember(season.id, 'member');
  const progress = member.progress.value;
  progress.xp = xp;
  progress.ledger = [
    { id: randomUUID(), delta: xp, reason: 'Fixture', at: new Date().toISOString(), actor: 'fixture' },
  ];
  await commit({
    id: season.id,
    actor: 'fixture',
    action: 'test.progress',
    writes: [
      { key: seasonKeys.season(season.id), before: member.season.raw },
      { key: seasonKeys.progress(season.id, 'member'), before: member.progress.raw, after: progress },
    ],
  });
  return season;
}

describe('readSeasonPassSummary', () => {
  it('has nothing to show before any season is published', async () => {
    await expect(readSeasonPassSummary('member')).resolves.toBeNull();
  });

  it("shows the member's level, points, next reward and each unlocked reward's claim state", async () => {
    const season = await publish(250);
    await claimGameReward(season.id, 'member', 'wayfarer');
    const pass = await readSeasonPassSummary('member');
    expect(pass).toMatchObject({
      season: { id: season.id, name: 'Sands of Beginnings', number: 1, state: 'active' },
      level: 3,
      maxLevel: 5,
      xp: 250,
      levelXp: 250,
      nextLevelXp: 450,
      fraction: 0,
      nextReward: { id: 'desert-spire', name: 'Desert Spire', level: 4, kind: 'decoration' },
      ready: 1,
      claimed: 2,
    });
    expect(pass?.rewards).toEqual([
      { id: 'wayfarer', name: 'Wayfarer', level: 1, kind: 'title', state: 'claimed' },
      { id: 'sandwalker', name: 'Sandwalker', level: 2, kind: 'badge', state: 'available' },
      // A cosmetic with nothing to deliver unlocks as claimed, exactly as on the season pass page.
      { id: 'spice-horizon', name: 'Spice Horizon', level: 3, kind: 'banner', state: 'claimed' },
    ]);
    // Reading never claims anything.
    expect(mock.grant).toHaveBeenCalledTimes(1);
  });

  it('starts a member who never synced at level 1, and keeps other members apart', async () => {
    await publish(700);
    const pass = await readSeasonPassSummary('newcomer');
    expect(pass).toMatchObject({ level: 1, xp: 0, nextLevelXp: 100, ready: 1, claimed: 0 });
    expect(pass?.rewards.map((r) => r.id)).toEqual(['wayfarer']);
  });

  it('reports the top level with no next reward', async () => {
    await publish(900);
    const pass = await readSeasonPassSummary('member');
    expect(pass).toMatchObject({ level: 5, nextLevelXp: null, fraction: 1, nextReward: null });
    expect(pass?.rewards).toHaveLength(5);
  });

  it('fails rather than showing an empty pass when storage cannot be read', async () => {
    await publish(250);
    const reply = mock.reply;
    mock.reply = (op, key, args) => {
      if (op === 'GET' && key.includes(':progress:')) throw new Error('redis down');
      return reply(op, key, args);
    };
    await expect(readSeasonPassSummary('member')).rejects.toThrow('redis down');
  });
});

describe('currentPassSeason and seasonPassSummary', () => {
  const at = Date.parse('2027-06-15T12:00:00.000Z');
  const seasonOf = (id: string, phase: Season['phase'], startsAt: string, endsAt: string): Season => ({
    id,
    revision: randomUUID(),
    phase,
    definition: { ...seasonTemplate(at), startsAt, endsAt },
    createdAt: startsAt,
  });
  const ended = seasonOf('ended', 'published', '2027-04-01T00:00:00.000Z', '2027-05-01T00:00:00.000Z');
  const running = seasonOf('running', 'published', '2027-06-01T00:00:00.000Z', '2027-07-01T00:00:00.000Z');
  const next = seasonOf('next', 'published', '2027-07-01T00:00:00.000Z', '2027-08-01T00:00:00.000Z');
  const draft = seasonOf('draft', 'draft', '2027-06-01T00:00:00.000Z', '2027-07-01T00:00:00.000Z');
  const preview = seasonOf('preview', 'preview', '2027-06-01T00:00:00.000Z', '2027-07-01T00:00:00.000Z');

  it('opens on the running season, then the next scheduled one, then the newest, never a draft or preview', () => {
    expect(currentPassSeason([next, draft, running, ended], at)?.id).toBe('running');
    expect(currentPassSeason([preview, ended, next], at)?.id).toBe('next');
    expect(currentPassSeason([ended], at)?.id).toBe('ended');
    expect(currentPassSeason([draft, preview], at)).toBeNull();
    expect(currentPassSeason([], at)).toBeNull();
  });

  it('marks the season state and counts pending deliveries as ready to claim', () => {
    const states = { wayfarer: 'pending', sandwalker: 'uncertain', 'spice-horizon': 'claiming' } as const;
    const pass = seasonPassSummary(running, 300, (reward) => states[reward.id as keyof typeof states] ?? 'claimed', at);
    expect(pass.season.state).toBe('active');
    expect(pass.rewards.map((r) => r.state)).toEqual(['pending', 'uncertain', 'claiming']);
    expect(pass).toMatchObject({ level: 3, ready: 1, claimed: 0, fraction: 0.25 });
    expect(seasonPassSummary(next, 0, () => 'available', at).season.state).toBe('scheduled');
  });

  it('never shows an unlocked reward as locked, even from a stale state', () => {
    const pass = seasonPassSummary(running, 100, () => 'locked', at);
    expect(pass.rewards.map((r) => r.state)).toEqual(['available', 'available']);
  });
});
