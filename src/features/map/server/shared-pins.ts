import '../../../lib/assert-server';
import { randomBytes } from 'node:crypto';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { mapPinKeys } from '../../../lib/redis/keys';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import type { DashboardSession } from '../../auth/server/session-store';
import { readJson } from '../../admin/server/http';
import {
  isPinId,
  SHARED_PIN_LIMITS,
  SHARED_PIN_TTL_MS,
  sharedPinInputSchema,
  type SharedPin,
  type SharedPinInput,
} from '../shared-pins';

/**
 * Storage and API for shareable map pins (#102).
 *
 * Each pin is one JSON document at `mapPinKeys.pin(id)` that Redis expires after seven days, so an expired pin is
 * simply gone. The author's Discord id is stored with it (never returned) so only the author can remove it. A sorted
 * set per author (`mapPinKeys.author`, pin id scored by expiry) caps active pins at 20 and lists the author's own.
 * Both keys share the `{map-pins}` hash tag; `CREATE` and `REMOVE` below are single Lua scripts, so a pin and its
 * index entry are always written and removed together, also on Redis Cluster.
 *
 * Anyone signed in may open a pin by its id (that is the point of sharing it); ids are 128 random bits, so pins cannot
 * be listed or guessed. Pins hold only what the author typed and where they clicked, never Console data.
 */

type StoredPin = Omit<SharedPin, 'mine'> & { owner: string };

const CREATE = `
-- map-pin-create
redis.call('ZREMRANGEBYSCORE', KEYS[2], '-inf', ARGV[3])
if redis.call('ZCARD', KEYS[2]) >= tonumber(ARGV[4]) then return 'full' end
if redis.call('SET', KEYS[1], ARGV[1], 'PX', ARGV[2], 'NX') == false then return 'taken' end
redis.call('ZADD', KEYS[2], ARGV[5], ARGV[6])
redis.call('PEXPIRE', KEYS[2], ARGV[2])
return 'ok'
`;

const REMOVE = `
-- map-pin-remove
local raw = redis.call('GET', KEYS[1])
if not raw then return 'missing' end
local ok, pin = pcall(cjson.decode, raw)
if not ok or type(pin) ~= 'table' or pin.owner ~= ARGV[1] then return 'forbidden' end
redis.call('DEL', KEYS[1])
redis.call('ZREM', KEYS[2], ARGV[2])
return 'ok'
`;

const unavailable = () => new AppError('Shared pins are unavailable right now.', 503, 'MAP_PINS_UNAVAILABLE', true);
const notFound = () =>
  new AppError('This pin has expired or was removed by its author.', 404, 'MAP_PIN_NOT_FOUND', true);

function storage() {
  const redis = getRedisClient();
  if (!redis) throw unavailable();
  return redis;
}

/** The name viewers see: the author's server nickname, else their Discord display name, else their username. */
export function authorName(session: Pick<DashboardSession, 'user'>): string {
  const { guild_nickname, global_name, username } = session.user;
  return (guild_nickname || global_name || username || 'A member').slice(0, 64);
}

function parseStored(raw: unknown, id: string): StoredPin | null {
  if (typeof raw !== 'string' || raw.length > 4096) return null;
  try {
    const pin = JSON.parse(raw) as StoredPin;
    return pin && pin.id === id && typeof pin.owner === 'string' && typeof pin.note === 'string' ? pin : null;
  } catch {
    return null;
  }
}

const view = ({ owner, ...pin }: StoredPin, viewer: string): SharedPin => ({ ...pin, mine: owner === viewer });

export async function createSharedPin(
  session: Pick<DashboardSession, 'user'>,
  input: SharedPinInput,
  now = Date.now(),
): Promise<SharedPin> {
  const owner = session.user.id;
  const stored: StoredPin = {
    id: randomBytes(16).toString('base64url'),
    map: input.map,
    x: input.x,
    y: input.y,
    zoom: input.zoom,
    note: input.note,
    author: authorName(session),
    createdAt: now,
    expiresAt: now + SHARED_PIN_TTL_MS,
    owner,
  };
  const result = await storage().eval(
    CREATE,
    [mapPinKeys.pin(stored.id), mapPinKeys.author(owner)],
    [JSON.stringify(stored), SHARED_PIN_TTL_MS, now, SHARED_PIN_LIMITS.active, stored.expiresAt, stored.id],
  );
  if (result === 'full')
    throw new AppError(
      `You have ${SHARED_PIN_LIMITS.active} active pins. Remove one or wait for one to expire.`,
      409,
      'MAP_PINS_FULL',
      true,
    );
  if (result !== 'ok') throw unavailable();
  return view(stored, owner);
}

export async function readSharedPin(id: string, viewer: string): Promise<SharedPin> {
  if (!isPinId(id)) throw notFound();
  const pin = parseStored(await storage().command(['GET', mapPinKeys.pin(id)]), id);
  if (!pin) throw notFound();
  return view(pin, viewer);
}

/** The member's own pins that have not expired, newest first. */
export async function listOwnPins(owner: string, now = Date.now()): Promise<SharedPin[]> {
  const ids = await storage().command(['ZRANGEBYSCORE', mapPinKeys.author(owner), String(now), '+inf']);
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const valid = ids.map(String).filter(isPinId).slice(0, SHARED_PIN_LIMITS.active);
  const raws = await Promise.all(valid.map((id) => storage().command(['GET', mapPinKeys.pin(id)])));
  return raws
    .map((raw, index) => parseStored(raw, valid[index]!))
    .filter((pin): pin is StoredPin => pin !== null && pin.owner === owner)
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((pin) => view(pin, owner));
}

export async function removeSharedPin(id: string, owner: string): Promise<void> {
  if (!isPinId(id)) throw notFound();
  const result = await storage().eval(REMOVE, [mapPinKeys.pin(id), mapPinKeys.author(owner)], [owner, id]);
  if (result === 'missing') throw notFound();
  if (result === 'forbidden')
    throw new AppError('Only the member who dropped a pin can remove it.', 403, 'FORBIDDEN', true);
  if (result !== 'ok') throw unavailable();
}

async function limit(owner: string, kind: 'read' | 'create' | 'remove') {
  const options =
    kind === 'create' ? { limit: 10, windowMs: 3_600_000 } : { limit: kind === 'read' ? 60 : 20, windowMs: 60_000 };
  const result = await checkRateLimit(`v2:map-pins:${kind}:${owner}`, options);
  if (!result.allowed || result.storageUnavailable)
    throw new AppError(
      kind === 'create' ? 'You have shared a lot of pins in the last hour. Try again later.' : 'Too many requests.',
      result.storageUnavailable ? 503 : 429,
      'MAP_PINS_LIMITED',
      true,
    );
}

/** `GET /api/v2/map/pins?id=<id>` opens one pin; without `id` it lists the member's own active pins. */
export async function getSharedPins(request: Request) {
  const session = await requireApiSession();
  await limit(session.user.id, 'read');
  const id = new URL(request.url).searchParams.get('id');
  if (id !== null) return json({ ok: true, pin: await readSharedPin(id, session.user.id) });
  return json({ ok: true, pins: await listOwnPins(session.user.id) });
}

/** `POST /api/v2/map/pins` `{ map, x, y, zoom, note }`: drop a pin and get it back with its id. Same origin, 4 KiB. */
export async function postSharedPin(request: Request) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  await limit(session.user.id, 'create');
  const input = await readJson(request, sharedPinInputSchema, 4096);
  const pin = await createSharedPin(session, input);
  void recordAudit({
    event: 'map.pin_shared',
    outcome: 'success',
    actor: session.user.id,
    data: { pin: pin.id, map: pin.map },
  });
  return json({ ok: true, pin }, 201);
}

/** `DELETE /api/v2/map/pins?id=<id>`: the author removes their pin. Same origin. */
export async function deleteSharedPin(request: Request) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  await limit(session.user.id, 'remove');
  const id = new URL(request.url).searchParams.get('id') ?? '';
  await removeSharedPin(id, session.user.id);
  void recordAudit({ event: 'map.pin_removed', outcome: 'success', actor: session.user.id, data: { pin: id } });
  return json({ ok: true });
}
