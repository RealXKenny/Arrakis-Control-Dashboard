import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { logger } from '../../../lib/logger';
import { getDuneClient, type DuneConsoleClient } from '../../../server/integrations/dune';
import {
  InvalidReadingError,
  readShared,
  type CachePolicy,
  CacheUnavailableError,
} from '../../../lib/cache/shared-cache';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { json, requireApiSession } from '../../../server/http';
import { memberRows } from '../../guilds/members';
import { guildMemberId } from '../../guilds/member-identity';
import {
  TERRITORY_MAPS,
  isTerritoryMap,
  summarizeTerritory,
  territoryMapOf,
  type GuildBase,
  type TerritoryArea,
  type TerritoryMap,
  type TerritoryView,
} from '../territory';
import { asObject as object } from '../../../lib/guards';

/**
 * Guild territory (#164): which guild holds which part of Hagga Basin and the Deep Desert.
 *
 * The Console reports no guild on a base, so one coordinated crawl joins three reads:
 * - `GET /api/guilds` (paged): every guild's id and name,
 * - `GET /api/guilds/{id}/members`: each guild's roster (player ids),
 * - `GET /api/players/{id}/bases?access=owner`: the live bases each member owns (permission rank 1), with map and
 *   world position. Owner rank only, so a base shared with co-owners counts once, for its owner's guild.
 * That is one request per guild plus one per member, so the result is shared through the Redis cache and refreshed
 * at most every thirty minutes for everyone, never per viewer. Only the per-area summary is stored (see
 * `territory.ts`): no player ids, base ids or positions.
 */
export const TERRITORY_FRESH_MS = 30 * 60_000;
const DAY_MS = 86_400_000;
const GUILD_PAGE_SIZE = 100;
const MAX_GUILD_PAGES = 10;
const MAX_MEMBERS_PER_GUILD = 500;
const MAX_MEMBERS = 3_000;
const CONCURRENCY = 8;
const TIMEOUT_MS = 10_000;
/** More unreadable guilds or members than this share means the crawl is unreliable; keep the last good reading. */
const MAX_UNREADABLE_SHARE = 0.25;
const SAFE_ID = /^[a-zA-Z0-9_-]{1,128}$/;
const MAX_NAME = 100;
const MAX_AREAS = 200;

type Caller = Pick<DuneConsoleClient, 'request'>;

export type TerritoryReading = {
  maps: Record<TerritoryMap, TerritoryArea[]>;
  guilds: number;
  members: number;
  unreadable: number;
  truncated: boolean;
};

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : '';
}

/** Every guild the Console lists, as `{ id, name }`. Throws when the directory cannot be read. */
export async function listGuilds(
  client: Caller,
): Promise<{ guilds: { id: string; name: string }[]; truncated: boolean }> {
  const guilds = new Map<string, string>();
  let truncated = false;
  for (let page = 0; page < MAX_GUILD_PAGES; page++) {
    const reply = await client.request('GET', '/api/guilds', {
      query: { page, pageSize: GUILD_PAGE_SIZE },
      timeoutMs: TIMEOUT_MS,
    });
    const holder = object(reply);
    const rows = Array.isArray(reply) ? reply : Array.isArray(holder?.rows) ? holder.rows : holder?.data;
    if (!Array.isArray(rows)) throw new InvalidReadingError('Invalid guild directory');
    for (const entry of rows) {
      const row = object(entry);
      if (!row) continue;
      const id = text(row.guild_id ?? row.guildId ?? row.id);
      const name = text(row.guild_name ?? row.guildName ?? row.name);
      if (SAFE_ID.test(id) && name && !guilds.has(id)) guilds.set(id, name.slice(0, MAX_NAME));
    }
    if (rows.length < GUILD_PAGE_SIZE) break;
    if (page === MAX_GUILD_PAGES - 1) truncated = true;
  }
  return { guilds: [...guilds].map(([id, name]) => ({ id, name })), truncated };
}

/**
 * `bases?access=owner` rows as `{ map, x, y }` on the territory maps. Rows naming another relationship are skipped in
 * case a Console build ignores the filter; rows on other maps or without a position are skipped. Null for a bad reply.
 */
export function parseOwnedBasePositions(value: unknown): { map: TerritoryMap; x: number; y: number }[] | null {
  const payload = object(value);
  if (!payload) return null;
  if (payload.supported === false || object(payload.capabilities)?.bases === false) return [];
  if (!Array.isArray(payload.rows)) return null;
  const bases: { map: TerritoryMap; x: number; y: number }[] = [];
  for (const entry of payload.rows) {
    const row = object(entry);
    if (!row) continue;
    if (typeof row.relationship === 'string' && row.relationship.trim().toLowerCase() !== 'owner') continue;
    const map = territoryMapOf(row.map);
    const x = Number(row.x ?? object(row.position)?.x);
    const y = Number(row.y ?? object(row.position)?.y);
    if (map && Number.isFinite(x) && Number.isFinite(y)) bases.push({ map, x, y });
  }
  return bases;
}

/** One full crawl. Exported for tests; production goes through the shared cache below. */
export async function crawlTerritory(client: Caller): Promise<TerritoryReading> {
  const { guilds, truncated: guildsTruncated } = await listGuilds(client);
  let truncated = guildsTruncated;
  let unreadable = 0;
  const members: { id: string; guild: { id: string; name: string } }[] = [];
  const seen = new Set<string>();
  const options = { retryRead: false, timeoutMs: TIMEOUT_MS };

  // Rosters first, a few at a time. A player is counted for the first guild that lists them.
  const guildQueue = [...guilds];
  const readRosters = async () => {
    for (let guild = guildQueue.shift(); guild; guild = guildQueue.shift()) {
      try {
        const rows = memberRows(
          await client.request('GET', `/api/guilds/${encodeURIComponent(guild.id)}/members`, options),
        );
        if (rows.length > MAX_MEMBERS_PER_GUILD) truncated = true;
        for (const row of rows.slice(0, MAX_MEMBERS_PER_GUILD)) {
          const id = guildMemberId(row);
          if (!id || seen.has(id)) continue;
          if (members.length >= MAX_MEMBERS) {
            truncated = true;
            break;
          }
          seen.add(id);
          members.push({ id, guild });
        }
      } catch {
        unreadable++;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, guildQueue.length) }, readRosters));
  if (guilds.length > 0 && unreadable / guilds.length > MAX_UNREADABLE_SHARE)
    throw new InvalidReadingError('Too many guild rosters could not be read');

  const bases: GuildBase[] = [];
  let unreadableMembers = 0;
  const memberQueue = [...members];
  const readBases = async () => {
    for (let member = memberQueue.shift(); member; member = memberQueue.shift()) {
      try {
        const owned = parseOwnedBasePositions(
          await client.request('GET', `/api/players/${encodeURIComponent(member.id)}/bases`, {
            ...options,
            query: { access: 'owner' },
          }),
        );
        if (!owned) {
          unreadableMembers++;
          continue;
        }
        for (const base of owned) bases.push({ guild: member.guild, ...base });
      } catch {
        unreadableMembers++;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, memberQueue.length) }, readBases));
  if (members.length > 0 && unreadableMembers / members.length > MAX_UNREADABLE_SHARE)
    throw new InvalidReadingError('Too many members could not be read');

  return {
    maps: summarizeTerritory(bases),
    guilds: guilds.length,
    members: members.length,
    unreadable: unreadable + unreadableMembers,
    truncated,
  };
}

const AREA_KEY = /^(?:[A-I][1-9]|region:\d{1,6})$/;
const count = (value: unknown): number => {
  if (!Number.isSafeInteger(value) || (value as number) < 0) throw new InvalidReadingError();
  return value as number;
};

/** Validates a stored reading (the same shape a crawl returns). Anything off rejects the whole reading. */
export function parseStoredTerritory(raw: unknown): TerritoryReading {
  const payload = object(raw);
  const maps = object(payload?.maps);
  if (!payload || !maps || typeof payload.truncated !== 'boolean') throw new InvalidReadingError();
  const parsed = {} as Record<TerritoryMap, TerritoryArea[]>;
  for (const map of TERRITORY_MAPS) {
    const areas = maps[map];
    if (!Array.isArray(areas) || areas.length > MAX_AREAS) throw new InvalidReadingError();
    parsed[map] = areas.map((value) => {
      const area = object(value);
      if (!area || typeof area.area !== 'string' || !AREA_KEY.test(area.area)) throw new InvalidReadingError();
      if (area.holder === null) return { area: area.area, holder: null };
      const holder = object(area.holder);
      if (
        !holder ||
        typeof holder.id !== 'string' ||
        !SAFE_ID.test(holder.id) ||
        typeof holder.name !== 'string' ||
        !holder.name ||
        holder.name.length > MAX_NAME
      )
        throw new InvalidReadingError();
      return { area: area.area, holder: { id: holder.id, name: holder.name } };
    });
  }
  return {
    maps: parsed,
    guilds: count(payload.guilds),
    members: count(payload.members),
    unreadable: count(payload.unreadable),
    truncated: payload.truncated,
  };
}

const policy = (): CachePolicy<TerritoryReading> => ({
  name: 'guild-territory',
  version: 1,
  freshMs: TERRITORY_FRESH_MS,
  retainMs: 7 * DAY_MS,
  validate: parseStoredTerritory,
  // A cold crawl reads every guild roster and every member's bases.
  lockMs: 180_000,
});

/** The shared territory reading; crawls the Console only when the cached one is older than thirty minutes. */
export async function readTerritory() {
  return readShared(policy(), ['all'], () => crawlTerritory(getDuneClient()));
}

const WARN_EVERY_MS = 10 * 60_000;
let warnedAt = 0;

/**
 * Says in the console why there is no reading, at most every ten minutes. While another request is still building the
 * first one there is nothing wrong, so that case stays quiet.
 */
export function reportNoReading(error: unknown, now = Date.now()) {
  const reason = error instanceof CacheUnavailableError ? error.reason : 'upstream';
  if (reason === 'busy' || now - warnedAt < WARN_EVERY_MS) return;
  warnedAt = now;
  logger.warn(
    reason === 'invalid'
      ? 'Guild territory is not ready: the Console answered for too few guilds or members (it may be restarting)'
      : 'Guild territory is not ready: the Console did not answer (it may be restarting)',
  );
}

/** `GET /api/v2/map/territory?map=HaggaBasin|DeepDesert`: the areas each guild holds on that map. */
export async function getTerritory(request: Request) {
  const session = await requireApiSession();
  const map = new URL(request.url).searchParams.get('map');
  if (!isTerritoryMap(map)) throw new AppError('Invalid map.', 400, 'INVALID_MAP', true);
  const limit = await checkRateLimit(`map-territory:${session.user.id}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed)
    throw new AppError(
      'Guild territory is temporarily unavailable.',
      limit.storageUnavailable ? 503 : 429,
      'RATE_LIMITED',
      true,
    );
  let reading;
  try {
    reading = await readTerritory();
  } catch (error) {
    reportNoReading(error);
    throw new AppError(
      'Guild territory is unavailable right now. Try again shortly.',
      503,
      'TERRITORY_UNAVAILABLE',
      true,
    );
  }
  const view: TerritoryView = {
    map,
    areas: reading.data.maps[map],
    observedAt: new Date(reading.fetchedAt).toISOString(),
    partial: reading.data.unreadable > 0 || reading.data.truncated,
  };
  return json({ ok: true, territory: view });
}
