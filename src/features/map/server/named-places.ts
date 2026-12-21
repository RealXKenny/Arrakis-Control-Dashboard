import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { namedPlaceKeys } from '../../../lib/redis/keys';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { json, requireApiSession } from '../../../server/http';
import { readJson } from '../../admin/server/http';
import { atLeast } from '../../staff/model';
import { requireStaffApi } from '../../staff/server/access';
import { effectiveStaffLevel } from '../../staff/server/levels';
import { LIVE_MAP_NAMES } from '../maps';
import { PLACE_LIMITS, namedPlaceSchema, placeActionSchema, visiblePlaces, type NamedPlace } from '../named-places';

/**
 * Storage and API for named places (#202).
 *
 * One no-expiry hash (`namedPlaceKeys.records`, place id -> JSON record). Every write is one Lua script: create checks
 * the 300-place limit, update and remove check the revision the editor started from, so two staff members editing the
 * same place never overwrite each other silently. Damaged records are skipped on read.
 *
 * Reading needs a session; staff-only places are included only when the reader is moderator or higher right now
 * (fresh Discord check, lockdown respected). Writing needs the moderator tier through `requireStaffApi`, which also
 * checks the origin; every change is written to the audit log (`map.place_created`, `map.place_updated`,
 * `map.place_removed`) with the place's id, map, name and visibility. Places never change anything in the game.
 */

const MAX_RECORD_BYTES = 4_096;

/** KEYS: records. ARGV: id, record JSON, limit. */
const CREATE = `-- map-place-create
if redis.call('HLEN', KEYS[1]) >= tonumber(ARGV[3]) then return 'full' end
if redis.call('HSETNX', KEYS[1], ARGV[1], ARGV[2]) == 0 then return 'taken' end
return 'ok'
`;

/** KEYS: records. ARGV: id, expected revision, next record JSON ('' removes). */
const CHANGE = `-- map-place-change
local raw = redis.call('HGET', KEYS[1], ARGV[1])
if not raw then return 'missing' end
local ok, record = pcall(cjson.decode, raw)
if not ok or type(record) ~= 'table' or record.revision ~= ARGV[2] then return 'conflict' end
if ARGV[3] == '' then redis.call('HDEL', KEYS[1], ARGV[1]) else redis.call('HSET', KEYS[1], ARGV[1], ARGV[3]) end
return 'ok'
`;

/** KEYS: records. Every field and value, as HGETALL (the client wrapper has no HGETALL). */
const READ = `-- map-place-read
return redis.call('HGETALL', KEYS[1])
`;

const unavailable = () => new AppError('Named places are unavailable right now.', 503, 'MAP_PLACES_UNAVAILABLE', true);
const missing = () => new AppError('That place no longer exists.', 404, 'MAP_PLACE_NOT_FOUND', true);
const conflict = () =>
  new AppError('Someone else changed this place. Reload before trying again.', 409, 'MAP_PLACE_CONFLICT', true);

function storage() {
  const redis = getRedisClient();
  if (!redis) throw unavailable();
  return redis;
}

/** Every stored place. Damaged records are left out rather than failing the map. */
export async function readPlaces(): Promise<NamedPlace[]> {
  let values: unknown;
  try {
    values = await storage().eval(READ, [namedPlaceKeys.records], []);
  } catch {
    throw unavailable();
  }
  if (!Array.isArray(values) || values.length % 2) throw unavailable();
  const places: NamedPlace[] = [];
  for (let index = 0; index < values.length; index += 2) {
    const id = values[index];
    const raw = values[index + 1];
    if (typeof id !== 'string' || typeof raw !== 'string' || Buffer.byteLength(raw) > MAX_RECORD_BYTES) continue;
    try {
      const place = namedPlaceSchema.parse(JSON.parse(raw));
      if (place.id === id) places.push(place);
    } catch {
      // Dev note: a corrupted place is just a mirage; the rest of the map still shows.
    }
  }
  return places;
}

type Editable = Pick<NamedPlace, 'name' | 'kind' | 'visibility' | 'x' | 'y'> & { note?: string };

export async function createPlace(
  input: Editable & { map: NamedPlace['map'] },
  editorName: string,
  now = new Date(),
): Promise<NamedPlace> {
  const place = namedPlaceSchema.parse({
    id: randomUUID(),
    map: input.map,
    x: Math.round(input.x),
    y: Math.round(input.y),
    name: input.name,
    kind: input.kind,
    note: input.note || null,
    visibility: input.visibility,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    updatedByName: editorName,
    revision: randomUUID(),
  });
  let result: unknown;
  try {
    result = await storage().eval(
      CREATE,
      [namedPlaceKeys.records],
      [place.id, JSON.stringify(place), PLACE_LIMITS.places],
    );
  } catch {
    throw unavailable();
  }
  if (result === 'full')
    throw new AppError(
      `The maps already hold ${PLACE_LIMITS.places} named places. Remove one first.`,
      409,
      'MAP_PLACES_FULL',
      true,
    );
  if (result !== 'ok') throw unavailable();
  return place;
}

/** Saves an edit (or removes the place, `next` null) at the revision the editor started from. */
async function change(id: string, revision: string, next: NamedPlace | null) {
  let result: unknown;
  try {
    result = await storage().eval(CHANGE, [namedPlaceKeys.records], [id, revision, next ? JSON.stringify(next) : '']);
  } catch {
    throw unavailable();
  }
  if (result === 'missing') throw missing();
  if (result === 'conflict') throw conflict();
  if (result !== 'ok') throw unavailable();
}

export async function updatePlace(
  id: string,
  revision: string,
  input: Editable,
  editorName: string,
  now = new Date(),
): Promise<NamedPlace> {
  const current = (await readPlaces()).find((place) => place.id === id);
  if (!current) throw missing();
  if (current.revision !== revision) throw conflict();
  const next = namedPlaceSchema.parse({
    ...current,
    x: Math.round(input.x),
    y: Math.round(input.y),
    name: input.name,
    kind: input.kind,
    note: input.note || null,
    visibility: input.visibility,
    updatedAt: now.toISOString(),
    updatedByName: editorName,
    revision: randomUUID(),
  });
  // The script re-checks the revision, so an edit saved between the read above and this write is never lost.
  await change(id, revision, next);
  return next;
}

export async function removePlace(id: string, revision: string): Promise<NamedPlace> {
  const current = (await readPlaces()).find((place) => place.id === id);
  if (!current) throw missing();
  await change(id, revision, null);
  return current;
}

function displayName(user: { id: string; username?: string; global_name?: string; guild_nickname?: string | null }) {
  return (user.guild_nickname || user.global_name || user.username || user.id).slice(0, 100);
}

const mapSchema = z.enum(LIVE_MAP_NAMES);

/** `GET /api/v2/map/places?map=`: the map's places the reader may see, and whether the reader may edit them. */
export async function getPlaces(request: Request) {
  const session = await requireApiSession();
  const limit = await checkRateLimit(`v2:map-places:read:${session.user.id}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      'Named places are temporarily limited.',
      limit.storageUnavailable ? 503 : 429,
      'MAP_PLACES_LIMITED',
      true,
    );
  const map = mapSchema.safeParse(new URL(request.url).searchParams.get('map'));
  if (!map.success) throw new AppError('Choose a live map.', 400, 'INVALID_MAP', true);
  // A failed staff check shows the member view, never staff-only places.
  const staff = await effectiveStaffLevel(session)
    .then((level) => atLeast(level, 'moderator'))
    .catch(() => false);
  return json({ places: visiblePlaces(await readPlaces(), map.data, staff), canEdit: staff });
}

/** `POST /api/v2/map/places` `{ action: create | update | remove, ... }`: moderators and up, audited. */
export async function postPlace(request: Request) {
  const access = await requireStaffApi('moderator', request, 30);
  const input = await readJson(request, placeActionSchema, 2_048);
  const editor = displayName(access.session.user);
  const audit = (event: string, place: NamedPlace) =>
    void recordAudit({
      event,
      outcome: 'success',
      actor: access.session.user.id,
      data: { id: place.id, map: place.map, name: place.name, visibility: place.visibility },
    });
  if (input.action === 'create') {
    const place = await createPlace(input, editor);
    audit('map.place_created', place);
    return json({ place }, 201);
  }
  if (input.action === 'update') {
    const { id, revision, action: _action, ...fields } = input;
    const place = await updatePlace(id, revision, fields, editor);
    audit('map.place_updated', place);
    return json({ place });
  }
  const removed = await removePlace(input.id, input.revision);
  audit('map.place_removed', removed);
  return json({ place: null });
}
