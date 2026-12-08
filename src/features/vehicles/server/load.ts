import '../../../lib/assert-server';
import { getDuneClient } from '../../../server/integrations/dune';
import { ReadCache } from '../../../lib/cache/read-cache';
import { AppError } from '../../../lib/errors';
import { logger } from '../../../lib/logger';
import type { DashboardSession } from '../../auth/server/session-store';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { normalizeVehicles, type Vehicle } from '../normalize';
import { spendReadBudget } from '../../../server/read-budget';

export type VehiclesResult =
  | { status: 'ok'; vehicles: Vehicle[]; playerName: string }
  | { status: 'unlinked' }
  | { status: 'limited'; retryAfter: number }
  | { status: 'unavailable'; message: string };

const playerVehicles = new ReadCache<Vehicle[]>(
  (value) => JSON.stringify(value).length,
  () => true,
  // After 15s the last list answers at once while one background read refreshes it (stale-while-revalidate).
  { ttlMs: 15_000, staleMs: 10 * 60_000, maxEntries: 200 },
);

/**
 * The character link is read from the adapter, never from the 30-day session record: a member who unlinks or
 * re-links must not keep seeing the previous character's vehicles. Cached briefly per member to spare the adapter.
 */
const linkedPlayers = new ReadCache<{ id: string; name: string } | null>(
  (value) => JSON.stringify(value).length,
  () => true,
  { ttlMs: 30_000, maxEntries: 200 },
);

function resolvePlayer(session: DashboardSession): Promise<{ id: string; name: string } | null> {
  return linkedPlayers.get(`link:${session.user.id}`, () => lookupPlayer(session)).then((entry) => entry.data);
}

async function lookupPlayer(session: DashboardSession): Promise<{ id: string; name: string } | null> {
  const player = await getLinkedPlayer({
    guildId: session.guildId,
    channelId: 'dashboard',
    userId: session.user.id,
    username: session.user.username,
    roleIds: session.roleIds ?? [],
    interactionId: `vehicles-${Date.now()}`,
    commandName: 'portal',
  });
  const id = player.pawnId ?? player.controllerId;
  if (!player.linked || id === null || id === undefined || !player.characterName) return null;
  return { id: String(id), name: player.characterName };
}

export async function loadVehicles(session: DashboardSession): Promise<VehiclesResult> {
  const budget = await spendReadBudget();
  if (!budget.allowed) return { status: 'limited', retryAfter: budget.retryAfter };

  try {
    const player = await resolvePlayer(session);
    if (!player) return { status: 'unlinked' };

    const entry = await playerVehicles.get(`vehicles:${player.id}`, async () => {
      const raw = await getDuneClient().request('GET', `/api/players/${encodeURIComponent(player.id)}/vehicles`);
      return normalizeVehicles(raw, player.name);
    });
    return { status: 'ok', vehicles: entry.data, playerName: player.name };
  } catch (error) {
    if (error instanceof AppError && error.expose) return { status: 'unavailable', message: error.message };
    logger.error('Unable to load vehicles', error);
    return { status: 'unavailable', message: 'Vehicle data is unreachable right now. Try again shortly.' };
  }
}
