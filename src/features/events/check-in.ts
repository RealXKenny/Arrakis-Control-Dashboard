import type { CommunityEvent } from './contracts';

/**
 * Event check-in (#105 in the bot's roadmap, April 2027): at an event's start time the bot posts a Check in button in
 * Discord; members who signed up and press it within 30 minutes are marked present, shown as "Checked in" on Admin ->
 * Events, and paid with the other attendees when an administrator pays the attendance reward. Check-in never pays.
 */
export const CHECK_IN_WINDOW_MS = 30 * 60_000;

/** When check-in for an event opens and closes, or null when the event can't be checked in to at all. */
export function checkInWindow(
  event: Pick<CommunityEvent, 'startsAt' | 'status' | 'visibility'>,
): { opensAt: number; closesAt: number } | null {
  if (event.visibility !== 'published' || event.status === 'cancelled' || !event.startsAt) return null;
  const opensAt = Date.parse(event.startsAt);
  if (!Number.isFinite(opensAt)) return null;
  return { opensAt, closesAt: opensAt + CHECK_IN_WINDOW_MS };
}

/** Whether check-in is open now: from the start time for 30 minutes. */
export function checkInOpen(event: Pick<CommunityEvent, 'startsAt' | 'status' | 'visibility'>, now: number): boolean {
  const window = checkInWindow(event);
  return window !== null && now >= window.opensAt && now < window.closesAt;
}
