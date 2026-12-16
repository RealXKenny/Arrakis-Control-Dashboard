import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { statusIncidentKeys } from '../../../lib/redis/keys';
import {
  applyIncidentAction,
  IncidentRuleError,
  pruneIncidents,
  storedBoardSchema,
  type IncidentAction,
  type IncidentBoard,
} from '../incidents';

/**
 * Storage for Service status incidents (#156): one JSON document `{ revision, incidents }` under
 * `statusIncidentKeys.board`, replaced whole under a UUID revision compare-and-set so two staff members posting at
 * the same time can never overwrite each other (the second gets 409 and reloads). No expiry: resolved incidents are
 * pruned after 90 days on every read and write instead, and open incidents stay until staff resolve them.
 */

const MAX_BYTES = 256 * 1024;

const SAVE = `
-- status-incidents-save
local old = redis.call('GET', KEYS[1])
if old then
  local ok, stored = pcall(cjson.decode, old)
  if not ok or type(stored) ~= 'table' then return 'invalid' end
  if stored.revision ~= ARGV[1] then return 'conflict' end
elseif ARGV[1] ~= '' then return 'conflict' end
redis.call('SET', KEYS[1], ARGV[2])
return 'ok'
`;

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Incidents are unavailable right now.', 503, 'INCIDENTS_UNAVAILABLE', true);
  return redis;
}

/** The current board with resolved incidents past the history window left out. A damaged document throws. */
export async function readIncidentBoard(now = Date.now()): Promise<IncidentBoard> {
  const raw = await storage().command(['GET', statusIncidentKeys.board]);
  if (raw === null || raw === undefined) return { revision: null, incidents: [] };
  const text = String(raw);
  if (text.length > MAX_BYTES) throw new Error('Invalid incident storage.');
  const value = JSON.parse(text) as { revision?: unknown };
  const parsed = storedBoardSchema.parse(value);
  return {
    revision: typeof value.revision === 'string' ? value.revision : null,
    incidents: pruneIncidents(
      parsed.incidents.map((incident) => ({ ...incident, resolvedAt: incident.resolvedAt ?? null })),
      now,
    ),
  };
}

/**
 * Apply one staff action under the board revision the caller last saw.
 * @throws AppError 409 INCIDENTS_CONFLICT (stale revision), 404/409/422 for rule errors from the pure operations.
 */
export async function changeIncidents(action: IncidentAction, now = Date.now()): Promise<IncidentBoard> {
  const board = await readIncidentBoard(now);
  if ((action.revision ?? null) !== board.revision)
    throw new AppError(
      'Incidents changed since you loaded them. Reload and try again.',
      409,
      'INCIDENTS_CONFLICT',
      true,
    );
  let incidents;
  try {
    incidents = applyIncidentAction(board.incidents, action, { now, newId: randomUUID });
  } catch (error) {
    if (error instanceof IncidentRuleError)
      throw new AppError(
        error.message,
        error.code === 'INCIDENT_NOT_FOUND' ? 404 : error.code === 'INCIDENT_CLOSED' ? 409 : 422,
        error.code,
        true,
      );
    throw error;
  }
  const next = { revision: randomUUID(), incidents };
  const body = JSON.stringify(next);
  if (body.length > MAX_BYTES)
    throw new AppError('The incident board is full. Remove an old incident first.', 422, 'INCIDENT_LIMIT', true);
  const result = await storage().eval(SAVE, [statusIncidentKeys.board], [board.revision ?? '', body]);
  if (result === 'conflict')
    throw new AppError(
      'Incidents changed since you loaded them. Reload and try again.',
      409,
      'INCIDENTS_CONFLICT',
      true,
    );
  if (result !== 'ok') throw new Error('Invalid incident storage.');
  return next;
}
