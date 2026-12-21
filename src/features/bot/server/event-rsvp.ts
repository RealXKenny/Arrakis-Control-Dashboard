import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { NextResponse } from '../../../server/pages-api';
import { DISCORD_LINK_URL_MAX, eventCalendarLinks } from '../../events/calendar';
import { eventIdSchema, type CommunityEvent } from '../../events/contracts';
import { eventRegistrationSummary } from '../../events/registrations';
import { syncCommunityEvent } from '../../events/server/announce';
import { readEventRegistration, mutateEventRegistration } from '../../events/server/registrations-store';
import { listCommunityEvents } from '../../events/server/store';
import { refuseBotRequest } from './auth';

const rsvpSchema = z
  .object({
    eventId: eventIdSchema,
    userId: z.string().regex(/^\d{15,25}$/),
    action: z.enum(['join', 'leave', 'status']),
  })
  .strict();

/**
 * Join and Leave buttons under a community event's Discord post (`POST /api/v1/bot/events/rsvp`). The bot sends the
 * Discord user who pressed the button; a dashboard registration is keyed by the same Discord user ID, so both places
 * share one seat. The answer carries only that member's own status and the aggregate counts, never the roster.
 */

/**
 * The bot's RSVP answer carries only the Google and `.ics` links: the shared contract
 * (`tests/fixtures/bot-api/event-rsvp*.json`) has exactly those two, and the bot validates them, so links added for
 * the web page (Outlook, #206) stay out of it.
 */
function botCalendarLinks(event: CommunityEvent, appUrl: string) {
  // The bot shows these as Discord link buttons, which refuse URLs over 512 characters.
  const links = eventCalendarLinks(event, appUrl, { maxLength: DISCORD_LINK_URL_MAX });
  return links ? { google: links.google, ics: links.ics } : null;
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:event-rsvp', limit: 120 });
  if (refused) return refused;
  const input = rsvpSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid RSVP.' }, { status: 400 });
  const { eventId, userId, action } = input.data;
  try {
    const event = (await listCommunityEvents(false)).find((item) => item.id === eventId);
    if (!event) return NextResponse.json({ ok: false, outcome: 'missing' }, { status: 404 });
    let registration = null as Awaited<ReturnType<typeof mutateEventRegistration>> | null;
    let outcome: 'joined' | 'waiting' | 'left' | 'unchanged' | 'closed' | 'full' | 'status' = 'status';
    const before = eventRegistrationSummary(event, await readEventRegistration(event.id), userId);
    if (action === 'status') registration = before;
    else {
      const change = action === 'join' ? 'register' : 'cancel';
      if ((change === 'register' && before.ownStatus) || (change === 'cancel' && !before.ownStatus)) {
        registration = before;
        outcome = 'unchanged';
      } else {
        // One retry covers a sign-up that landed between the read and the write; nothing else is retried.
        for (let attempt = 0; attempt < 2 && !registration; attempt += 1) {
          const current =
            attempt === 0 ? before : eventRegistrationSummary(event, await readEventRegistration(event.id), userId);
          try {
            registration = await mutateEventRegistration(event, { action: change, revision: current.revision }, userId);
          } catch (error) {
            if (error instanceof AppError && error.code === 'REGISTRATION_CONFLICT' && attempt === 0) continue;
            if (error instanceof AppError && error.code === 'REGISTRATION_CLOSED') {
              registration = current;
              outcome = 'closed';
            } else if (error instanceof AppError && error.code === 'REGISTRATION_FULL') {
              registration = current;
              outcome = 'full';
            } else throw error;
          }
        }
        if (!registration) throw new AppError('Registration changed.', 409, 'REGISTRATION_CONFLICT', true);
        if (outcome === 'status')
          outcome = change === 'cancel' ? 'left' : registration.ownStatus === 'waiting' ? 'waiting' : 'joined';
        if (['joined', 'waiting', 'left'].includes(outcome)) {
          void recordAudit({
            event: 'community.event_registration',
            outcome: 'success',
            actor: userId,
            data: { eventId, action: change, status: registration.ownStatus ?? 'none', source: 'discord' },
          });
          // Refresh the counts on the Discord post; a busy or failed edit is caught up by the minute scan.
          void syncCommunityEvent(eventId).catch(() => undefined);
        }
      }
    }
    const appUrl = getServerEnv().APP_URL;
    return NextResponse.json({
      ok: true,
      apiVersion: '1',
      outcome,
      event: {
        id: event.id,
        title: event.title,
        startsAt: event.startsAt,
        url: appUrl ? new URL(`/events#${event.id}`, appUrl).toString() : null,
        calendar: appUrl ? botCalendarLinks(event, appUrl) : null,
      },
      registration: {
        status: registration.ownStatus,
        waitlistPosition: registration.ownWaitlistPosition,
        registered: registration.registered,
        capacity: registration.capacity,
        waiting: registration.waiting,
        open: registration.state !== 'closed',
      },
    });
  } catch (error) {
    if (error instanceof AppError && error.statusCode < 500)
      return NextResponse.json({ ok: false, error: error.message, code: error.code }, { status: error.statusCode });
    return NextResponse.json({ ok: false, error: 'Event registration is temporarily unavailable.' }, { status: 503 });
  }
}
