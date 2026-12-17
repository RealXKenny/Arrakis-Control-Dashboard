import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { bankAuctionKeys } from '../../../lib/redis/keys';
import type { AuctionPort } from '../auctions/service';
import { AUCTION_TERMINAL_STATES, type Auction } from '../auctions/types';
import { bankError } from '../transfers/service';

/**
 * Durable bank auctions (#147). Every key shares the `{bank-auctions}` hash tag, so one Lua script changes an auction,
 * the open index and a member's list together (standalone and Cluster). Changes are compare-and-set on the auction's
 * revision. Finished auctions are kept for 90 days, so both members can see the sale in their history.
 */

const ID = /^au_[a-f0-9]{32}$/;
const OWNER = /^[A-Za-z0-9_.-]{1,64}$/;
const HISTORY = 100;
const RETENTION_SECONDS = 90 * 86_400;

const CREATE_SCRIPT = `
if redis.call('EXISTS', KEYS[1]) == 1 then return {'EXISTS', redis.call('HGET', KEYS[1], 'json')} end
redis.call('HSET', KEYS[1], 'rev', ARGV[3], 'state', ARGV[4], 'json', ARGV[1])
redis.call('LREM', KEYS[2], 0, ARGV[2])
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
  redis.call('LTRIM', KEYS[3], 0, ${HISTORY - 1})
end
return 'OK'
`;

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

function checkId(id: string) {
  if (!ID.test(id)) throw bankError('AUCTION_NOT_FOUND', 'Unknown auction');
}
function checkOwner(owner: string) {
  if (!OWNER.test(owner)) throw bankError('INVALID_REQUEST', 'Invalid account');
}

function parse(json: unknown): Auction {
  const value = JSON.parse(String(json)) as Auction;
  if (!value || typeof value.id !== 'string' || !value.seller || !value.item) throw new Error('Corrupt bank auction');
  return value;
}

export const auctionStore: AuctionPort = {
  async create(auction) {
    checkId(auction.id);
    checkOwner(auction.seller.owner);
    const result = await client().eval(
      CREATE_SCRIPT,
      [bankAuctionKeys.auction(auction.id), bankAuctionKeys.owner(auction.seller.owner), bankAuctionKeys.open],
      [JSON.stringify(auction), auction.id, auction.rev, auction.state, auction.endsAt],
    );
    if (!Array.isArray(result)) throw new Error('Unexpected bank auction store response');
    if (result[0] === 'EXISTS') return { auction: parse(result[1]), created: false };
    return { auction, created: true };
  },

  async get(id) {
    checkId(id);
    const json = await client().command(['HGET', bankAuctionKeys.auction(id), 'json']);
    return json ? parse(json) : null;
  },

  async save(auction, to, patch = {}, options = {}) {
    checkId(auction.id);
    const next: Auction = { ...auction, ...patch, state: to, rev: auction.rev + 1 };
    if (options.listFor) checkOwner(options.listFor);
    const result = await client().eval(
      SAVE_SCRIPT,
      [
        bankAuctionKeys.auction(auction.id),
        bankAuctionKeys.open,
        bankAuctionKeys.owner(options.listFor ?? auction.seller.owner),
      ],
      [
        auction.rev,
        next.rev,
        to,
        JSON.stringify(next),
        auction.id,
        AUCTION_TERMINAL_STATES.has(to) ? '1' : '0',
        options.listFor ? '1' : '0',
        RETENTION_SECONDS,
      ],
    );
    if (result === 'MISSING') throw bankError('AUCTION_NOT_FOUND', 'Unknown auction');
    if (result !== 'OK') throw bankError('STATE_CONFLICT', 'The auction changed');
    return next;
  },

  async listOpen(limit = 500) {
    const rows = await client().command(['ZRANGE', bankAuctionKeys.open, 0, Math.min(Math.max(limit, 1), 500) - 1]);
    return (Array.isArray(rows) ? rows : []).map(String).filter((id) => ID.test(id));
  },

  async listFor(owner, limit = 25) {
    checkOwner(owner);
    const ids = await client().command([
      'LRANGE',
      bankAuctionKeys.owner(owner),
      0,
      Math.min(Math.max(limit, 1), HISTORY) - 1,
    ]);
    const rows = await Promise.all(
      (Array.isArray(ids) ? ids : []).map((id) => auctionStore.get(String(id)).catch(() => null)),
    );
    return rows.filter((row): row is Auction => row !== null);
  },
};
