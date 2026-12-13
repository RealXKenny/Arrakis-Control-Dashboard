import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { bountyKeys } from '../../../lib/redis/keys';
import { bankError } from '../../bank/transfers/service';
import { BOUNTY_TERMINAL, type Bounty, type BountyNotice, type BountyPort, type BountyTarget } from './engine';

/**
 * Durable bounties. Every key shares the `{bounties}` hash tag, so one Lua script changes a bounty and its indexes
 * together (standalone and Cluster). Changes are compare-and-set on the bounty's revision. Finished bounties are kept
 * for 90 days.
 */
const ID = /^bt_[a-f0-9]{32}$/;
const OWNER = /^[A-Za-z0-9_.-]{1,64}$/;
const TARGET = /^[1-9]\d{0,19}$/;
const HISTORY = 100;
const RECENT = 25;
const RETENTION_SECONDS = 90 * 86_400;
const MAX_TARGETS = 5_000;

const CREATE_SCRIPT = `
if redis.call('EXISTS', KEYS[1]) == 1 then return {'EXISTS', redis.call('HGET', KEYS[1], 'json')} end
redis.call('HSET', KEYS[1], 'rev', ARGV[3], 'state', ARGV[4], 'json', ARGV[1])
redis.call('LPUSH', KEYS[2], ARGV[2])
redis.call('LTRIM', KEYS[2], 0, ${HISTORY - 1})
redis.call('ZADD', KEYS[3], ARGV[5], ARGV[2])
return {'NEW'}
`;

const SAVE_SCRIPT = `
local rev = redis.call('HGET', KEYS[1], 'rev')
if not rev then return 'MISSING' end
if rev ~= ARGV[1] then return 'CONFLICT' end
redis.call('HSET', KEYS[1], 'rev', ARGV[2], 'state', ARGV[3], 'json', ARGV[4])
if ARGV[6] == '1' then
  redis.call('ZREM', KEYS[2], ARGV[5])
  redis.call('EXPIRE', KEYS[1], ARGV[8])
end
if ARGV[7] == '1' then
  redis.call('LREM', KEYS[3], 0, ARGV[5])
  redis.call('LPUSH', KEYS[3], ARGV[5])
  redis.call('LTRIM', KEYS[3], 0, ${RECENT - 1})
end
return 'OK'
`;

/** Set the hunter's cooldown on a target unless it holds a different kill. */
const COOLDOWN_SCRIPT = `
local known = redis.call('GET', KEYS[1])
if known and known ~= ARGV[1] then return 0 end
if not known then redis.call('SET', KEYS[1], ARGV[1], 'PX', ARGV[2]) end
return 1
`;

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The bounty board is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

function checkId(id: string) {
  if (!ID.test(id)) throw bankError('BOUNTY_NOT_FOUND', 'Unknown bounty');
}
function checkOwner(owner: string) {
  if (!OWNER.test(owner)) throw bankError('INVALID_REQUEST', 'Invalid account');
}

function parse(json: unknown): Bounty {
  const value = JSON.parse(String(json)) as Bounty;
  if (!value || typeof value.id !== 'string' || !value.poster || !value.target || typeof value.amount !== 'string')
    throw new Error('Corrupt bounty record');
  return value;
}

async function many(ids: unknown): Promise<Bounty[]> {
  const rows = await Promise.all(
    (Array.isArray(ids) ? ids : []).map((id) => bountyStore.get(String(id)).catch(() => null)),
  );
  return rows.filter((row): row is Bounty => row !== null);
}

export const bountyStore: BountyPort = {
  async create(bounty) {
    checkId(bounty.id);
    checkOwner(bounty.poster.owner);
    const result = await client().eval(
      CREATE_SCRIPT,
      [bountyKeys.bounty(bounty.id), bountyKeys.owner(bounty.poster.owner), bountyKeys.active],
      [JSON.stringify(bounty), bounty.id, bounty.rev, bounty.state, bounty.createdAt],
    );
    if (!Array.isArray(result)) throw new Error('Unexpected bounty store response');
    if (result[0] === 'EXISTS') return { bounty: parse(result[1]), created: false };
    return { bounty, created: true };
  },

  async get(id) {
    if (!ID.test(id)) return null;
    const json = await client().command(['HGET', bountyKeys.bounty(id), 'json']);
    return json ? parse(json) : null;
  },

  async save(bounty, to, patch = {}) {
    checkId(bounty.id);
    const next: Bounty = { ...bounty, ...patch, state: to, rev: bounty.rev + 1 };
    const result = await client().eval(
      SAVE_SCRIPT,
      [bountyKeys.bounty(bounty.id), bountyKeys.active, bountyKeys.recent],
      [
        bounty.rev,
        next.rev,
        to,
        JSON.stringify(next),
        bounty.id,
        BOUNTY_TERMINAL.has(to) ? '1' : '0',
        to === 'claimed' ? '1' : '0',
        RETENTION_SECONDS,
      ],
    );
    if (result === 'MISSING') throw bankError('BOUNTY_NOT_FOUND', 'Unknown bounty');
    if (result !== 'OK') throw bankError('STATE_CONFLICT', 'The bounty changed');
    return next;
  },

  async listActive(limit = 500) {
    const rows = await client().command(['ZRANGE', bountyKeys.active, 0, Math.min(Math.max(limit, 1), 500) - 1]);
    return (Array.isArray(rows) ? rows : []).map(String).filter((id) => ID.test(id));
  },

  async listFor(owner, limit = 25) {
    checkOwner(owner);
    return many(
      await client().command(['LRANGE', bountyKeys.owner(owner), 0, Math.min(Math.max(limit, 1), HISTORY) - 1]),
    );
  },

  async listRecent(limit = 10) {
    return many(await client().command(['LRANGE', bountyKeys.recent, 0, Math.min(Math.max(limit, 1), RECENT) - 1]));
  },

  async markCooldown(owner, targetId, killId, ttlMs) {
    checkOwner(owner);
    if (!TARGET.test(targetId)) throw bankError('INVALID_REQUEST', 'Invalid target');
    const result = await client().eval(COOLDOWN_SCRIPT, [bountyKeys.cooldown(owner, targetId)], [killId, ttlMs]);
    return Number(result) === 1;
  },

  async notify(id, notice) {
    checkId(id);
    await client().command([
      'HSET',
      bountyKeys.notices,
      id,
      JSON.stringify({ ...notice, at: Date.now() } satisfies BountyNotice & { at: number }),
    ]);
  },
};

/** Every non-terminal bounty, for the board. */
export async function readActiveBounties(): Promise<Bounty[]> {
  return many(await bountyStore.listActive(500));
}

export async function saveTargets(targets: readonly BountyTarget[]): Promise<void> {
  await client().command(['SET', bountyKeys.targets, JSON.stringify(targets.slice(0, MAX_TARGETS))]);
}

/** Characters that can carry a bounty, as last read by the worker. Empty until the worker has read combat once. */
export async function readTargets(): Promise<BountyTarget[]> {
  const raw = await client().command(['GET', bountyKeys.targets]);
  if (!raw) return [];
  try {
    const rows = JSON.parse(String(raw)) as unknown;
    if (!Array.isArray(rows)) return [];
    return rows.filter(
      (row): row is BountyTarget =>
        Boolean(row) &&
        typeof (row as BountyTarget).id === 'string' &&
        TARGET.test((row as BountyTarget).id) &&
        typeof (row as BountyTarget).name === 'string',
    );
  } catch {
    return [];
  }
}

export type StoredNotice = BountyNotice & { id: string; at: number };

/** Poster notices waiting for the bot, dropping those older than `maxAgeMs`. */
export async function readNotices(now: number, maxAgeMs: number, limit: number): Promise<StoredNotice[]> {
  const redis = getRedisClient();
  if (!redis) return [];
  const raw = await redis.command(['HGETALL', bountyKeys.notices]);
  if (!Array.isArray(raw)) return [];
  const out: StoredNotice[] = [];
  const stale: string[] = [];
  for (let index = 0; index + 1 < raw.length; index += 2) {
    const id = String(raw[index]);
    let notice: (BountyNotice & { at: number }) | null = null;
    try {
      notice = JSON.parse(String(raw[index + 1])) as BountyNotice & { at: number };
    } catch {
      notice = null;
    }
    const valid =
      ID.test(id) &&
      notice &&
      typeof notice.at === 'number' &&
      ['claimed', 'expired', 'cancelled'].includes(notice.kind) &&
      /^\d{15,25}$/.test(String(notice.owner)) &&
      typeof notice.target === 'string' &&
      /^\d{1,15}$/.test(String(notice.amount));
    if (!valid || now - notice!.at > maxAgeMs) {
      stale.push(id);
      continue;
    }
    if (out.length < limit) out.push({ ...notice!, id });
  }
  if (stale.length) await redis.command(['HDEL', bountyKeys.notices, ...stale]).catch(() => undefined);
  return out;
}
