import { record, rows, label } from '../player/inventory';
import { getNumber } from '../../lib/format';
import type { PopulationHistory } from './population';
import type { FactionSplit } from '../factions/model';
import { activeSpiceFields, type SpiceField } from '../map/spice';

export type WorldReading = {
  observedAt: string;
  map: string;
  /** `fields` (since 2.0.36): each active field's id, sector and size, for the live map and the bot's spice pings. */
  spice: { count: number; sectors: string[]; fields?: SpiceField[] } | null;
  nextCycleAt: string | null;
  population?: PopulationHistory | null;
  totalPlayHours?: number | null;
  /** Characters per House (Atreides, unaligned, Harkonnen); null until the first faction crawl has finished. */
  factions?: FactionSplit | null;
  /** When the faction split was counted (ISO), so the page can say how old it is. */
  factionsAt?: string | null;
  market: { listings: number | null; items: number | null; playerListings: number | null } | null;
  council: {
    term: string;
    startsAt?: string | null;
    endsAt: string | null;
    decided: number;
    total: number;
    atreides: number;
    harkonnen: number;
    /** House that holds the Landsraad seat this term, when the Console reports one. */
    reigning?: 'atreides' | 'harkonnen' | null;
    activeDecree?: string | null;
    electedDecree?: string | null;
    /** The saved decree ids, for the game's decree pictures. */
    activeDecreeKey?: string | null;
    electedDecreeKey?: string | null;
    /** The term's board in Console order: one entry per Great House (Sysselraad tasks excluded). */
    houses?: CouncilHouse[];
  } | null;
};

export type CouncilHouse = {
  name: string;
  /** The saved house id ("DA_HouseAlexin"), for the game's house symbol. */
  key?: string | null;
  winner: 'atreides' | 'harkonnen' | null;
  /** Share of the goal reached (0-100) while undecided, when the Console reports contributions and a goal. */
  progress: number | null;
};

const SIDES = new Set(['atreides', 'harkonnen']);
function side(value: unknown): 'atreides' | 'harkonnen' | null {
  const name = String(value ?? '')
    .trim()
    .toLowerCase();
  return SIDES.has(name) ? (name as 'atreides' | 'harkonnen') : null;
}

/** Console asset names ("DA_HouseRichese", "DA_Decree_SpiceYield") as words ("Richese", "Spice Yield"). */
export function readableName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const words = value
    .trim()
    .replace(/^DA_/i, '')
    .replace(/^(House|Decree)_?/i, '')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
  return words ? words.slice(0, 60) : null;
}

function house(task: Record<string, unknown>, index: number): CouncilHouse {
  const winner = task.completed === true ? side(task.winning_faction) : null;
  const goal = Number(task.goal_amount);
  const reached = Number(task.faction_progress);
  return {
    name: readableName(task.display_name) ?? readableName(task.house_name) ?? `House ${index + 1}`,
    key: typeof task.house_name === 'string' ? task.house_name.slice(0, 80) : null,
    winner,
    progress:
      task.completed !== true && Number.isFinite(goal) && goal > 0 && Number.isFinite(reached) && reached >= 0
        ? Math.min(99, Math.floor((reached / goal) * 100))
        : null,
  };
}

function date(value: unknown): string | null {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return null;
  return new Date(value).toISOString();
}

export function worldReading(map: string, markers: unknown, market: unknown, landsraad: unknown): WorldReading {
  const source = record(markers);
  // Dev note: public aggregates may pass; admin records know what they did.
  const entries = rows(markers);
  const spice = entries?.filter((entry) => entry.type === 'spice_active');
  const exchange = record(market);
  const council = record(landsraad);
  const term = record(council.term);
  const tasks = rows(council.tasks)?.filter((task) => task.sysselraad !== true);
  return {
    observedAt: new Date().toISOString(),
    map,
    spice:
      record(source.capabilities).spice_active === true && spice
        ? {
            count: spice.length,
            sectors: [
              ...new Set(spice.map((entry) => label(entry.sector, '')).filter((sector) => /^[A-I][1-9]$/.test(sector))),
            ].sort(),
            fields: activeSpiceFields(spice),
          }
        : null,
    nextCycleAt: date(source.coriolisNextCycleAt),
    market:
      market != null && record(exchange.capabilities).exchange !== false
        ? {
            listings: getNumber(exchange.totalListings),
            items: getNumber(exchange.uniqueItems),
            playerListings: getNumber(exchange.playerListings),
          }
        : null,
    council:
      record(council.capabilities).landsraad !== false && term.term_id != null && tasks
        ? {
            term: label(term.term_id),
            startsAt: date(term.start_time),
            endsAt: date(term.end_time),
            decided: tasks.filter((task) => task.completed === true).length,
            total: tasks.length,
            atreides: tasks.filter(
              (task) => task.completed === true && String(task.winning_faction).toLowerCase() === 'atreides',
            ).length,
            harkonnen: tasks.filter(
              (task) => task.completed === true && String(task.winning_faction).toLowerCase() === 'harkonnen',
            ).length,
            reigning: side(term.reigning_faction),
            activeDecree: readableName(term.active_decree),
            electedDecree: readableName(term.elected_decree),
            activeDecreeKey: typeof term.active_decree === 'string' ? term.active_decree.slice(0, 80) : null,
            electedDecreeKey: typeof term.elected_decree === 'string' ? term.elected_decree.slice(0, 80) : null,
            houses: tasks.slice(0, 40).map(house),
          }
        : null,
  };
}

export function timeRemaining(value: string | null, now: number): string {
  if (!value) return 'Not reported';
  const remaining = Date.parse(value) - now;
  if (!Number.isFinite(remaining)) return 'Not reported';
  if (remaining <= 0) return 'Awaiting update';
  const minutes = Math.floor(remaining / 60000);
  return `${Math.floor(minutes / 1440)}d ${Math.floor(minutes / 60) % 24}h ${minutes % 60}m`;
}
