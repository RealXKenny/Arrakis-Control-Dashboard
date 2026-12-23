import '../../../lib/assert-server';
import { achievementsFor } from '../../achievements/server/service';
import { readHallOfFame } from '../../hall-of-fame/server/hall-of-fame';
import { peekHoldingsBoard } from '../../holdings/server/leaderboard';
import { formatPlaytime } from '../../playtime/model';
import { peekPlaytimeBoard } from '../../playtime/server/leaderboard';
import { kdRatio } from '../../pvp/model';
import { peekPvpBoard } from '../../pvp/server/leaderboard';
import { findEntry, peekSolarisBoard } from '../../solaris/server/leaderboard';
import { kofiSupporterIds } from '../../support/server/kofi-donations';
import type { CardStat, PlayerCardView } from '../model';
import type { CardRecord } from './store';

/**
 * Builds a card from the leaderboards' cached readings only. A public link never starts a Console crawl: a board that
 * has no cached reading is simply left off. Each source has a short deadline, and finished cards are kept a minute.
 */
const SOURCE_DEADLINE_MS = 2500;
const CARD_CACHE_MS = 60_000;

const globals = globalThis as typeof globalThis & {
  arrakisCardCache?: Map<string, { at: number; key: string; view: PlayerCardView }>;
};
const cache = (globals.arrakisCardCache ??= new Map());

async function settle<T>(work: Promise<T>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work.catch(() => null),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), SOURCE_DEADLINE_MS);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const sameName = (a: string | null | undefined, b: string) =>
  typeof a === 'string' && a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();

const count = (value: number) => value.toLocaleString('en-US');

/** Solari balances are exact BIGINT strings: group the digits without going through a float. */
export function groupDigits(value: string): string {
  const negative = value.startsWith('-');
  const digits = negative ? value.slice(1) : value;
  if (!/^\d+$/.test(digits)) return value;
  return `${negative ? '-' : ''}${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export async function buildCardView(record: CardRecord): Promise<PlayerCardView> {
  const key = JSON.stringify([record.character, record.sections]);
  const hit = cache.get(record.slug);
  if (hit && hit.key === key && Date.now() - hit.at < CARD_CACHE_MS) return hit.view;

  const name = record.character.name;
  const on = record.sections;
  const [solaris, pvp, playtime, holdings, fame, supporters, achievements] = await Promise.all([
    on.solaris ? settle(peekSolarisBoard()) : null,
    on.pvp ? settle(peekPvpBoard()) : null,
    on.playtime ? settle(peekPlaytimeBoard()) : null,
    on.ice || on.builders ? settle(peekHoldingsBoard()) : null,
    on.hallOfFame ? settle(readHallOfFame()) : null,
    on.supporter ? settle(kofiSupporterIds()) : null,
    on.badges
      ? settle(
          achievementsFor(record.owner, {
            ids: new Set(
              [record.character.pawnId, record.character.controllerId].filter((id): id is string => Boolean(id)),
            ),
          }),
        )
      : null,
  ]);

  const stats: CardStat[] = [];
  const readAt: number[] = [];
  if (solaris) {
    readAt.push(solaris.fetchedAt);
    const entry = findEntry(solaris.data, record.character.pawnId);
    if (entry)
      stats.push({
        section: 'solaris',
        label: 'Solari',
        value: groupDigits(entry.balance),
        rank: entry.rank,
        of: solaris.data.rows.length || null,
      });
  }
  if (pvp?.data.supported) {
    readAt.push(pvp.fetchedAt);
    const entry = pvp.data.entries.find((row) => sameName(row.name, name));
    if (entry)
      stats.push({
        section: 'pvp',
        label: 'PvP K/D',
        value: `${count(entry.kills)} / ${count(entry.deaths)} (${kdRatio(entry)})`,
        rank: entry.rank,
        of: pvp.data.entries.length || null,
      });
  }
  if (playtime) {
    readAt.push(playtime.fetchedAt);
    const entry = playtime.data.entries.find((row) => sameName(row.name, name));
    if (entry)
      stats.push({
        section: 'playtime',
        label: 'Playtime',
        value: formatPlaytime(entry.seconds),
        rank: entry.rank,
        of: playtime.data.entries.length || null,
      });
  }
  if (holdings) {
    readAt.push(holdings.fetchedAt);
    const ice = on.ice && holdings.data.iceSupported ? holdings.data.ice.find((row) => sameName(row.name, name)) : null;
    if (ice)
      stats.push({
        section: 'ice',
        label: 'Processed Ice',
        value: count(ice.total),
        rank: ice.rank,
        of: holdings.data.ice.length || null,
      });
    const builder =
      on.builders && holdings.data.basesSupported
        ? holdings.data.builders.find((row) => sameName(row.name, name))
        : null;
    if (builder)
      stats.push({
        section: 'builders',
        label: 'Building pieces',
        value: count(builder.pieces),
        rank: builder.rank,
        of: holdings.data.builders.length || null,
      });
  }
  let hallOfFame: PlayerCardView['hallOfFame'] = null;
  if (fame) {
    let solarisWins = 0;
    let dungeonWins = 0;
    let podiums = 0;
    for (const week of fame.weeks) {
      for (const winner of week.solaris)
        if (sameName(winner.name, name)) {
          if (winner.place === 1) solarisWins++;
          podiums++;
        }
      for (const winner of week.dungeons)
        if (sameName(winner.name, name)) {
          if (winner.place === 1) dungeonWins++;
          podiums++;
        }
    }
    hallOfFame = { solarisWins, dungeonWins, podiums };
  }

  const view: PlayerCardView = {
    character: name,
    stats,
    hallOfFame,
    supporter: Boolean(supporters?.has(record.owner)),
    badges: (achievements ?? []).filter((entry) => entry.state !== 'locked').map((entry) => entry.name),
    readAt: readAt.length ? Math.min(...readAt) : null,
  };
  cache.set(record.slug, { at: Date.now(), key, view });
  if (cache.size > 2000) cache.delete(cache.keys().next().value as string);
  return view;
}

/** Test hook. */
export function resetCardCache(): void {
  cache.clear();
}
