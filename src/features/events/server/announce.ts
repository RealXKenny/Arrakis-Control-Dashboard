import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { describeOperationalError } from '../../../lib/errors';
import { discordContainer } from '../../../lib/discord-components';
import { syncDiscordAnnouncement, type DiscordAnnouncementResult } from '../../../server/integrations/discord-bot';
import { buildEventAnnouncement } from '../discord';
import { eventIdSchema } from '../contracts';
import { listCommunityEvents } from './store';
import { extendAllSeries } from './series-store';
import { getRedisClient } from '../../../lib/redis/client';
import { eventRegistrationSummary } from '../registrations';
import type { CommunityEvent } from '../contracts';
import { readEventRegistration } from './registrations-store';
import { resultsLinkIds } from './results-store';
import { listScheduledEventIds, syncDiscordScheduledEvent } from './scheduled-event';

const log = createLogger('DISCORD');
const stateKey = (id: string) => `arrakis:{community-events}:discord:${eventIdSchema.parse(id)}`;

/** Aggregate counts for the post's Going line and Join/Leave buttons; null (no buttons) while they cannot be read. */
async function rsvpCounts(event: CommunityEvent) {
  if (!event.startsAt) return null;
  try {
    const summary = eventRegistrationSummary(event, await readEventRegistration(event.id), '');
    return {
      registered: summary.registered,
      capacity: summary.capacity,
      waiting: summary.waiting,
      open: summary.state !== 'closed',
    };
  } catch {
    return null;
  }
}

export async function syncCommunityEvent(id: string): Promise<DiscordAnnouncementResult> {
  const env = getServerEnv();
  if (!env.DISCORD_BOT_TOKEN || !env.COMMUNITY_EVENTS_CHANNEL_ID) return { status: 'unconfigured' };
  return syncDiscordAnnouncement(stateKey(id), env.COMMUNITY_EVENTS_CHANNEL_ID, async () => {
    // Read under the Discord lease: an older request must never re-publish a newly private draft.
    const event = (await listCommunityEvents(true)).find((row) => row.id === id);
    if (event?.visibility === 'published') {
      const [rsvp, results] = await Promise.all([rsvpCounts(event), resultsLinkIds([event])]);
      return buildEventAnnouncement(event, env.APP_URL, rsvp, results.has(event.id));
    }
    const previous = await getRedisClient()?.get<{ messageId?: unknown }>(stateKey(id));
    if (!previous || typeof previous.messageId !== 'string') return null;
    return discordContainer(
      '# Community event withdrawn\n\nThis event is no longer published. Check the dashboard for current community events.',
    );
  });
}

/** Replace a previously public announcement without leaking private draft edits. */
export async function withdrawCommunityEvent(id: string): Promise<DiscordAnnouncementResult> {
  return syncCommunityEvent(id);
}

/** Event records are the durable publication intent; reconnect/restart scans recover known failed posts. */
export function startCommunityEventAnnouncements(): void {
  let running = false;
  const scan = async () => {
    if (running) return;
    running = true;
    try {
      // Repeating events (#205) first, so a date that just came into its window is posted in this same scan. A failure
      // here is logged and never stops the posts below.
      await extendAllSeries().catch((error) =>
        log.warn('Repeating events could not be extended.', { reason: describeOperationalError(error) }),
      );
      const events = await listCommunityEvents(true);
      for (const event of events) {
        const result =
          event.visibility === 'published'
            ? await syncCommunityEvent(event.id)
            : await withdrawCommunityEvent(event.id);
        if (['failed', 'unknown'].includes(result.status))
          log.warn('Community event announcement needs attention', { eventId: event.id, outcome: result.status });
      }
      // The Events tab mirror also covers events deleted on the dashboard, which only its own state still names.
      const ids = new Set([...events.map((event) => event.id), ...(await listScheduledEventIds())]);
      for (const id of ids) {
        const result = await syncDiscordScheduledEvent(id);
        if (['failed', 'unknown'].includes(result.status))
          log.warn('Discord scheduled event needs attention', { eventId: id, outcome: result.status });
      }
    } catch (error) {
      log.warn('Community event announcements are temporarily unavailable.', {
        reason: describeOperationalError(error),
      });
    } finally {
      running = false;
    }
  };
  void scan();
  const timer = setInterval(() => void scan(), 60_000);
  timer.unref();
}
