import '../../../lib/assert-server';
import { mostWanted, type WantedItem } from '../most-wanted';
import { enrolledMarketMembers } from './alert-watch';
import { readPlanner } from './planner-store';

const CACHE_MS = 30 * 60_000;
const AT_ONCE = 10;
let cached: { at: number; items: WantedItem[] } | null = null;

/** Counts the items on members' price watchlists, at most every 30 minutes. Only counts leave the server. */
export async function marketMostWanted(now = Date.now()): Promise<WantedItem[]> {
  if (cached && now - cached.at < CACHE_MS) return cached.items;
  try {
    const members = await enrolledMarketMembers();
    const lists = [];
    for (let index = 0; index < members.length; index += AT_ONCE) {
      const read = await Promise.allSettled(members.slice(index, index + AT_ONCE).map((id) => readPlanner(id)));
      for (const result of read) if (result.status === 'fulfilled') lists.push(result.value.planner.watches);
    }
    cached = { at: now, items: mostWanted(lists) };
  } catch {
    cached = { at: now, items: [] };
  }
  return cached.items;
}
