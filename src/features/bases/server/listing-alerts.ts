import { easternDay } from '../../../lib/time/eastern';
import '../../../lib/assert-server';
import type { DashboardSession } from '../../auth/server/session-store';
import type { InboxAlert } from '../../inbox/model';
import { EXPIRY_REMINDER_DAYS, lifetimeDays, listingState, readListingStates } from './listing-state';
import { listBases } from './marketplace';
import { ownerKeysForId } from './owner-key';

/** Inbox source (#22): the member's own listings that expire within a week, have expired, or were moderated. */
export async function listingAlerts(session: DashboardSession): Promise<{ alerts: InboxAlert[]; detail: string }> {
  const keys = ownerKeysForId(session.user.id);
  const own = (await listBases()).filter((summary) => keys.includes(summary.ownerKey ?? ''));
  const states = await readListingStates();
  const now = Date.now();
  const alerts: InboxAlert[] = [];
  for (const summary of own) {
    const state = listingState(summary, states, now);
    const href = `/bases/${summary.id}`;
    if (state.moderation)
      alerts.push({
        id: `listing:${summary.id}:moderation:${state.moderation.at}`,
        category: 'marketplace',
        priority: 'attention',
        title: `${summary.title.slice(0, 160)} was ${state.moderation.status === 'hidden' ? 'hidden' : 'removed'} by a moderator`,
        detail: state.moderation.reason.slice(0, 600),
        action: 'View listing',
        href,
      });
    else if (state.expiresAt !== null && state.expiresAt - now <= EXPIRY_REMINDER_DAYS * 86_400_000)
      alerts.push({
        id: `listing:${summary.id}:expiry:${state.expiresAt}`,
        category: 'marketplace',
        priority: state.expired ? 'urgent' : 'attention',
        title: state.expired
          ? `${summary.title.slice(0, 180)} has expired`
          : `${summary.title.slice(0, 160)} expires on ${easternDay(new Date(state.expiresAt).getTime())}`,
        detail: state.expired
          ? 'Other members no longer see it. Renew it to list it again.'
          : 'Renew it with one click to keep it in the marketplace.',
        action: 'Renew listing',
        href,
      });
  }
  const days = lifetimeDays();
  return {
    alerts,
    detail:
      days > 0
        ? `Your base listings: expiry within ${EXPIRY_REMINDER_DAYS} days (listings last ${days} days unless renewed) and moderator actions.`
        : 'Your base listings: moderator actions. Listings do not expire on this server.',
  };
}
