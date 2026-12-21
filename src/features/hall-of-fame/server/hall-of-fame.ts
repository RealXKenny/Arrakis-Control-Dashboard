import '../../../lib/assert-server';
import { loadDungeonWeek } from '../../dungeons/server/weekly';
import { WEEK_MS, loadWeek, weekId, weekStart } from '../../solaris/server/weekly';
import {
  HALL_OF_FAME_CHAMPIONS,
  HALL_OF_FAME_WEEKS,
  type HallChampion,
  type HallOfFame,
  type HallWinner,
} from '../model';

type RawWinner = { place: number; id: string; name: string | null; prize: string; gain?: string; runs?: number };

/**
 * Most weekly wins first, then most podiums, then name. Counted by player id so a renamed character keeps their
 * wins; the newest name is shown.
 */
export function tallyChampions(weeks: ReadonlyArray<ReadonlyArray<RawWinner>>): HallChampion[] {
  const byId = new Map<string, HallChampion>();
  for (const winners of weeks)
    for (const winner of winners) {
      const entry = byId.get(winner.id) ?? { name: winner.name, wins: 0, podiums: 0 };
      if (winner.place === 1) entry.wins++;
      if (winner.place <= 3) entry.podiums++;
      entry.name ??= winner.name;
      byId.set(winner.id, entry);
    }
  return [...byId.values()]
    .filter((entry) => entry.wins > 0)
    .sort((a, b) => b.wins - a.wins || b.podiums - a.podiums || (a.name ?? '').localeCompare(b.name ?? ''))
    .slice(0, HALL_OF_FAME_CHAMPIONS);
}

const podium = (winners: ReadonlyArray<RawWinner>): HallWinner[] =>
  winners
    .filter((winner) => winner.place <= 3)
    .sort((a, b) => a.place - b.place)
    .map(({ place, name, prize, gain, runs }) => ({
      place,
      name,
      prize,
      ...(gain !== undefined ? { gain } : {}),
      ...(runs !== undefined ? { runs } : {}),
    }));

/**
 * The hall of fame: the podiums of the last eight closed weeks of the Solaris race and the dungeon runs race, and the
 * characters with the most weekly wins. Read from the stored week records, so it never reaches the Console.
 */
export async function readHallOfFame(now = Date.now()): Promise<HallOfFame> {
  const start = weekStart(now);
  const ids = Array.from({ length: HALL_OF_FAME_WEEKS }, (_, index) => weekId(start - (index + 1) * WEEK_MS));
  const [solaris, dungeons] = await Promise.all([
    Promise.all(ids.map((id) => loadWeek(id).catch(() => null))),
    Promise.all(ids.map((id) => loadDungeonWeek(id).catch(() => null))),
  ]);
  const solarisWinners = solaris.map((week) => (week?.closed?.winners ?? []) as RawWinner[]);
  const dungeonWinners = dungeons.map((week) => (week?.closed?.winners ?? []) as RawWinner[]);
  return {
    weeks: ids
      .map((id, index) => ({
        weekId: id,
        solaris: podium(solarisWinners[index]!),
        dungeons: podium(dungeonWinners[index]!),
      }))
      .filter((week) => week.solaris.length > 0 || week.dungeons.length > 0),
    champions: { solaris: tallyChampions(solarisWinners), dungeons: tallyChampions(dungeonWinners) },
    weeksKept: HALL_OF_FAME_WEEKS,
  };
}

/** Server-render the hall of fame; storage trouble becomes the page's unavailable state. */
export async function loadHallOfFame(): Promise<HallOfFame | null> {
  try {
    return await readHallOfFame();
  } catch {
    return null;
  }
}
