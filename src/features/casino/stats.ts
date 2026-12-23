/** Casino play statistics (#192), worked out from a member's own recent rounds. Browser-safe. */
type StatRound = { game: string; status: string; stake: string; net: string | null };

export type GameStats = { game: string; rounds: number; wins: number; staked: bigint; net: bigint };
export type CasinoStats = Omit<GameStats, 'game'> & { biggestWin: bigint; games: GameStats[] };

/** Only settled rounds count; open and cancelled ones have no result. Amounts stay exact as BigInt. */
export function casinoStats(rows: readonly StatRound[]): CasinoStats {
  const total: CasinoStats = { rounds: 0, wins: 0, staked: 0n, net: 0n, biggestWin: 0n, games: [] };
  const games = new Map<string, GameStats>();
  for (const row of rows) {
    if (row.status !== 'settled' || row.net === null) continue;
    const stake = BigInt(row.stake);
    const net = BigInt(row.net);
    const game = games.get(row.game) ?? { game: row.game, rounds: 0, wins: 0, staked: 0n, net: 0n };
    for (const entry of [total, game]) {
      entry.rounds += 1;
      if (net > 0n) entry.wins += 1;
      entry.staked += stake;
      entry.net += net;
    }
    if (net > total.biggestWin) total.biggestWin = net;
    games.set(row.game, game);
  }
  total.games = [...games.values()].sort((a, b) => b.rounds - a.rounds || a.game.localeCompare(b.game));
  return total;
}
