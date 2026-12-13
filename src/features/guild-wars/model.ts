/**
 * Guild wars scoreboard (browser-safe types): weekly guild-vs-guild PvP standings. Each week (Monday 00:00 to Monday
 * 00:00 UTC, the same weeks as the weekly races) a guild scores the PvP kills its members made, and the deaths they
 * took, from the Console's recorded combat history. Rivalries count kills between members of two different guilds
 * from the Console's recent kill feed. Guild and character names only, never ids.
 */
export type GuildWarStanding = {
  rank: number;
  guild: string;
  kills: number;
  deaths: number;
  /** Members who got at least one kill this week. */
  fighters: number;
  /** The member with the most kills for this guild this week. */
  mvp: string | null;
};

/** Kills between two guilds this week: `kills[0]` is what `guilds[0]` scored against `guilds[1]`. */
export type GuildRivalry = { guilds: [string, string]; kills: [number, number] };

export type GuildWarWinner = { place: number; guild: string; kills: number; deaths: number };

export type GuildWarsResponse = {
  ok: true;
  /** False when the Console does not record combat. */
  supported: boolean;
  week: {
    id: string;
    startsAt: number;
    endsAt: number;
    updatedAt: number | null;
    standings: GuildWarStanding[];
    rivalries: GuildRivalry[];
  };
  last: { id: string; winners: GuildWarWinner[] } | null;
};

/** Kills per death with two decimals; no deaths shows the kills themselves. */
export function formatKd(kills: number, deaths: number): string {
  return (deaths === 0 ? kills : kills / deaths).toFixed(2);
}
