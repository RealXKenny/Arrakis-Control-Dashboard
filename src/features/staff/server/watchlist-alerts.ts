import { easternDay } from '../../../lib/time/eastern';
import '../../../lib/assert-server';
import type { DashboardSession } from '../../auth/server/session-store';
import type { InboxAlert } from '../../inbox/model';
import { canOpenPage } from '../pages';
import { WATCHLIST_ALERT_MS } from '../watchlist';
import { effectiveStaffLevel, staffMenuLevel } from './levels';
import { readSiteSettings } from './store';
import { recentWatchLogins } from './watchlist';

export type WatchlistInboxSource = {
  status: 'checked' | 'not-applicable';
  detail: string;
  alerts: InboxAlert[];
};

/**
 * Inbox source for the staff watchlist (#171). Only staff who can open the Members page right now see watched logins,
 * because the alert names the member and the staff note.
 *
 * The cheap menu hint (session roles + grant) rules out ordinary members without a Discord call; anyone it marks as
 * staff is then checked with the fresh tier (`effectiveStaffLevel`, which also applies an owner lockdown) and the
 * owner's page-tier choice for `mod-members`. A failed Discord check reads as `member`, so nothing leaks on errors.
 */
export async function watchlistInboxAlerts(session: DashboardSession, now = Date.now()): Promise<WatchlistInboxSource> {
  const notStaff: WatchlistInboxSource = {
    status: 'not-applicable',
    detail: 'Watchlist alerts are for staff who can open the Members page.',
    alerts: [],
  };
  if ((await staffMenuLevel(session)) === 'member') return notStaff;
  const [level, settings] = await Promise.all([effectiveStaffLevel(session), readSiteSettings()]);
  if (level === 'member' || !canOpenPage(level, 'mod-members', settings.pageTiers)) return notStaff;
  const logins = await recentWatchLogins(now);
  return {
    status: 'checked',
    detail: `Logins by watched players in the last ${WATCHLIST_ALERT_MS / 3_600_000} hours, from the five-minute player check.`,
    alerts: logins.map((entry) => ({
      // A new login is a new alert, so dismissing one does not hide the next.
      id: `watchlist:${entry.id}:${entry.lastLoginAt}`,
      category: 'watchlist',
      priority: 'attention',
      title: `${entry.character} logged into the game`.slice(0, 240),
      detail: (entry.note ? `${entry.note} · ` : '')
        .concat(`Watched until ${easternDay(new Date(entry.expiresAt).getTime())}.`)
        .slice(0, 600),
      action: 'Open member',
      href: `/mod/members?id=${entry.id}`,
    })),
  };
}
