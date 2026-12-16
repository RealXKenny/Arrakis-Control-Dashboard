import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { mapLayerSetKeys } from '../../../lib/redis/keys';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readJson } from '../../admin/server/http';
import {
  applyLayerSetAction,
  LAYER_SET_LIMITS,
  LAYER_SET_RETENTION_DAYS,
  layerSetActionSchema,
  LayerSetRuleError,
  layerSetSchema,
  type LayerSet,
} from '../layer-sets';

/**
 * Storage and API for saved live map layer sets (#144). One JSON document `{ revision, sets }` per account at
 * `mapLayerSetKeys.sets(<discord id>)`, replaced whole under a UUID revision compare-and-set so two open tabs cannot
 * silently overwrite each other (409, reload). 90-day inactivity expiry, refreshed on every read and save.
 * Ownership comes only from the session.
 */

const MAX_BYTES = 64 * 1024;
const RETENTION_SECONDS = LAYER_SET_RETENTION_DAYS * 86_400;
const storedSchema = z.object({ revision: z.string(), sets: z.array(layerSetSchema).max(LAYER_SET_LIMITS.sets) });

const SAVE = `
-- map-layer-sets-save
local old = redis.call('GET', KEYS[1])
if old then
  local ok, stored = pcall(cjson.decode, old)
  if not ok or type(stored) ~= 'table' then return 'invalid' end
  if stored.revision ~= ARGV[1] then return 'conflict' end
elseif ARGV[1] ~= '' then return 'conflict' end
redis.call('SET', KEYS[1], ARGV[2], 'EX', tonumber(ARGV[3]))
return 'ok'
`;

function unavailable() {
  return new AppError('Saved layer sets are unavailable right now.', 503, 'LAYER_SETS_UNAVAILABLE', true);
}
function storage() {
  const redis = getRedisClient();
  if (!redis) throw unavailable();
  return redis;
}

export type LayerSetsView = { revision: string | null; sets: LayerSet[] };

/** The member's sets. A damaged document throws rather than reading as "no sets" (a save would then erase it). */
export async function readLayerSets(owner: string): Promise<LayerSetsView> {
  const key = mapLayerSetKeys.sets(owner);
  const raw = await storage().command(['GET', key]);
  if (raw === null || raw === undefined) return { revision: null, sets: [] };
  const text = String(raw);
  if (text.length > MAX_BYTES) throw unavailable();
  const parsed = storedSchema.safeParse(JSON.parse(text));
  if (!parsed.success) throw unavailable();
  void storage()
    .expire(key, RETENTION_SECONDS)
    .catch(() => undefined);
  return parsed.data;
}

export async function changeLayerSets(owner: string, input: unknown, now = Date.now()): Promise<LayerSetsView> {
  const action = layerSetActionSchema.parse(input);
  const current = await readLayerSets(owner);
  if (action.revision !== current.revision)
    throw new AppError(
      'Your layer sets changed in another tab. Reload and try again.',
      409,
      'LAYER_SETS_CONFLICT',
      true,
    );
  let sets: LayerSet[];
  try {
    sets = applyLayerSetAction(current.sets, action, { now, newId: randomUUID });
  } catch (error) {
    if (error instanceof LayerSetRuleError)
      throw new AppError(error.message, error.code === 'LAYER_SET_NOT_FOUND' ? 404 : 422, error.code, true);
    throw error;
  }
  const next = { revision: randomUUID(), sets };
  const result = await storage().eval(
    SAVE,
    [mapLayerSetKeys.sets(owner)],
    [current.revision ?? '', JSON.stringify(next), RETENTION_SECONDS],
  );
  if (result === 'conflict')
    throw new AppError(
      'Your layer sets changed in another tab. Reload and try again.',
      409,
      'LAYER_SETS_CONFLICT',
      true,
    );
  if (result !== 'ok') throw unavailable();
  return next;
}

async function limit(owner: string, write: boolean) {
  const result = await checkRateLimit(`v2:map-layer-sets:${write ? 'write' : 'read'}:${owner}`, {
    limit: write ? 20 : 60,
    windowMs: 60_000,
  });
  if (!result.allowed || result.storageUnavailable)
    throw new AppError(
      'Layer set requests are temporarily limited.',
      result.storageUnavailable ? 503 : 429,
      'LAYER_SETS_LIMITED',
      true,
    );
}

/** `GET /api/v2/map/layer-sets`: the signed-in member's own sets. */
export async function getLayerSets() {
  const session = await requireApiSession();
  await limit(session.user.id, false);
  return json(await readLayerSets(session.user.id));
}

/** `POST /api/v2/map/layer-sets`: save (add or overwrite) or delete one of the member's sets. Same origin, 16 KiB. */
export async function postLayerSets(request: Request) {
  // Same origin first, so a cross-site form never even counts against the member's limit.
  assertSameOrigin(request);
  const session = await requireApiSession();
  await limit(session.user.id, true);
  const input = await readJson(request, layerSetActionSchema, 16 * 1024);
  const view = await changeLayerSets(session.user.id, input);
  void recordAudit({
    event: 'map.layer_sets_updated',
    outcome: 'success',
    actor: session.user.id,
    data: { action: input.action, sets: view.sets.length },
  });
  return json(view);
}
