import '../../../lib/assert-server';
import type { DashboardSession } from '../../auth/server/session-store';
import { loadBankHistoryFor, sessionMember } from '../../bank/server/service';
import { peekPlaytimeBoard } from '../../playtime/server/leaderboard';
import { readFleet } from '../../vehicles/server/fleet';
import { bankMonths, type PersonalRecap } from '../model';
import { optional } from './recap';

/** What else the dashboard already knows about the member: time played, vehicles and bank activity. */
export async function memberExtras(
  session: DashboardSession,
  recap: PersonalRecap,
): Promise<Pick<PersonalRecap, 'playtime' | 'fleet' | 'bank'>> {
  const [playtime, fleet, bank] = await Promise.all([
    optional(async () => {
      const entries = (await peekPlaytimeBoard())?.data.entries ?? [];
      const mine = recap.character ? entries.find((entry) => entry.name === recap.character) : undefined;
      return mine ? { seconds: mine.seconds, rank: mine.rank, of: entries.length } : null;
    }),
    optional(async () => {
      const { vehicles } = await readFleet(session);
      return vehicles.length
        ? { count: vehicles.length, names: vehicles.slice(0, 6).map((vehicle) => vehicle.name) }
        : null;
    }),
    optional(async () => {
      const transfers = await loadBankHistoryFor(sessionMember(session));
      return bankMonths(
        transfers.map((transfer) => transfer.createdAt),
        recap.year,
      );
    }),
  ]);
  return { playtime, fleet, bank };
}
