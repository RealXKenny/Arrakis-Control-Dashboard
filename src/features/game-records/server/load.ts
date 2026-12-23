import '../../../lib/assert-server';
import { getDuneClient } from '../../../server/integrations/dune';
import { gameDbEnabled, readGameDb } from '../../../server/integrations/game-db';
import type { PowerWarning } from '../../guilds/upkeep';
import type { GameStats } from '../achievements';
import { hotSpots, rankExplorers, type Explorer, type HotSpot } from '../model';

const FRESH_MS = 5 * 60_000;
const PAGE_SIZE = 100;
const MAX_PAGES = 20;

/** One reading shared by every viewer for five minutes; a failure is retried on the next request. */
function shared<T>(load: () => Promise<T>, demo: T): () => Promise<T | null> {
  let cached: { at: number; value: Promise<T> } | null = null;
  return async () => {
    // Demo Mode has no game database, so these pages show made-up rows.
    if (process.env.DEMO_MODE === 'true') return demo;
    if (!gameDbEnabled()) return null;
    if (!cached || Date.now() - cached.at > FRESH_MS) cached = { at: Date.now(), value: load() };
    try {
      return await cached.value;
    } catch {
      cached = null;
      return null;
    }
  };
}

async function characterNames(): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  for (let page = 0; page < MAX_PAGES; page++) {
    const reply = (await getDuneClient().request(
      'GET',
      `/api/players?status=all&page=${page}&pageSize=${PAGE_SIZE}`,
    )) as {
      rows?: Record<string, unknown>[];
    } | null;
    const rows = Array.isArray(reply?.rows) ? reply.rows : [];
    for (const row of rows) {
      const id = row.player_controller_id ?? row.controller_id;
      if (id != null && typeof row.character_name === 'string' && row.character_name.trim())
        names.set(String(id), row.character_name.trim().slice(0, 64));
    }
    if (rows.length < PAGE_SIZE) break;
  }
  return names;
}

/** Null when the game database is off or cannot be read. */
export const readHotSpots: () => Promise<HotSpot[] | null> = shared(
  async () =>
    hotSpots(
      await readGameDb(
        `select map, x, y from dune.game_events
       where event_type = 0 and custom_data->>'m_KillerType' = 'Player' and x <> 0
       order by universe_time desc limit 5000`,
      ),
    ),
  [
    { map: 'DeepDesert', place: 'E5', kills: 14 },
    { map: 'HaggaBasin', place: 'Hagga Rift', kills: 6 },
    { map: 'PolarSink', place: 'Polar Sink', kills: 3 },
  ],
);

export const readExplorers: () => Promise<Explorer[] | null> = shared(async () => {
  const [rows, names] = await Promise.all([
    readGameDb(
      `select s.player_controller_id::text as id, count(*)::int as areas
       from dune.map_areas a join dune.encrypted_player_state s on s.id = a.character_id
       where a.time_discovered is not null and s.player_controller_id is not null
       group by 1 order by 2 desc limit 200`,
    ),
    characterNames(),
  ]);
  return rankExplorers(rows, names);
}, [
  { rank: 1, name: 'Liet Ecologist', areas: 62 },
  { rank: 2, name: 'Desert Navigator', areas: 48 },
  { rank: 3, name: 'Chani Kynes', areas: 31 },
]);

/** Low power warnings the game recorded in the last week. The base name is whatever its owner typed. */
export const readPowerWarnings: () => Promise<PowerWarning[] | null> = shared(
  async () =>
    (
      await readGameDb<{ player: string; base: string | null; seconds_left: string | null; at: string }>(
        `select actor_id::text as player, custom_data->>'m_BaseName' as base,
              custom_data->>'m_PowerTimeLeftSeconds' as seconds_left,
              (extract(epoch from universe_time) * 1000)::bigint::text as at
         from dune.game_events
        where event_type = 95 and universe_time > now() - interval '7 days'
        order by universe_time desc limit 5000`,
      )
    ).map((row) => ({
      player: row.player,
      base: (row.base || 'Base').slice(0, 64),
      secondsLeft: Number(row.seconds_left) || 0,
      at: Number(row.at),
    })),
  [],
);

/** One member's own figures. Null when the game database is off or cannot be read. */
export async function readGameStats(controllerId: string): Promise<GameStats | null> {
  if (process.env.DEMO_MODE === 'true') return { dungeons: 4, tracks: [{ track: 'Exploration', level: 22 }] };
  // Only digits ever reach the query text.
  if (!gameDbEnabled() || !/^[1-9]\d{0,18}$/.test(controllerId)) return null;
  try {
    const [dungeons, tracks] = await Promise.all([
      readGameDb<{ count: string }>(
        `select count(*)::text as count from dune.dungeon_completion_players where player_id = ${controllerId}`,
      ),
      readGameDb<{ track: string; level: string }>(
        `select track_type::text as track, level::text as level from dune.specialization_tracks
          where player_id = ${controllerId}`,
      ),
    ]);
    return {
      dungeons: Number(dungeons[0]?.count) || 0,
      tracks: tracks
        .slice(0, 12)
        .map((row) => ({ track: row.track.slice(0, 40), level: Math.floor(Number(row.level)) || 0 })),
    };
  } catch {
    return null;
  }
}
