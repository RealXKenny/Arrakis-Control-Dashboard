import type { BountyTarget, Kill } from './engine';

/**
 * Validates the Console's combat history (`GET /api/players/combat`) into what the bounty board needs: recent PvP
 * kills and the characters with recorded PvP history (the only ones that can carry a bounty). Kills are player kills
 * only; storms, sandworms and self-inflicted deaths are never in the history. Controller ids stay on the server.
 */
const MAX_ROWS = 5_000;
export const FEED_KILLS = 50;
const MAX_NAME_LENGTH = 64;
const ID = /^[1-9]\d{0,19}$/;
const KILL_ID = /^[A-Za-z0-9:_.|-]{1,120}$/;

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function cleanName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value
    .replace(/\p{Cc}/gu, ' ')
    .trim()
    .slice(0, MAX_NAME_LENGTH);
  return name && name !== 'Unknown Player' ? name : null;
}

function idOf(row: Record<string, unknown>, keys: readonly string[]): string | null {
  for (const key of keys) {
    const raw = row[key];
    const text = typeof raw === 'number' && Number.isSafeInteger(raw) ? String(raw) : raw;
    if (typeof text === 'string' && ID.test(text.trim())) return text.trim();
  }
  return null;
}

function time(value: unknown): number | null {
  const at = typeof value === 'string' || typeof value === 'number' ? new Date(value).getTime() : NaN;
  return Number.isFinite(at) && at > 0 ? at : null;
}

export type CombatFeed = { kills: Kill[]; targets: BountyTarget[] };

/** `null` when the Console does not record combat. Throws on a malformed reply, so a half-read never matches a kill. */
export function parseCombatFeed(raw: unknown): CombatFeed | null {
  const payload = object(raw);
  if (!payload) throw new Error('Invalid combat response');
  if (!Array.isArray(payload.leaderboard)) {
    if (payload.supported === false) return null;
    throw new Error('Invalid combat response');
  }
  if (payload.supported === false && payload.leaderboard.length === 0) return null;
  if (payload.leaderboard.length > MAX_ROWS) throw new Error('Combat leaderboard too long');

  // Characters by name; a name two characters share is left out, so a bounty can never land on the wrong one.
  const byName = new Map<string, BountyTarget | null>();
  for (const value of payload.leaderboard) {
    const row = object(value);
    if (!row) throw new Error('Invalid combat row');
    const id = idOf(row, ['controllerId', 'controller_id']);
    const name = cleanName(row.name);
    if (!id || !name) continue;
    const key = name.toLowerCase();
    const known = byName.get(key);
    if (known === undefined) byName.set(key, { id, name });
    else if (known && known.id !== id) byName.set(key, null);
  }
  const targets = [...byName.values()]
    .filter((target): target is BountyTarget => target !== null)
    .sort((a, b) => a.name.localeCompare(b.name));

  const kills: Kill[] = [];
  for (const value of Array.isArray(payload.recentKills) ? payload.recentKills.slice(0, FEED_KILLS) : []) {
    const row = object(value);
    const at = row ? time(row.time ?? row.at) : null;
    if (!row || at === null) continue;
    const killerId = idOf(row, ['killerId', 'killerControllerId', 'killer_id']);
    const victimId = idOf(row, ['victimId', 'victimControllerId', 'victim_id']);
    const killerName = cleanName(row.killer);
    const victimName = cleanName(row.victim);
    const given = typeof row.id === 'string' || typeof row.id === 'number' ? String(row.id) : '';
    // Without the Console's own id, the time and both sides identify the kill well enough to never pay it twice.
    const id = KILL_ID.test(given)
      ? given
      : `k:${at}:${killerId ?? killerName ?? '?'}:${victimId ?? victimName ?? '?'}`.slice(0, 120);
    kills.push({ id, at, killerId, killerName, victimId, victimName });
  }
  return { kills, targets };
}
