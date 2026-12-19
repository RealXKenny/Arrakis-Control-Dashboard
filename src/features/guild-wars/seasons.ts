/**
 * Guild wars seasons (#130), browser-safe part.
 *
 * A season is one calendar month (UTC) of guild wars weeks: every Monday-UTC week belongs to the month its Monday is in,
 * so a season has four or five weeks and no week is split. When a week closes, the `guild-wars` worker folds it into
 * its season record (`server/seasons.ts`), which never expires, so a season stays browsable long after the eight weekly
 * records it was built from are gone. Only closed weeks count: a running season's standings are "so far" and grow by
 * one week every Monday.
 *
 * Views carry guild ids (for the link to each guild's page, the same ids the guild leaderboards link with) and names.
 * Character ids never leave the server: fighters appear by name with their guild.
 */

/** `YYYY-MM`: the month a season covers. */
export type GuildWarSeasonId = string;

const SEASON_ID = /^(\d{4})-(0[1-9]|1[0-2])$/;

export function isSeasonId(value: unknown): value is GuildWarSeasonId {
  return typeof value === 'string' && SEASON_ID.test(value) && Number(value.slice(0, 4)) >= 2000;
}

/** The season a week belongs to: the month of its Monday. `weekId` is `YYYY-MM-DD`. */
export const seasonOfWeek = (weekId: string): GuildWarSeasonId => weekId.slice(0, 7);

/** Midnight UTC on the first of the season's month. */
export function seasonMonthStart(id: GuildWarSeasonId): number {
  return Date.UTC(Number(id.slice(0, 4)), Number(id.slice(5, 7)) - 1, 1);
}

export type SeasonStanding = {
  rank: number;
  guildId: string;
  guild: string;
  kills: number;
  deaths: number;
  /** Members who got at least one kill for this guild during the season. */
  fighters: number;
  /** Weeks this guild finished first. */
  weeksWon: number;
};

export type SeasonFighter = { rank: number; name: string; guildId: string; guild: string; kills: number };

/** One guild's move between two weeks' standings: `from` and `to` are ranks (1 is first). */
export type SeasonMove = { guildId: string; guild: string; from: number; to: number };

export type SeasonWeek = {
  /** `YYYY-MM-DD`, the week's Monday. */
  id: string;
  /** The week's winner, or null when no guild scored a kill. */
  leader: { guildId: string; guild: string; kills: number } | null;
  guilds: number;
  kills: number;
  /** The biggest climb from the week before, among guilds ranked in both weeks; null for the first week. */
  climb: SeasonMove | null;
  /** The biggest fall from the week before, among guilds ranked in both weeks; null for the first week. */
  fall: SeasonMove | null;
};

export type GuildWarSeasonView = {
  id: GuildWarSeasonId;
  /** `running` until the season's last week has closed. */
  status: 'running' | 'final';
  /** Closed weeks folded in so far. */
  weeks: SeasonWeek[];
  standings: SeasonStanding[];
  fighters: SeasonFighter[];
  rivalries: Array<{ guilds: [string, string]; kills: [number, number] }>;
  updatedAt: number | null;
};

export type GuildWarSeasonsResponse = {
  /** Every season on record, newest first. */
  seasons: GuildWarSeasonId[];
  /** The season shown, or null when no season has a closed week yet. */
  season: GuildWarSeasonView | null;
};

/** Weekly standings row as stored in a season, the input to {@link weekMoves}. */
export type StoredWeekRow = { guildId: string; guild: string; kills: number; deaths: number };

/**
 * The biggest climb and fall between two consecutive weeks. Only guilds ranked in both weeks count: a guild that
 * appears for the first time has no rank to climb from. Ties go to the higher final rank, then the guild id.
 */
export function weekMoves(
  previous: readonly StoredWeekRow[],
  current: readonly StoredWeekRow[],
): { climb: SeasonMove | null; fall: SeasonMove | null } {
  const before = new Map(previous.map((row, index) => [row.guildId, index + 1]));
  const moves: SeasonMove[] = [];
  current.forEach((row, index) => {
    const from = before.get(row.guildId);
    if (from !== undefined && from !== index + 1)
      moves.push({ guildId: row.guildId, guild: row.guild, from, to: index + 1 });
  });
  const order = (a: SeasonMove, b: SeasonMove) => a.to - b.to || a.guildId.localeCompare(b.guildId);
  const climbs = moves
    .filter((move) => move.to < move.from)
    .sort((a, b) => b.from - b.to - (a.from - a.to) || order(a, b));
  const falls = moves
    .filter((move) => move.to > move.from)
    .sort((a, b) => b.to - b.from - (a.to - a.from) || order(a, b));
  return { climb: climbs[0] ?? null, fall: falls[0] ?? null };
}
