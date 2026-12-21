import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { DuneConsoleClient } from '../../../server/integrations/dune';

/** Console guild lookups shared by the chat worker (which guilds to listen to) and guild chat access checks. */
const PAGE_SIZE = 100;
const MAX_PAGES = 10;
const ROSTER_CONCURRENCY = 5;

export type ConsoleRequest = (path: string, query?: Record<string, string | number>) => Promise<unknown>;

function rowsOf(value: unknown): Record<string, unknown>[] {
  const data = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  const rows = Array.isArray(value)
    ? value
    : Array.isArray(data.rows)
      ? data.rows
      : Array.isArray(data.data)
        ? data.data
        : Array.isArray(data.guilds)
          ? data.guilds
          : Array.isArray(data.members)
            ? data.members
            : null;
  if (!rows) throw new Error('Unexpected Console guild response.');
  return rows.filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object');
}

export function idText(value: unknown): string | null {
  return (typeof value === 'string' || typeof value === 'number') && String(value) !== '' ? String(value) : null;
}

/** Every game guild ID the Console lists, the same IDs the game uses in `chat.guild.<id>`. */
export async function listGameGuilds(request: ConsoleRequest): Promise<{ id: string; name?: string }[]> {
  const guilds = new Map<string, { id: string; name?: string }>();
  for (let page = 0; page < MAX_PAGES; page++) {
    const rows = rowsOf(await request('/api/guilds', { page, pageSize: PAGE_SIZE }));
    for (const row of rows.slice(0, PAGE_SIZE)) {
      const id = idText(row.guild_id ?? row.guildId ?? row.id);
      if (!id || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) continue;
      const name = row.name ?? row.guildName ?? row.guild_name;
      guilds.set(id, { id, ...(typeof name === 'string' && name.trim() ? { name: name.trim() } : {}) });
    }
    if (rows.length < PAGE_SIZE) break;
  }
  return [...guilds.values()];
}

/** The game guild whose roster lists one of `playerIds`, matched by ID only. */
export async function findPlayerGameGuild(
  request: ConsoleRequest,
  playerIds: readonly string[],
): Promise<{ id: string; name?: string } | null> {
  const own = new Set(playerIds.filter(Boolean));
  if (!own.size) return null;
  const guilds = await listGameGuilds(request);
  for (let index = 0; index < guilds.length; index += ROSTER_CONCURRENCY) {
    const batch = await Promise.all(
      guilds.slice(index, index + ROSTER_CONCURRENCY).map(async (guild) => {
        const members = rowsOf(await request(`/api/guilds/${encodeURIComponent(guild.id)}/members`));
        const found = members.some((member) =>
          [member.player_id, member.playerId, member.pawnId, member.pawn_id, member.controllerId, member.controller_id]
            .map(idText)
            .some((id) => id !== null && own.has(id)),
        );
        return found ? guild : null;
      }),
    );
    const found = batch.find(Boolean);
    if (found) return found;
  }
  return null;
}

/** Read-only Console requests for guild lookups. Throws when the Console isn't configured. */
export function consoleGuildRequest(timeoutMs = 5_000): ConsoleRequest {
  const env = getServerEnv();
  if (!env.DUNE_API_URL || !env.DUNE_API_KEY) throw new Error('Console is unavailable.');
  const client = new DuneConsoleClient(env.DUNE_API_URL, env.DUNE_API_KEY);
  return (path, query) => client.request('GET', path, { query, timeoutMs }) as Promise<unknown>;
}

/** Every game guild the Console lists. */
export function listConsoleGameGuilds(): Promise<{ id: string; name?: string }[]> {
  return listGameGuilds(consoleGuildRequest(10_000));
}
