'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { eventCalendarLinks, eventsCalendarSubscription } from '../calendar';
import type { CommunityEvent } from '../contracts';

const linkClass =
  'inline-flex min-h-11 items-center rounded-xl border border-sand-200/15 px-3 text-xs font-semibold text-sand-200 hover:border-spice-500/40 hover:text-spice-200';

/**
 * "Add to calendar" links for one scheduled event (#206): Google Calendar, Outlook on the web, and a `.ics` file for
 * Apple Calendar and desktop Outlook. Times go out in UTC and each calendar app shows them in the member's own time
 * zone; every entry links back to the event's card.
 */
export function EventCalendarButtons({ event, appUrl }: { event: CommunityEvent; appUrl: string }) {
  const tr = usePhrase();
  const links = event.status === 'cancelled' ? null : eventCalendarLinks(event, appUrl);
  if (!links) return null;
  return (
    <div role="group" aria-label={tr('Add to calendar')} className="mt-4 flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs text-sand-500">
        <Phrase>{'Add to calendar'}</Phrase>
      </span>
      <a className={linkClass} href={links.google} rel="noopener noreferrer">
        <Phrase>{'Google Calendar'}</Phrase>
      </a>
      <a className={linkClass} href={links.outlook} rel="noopener noreferrer">
        <Phrase>{'Outlook'}</Phrase>
      </a>
      <a className={linkClass} href={links.ics} download={`${event.id}.ics`}>
        <Phrase>{'Apple Calendar (.ics)'}</Phrase>
      </a>
    </div>
  );
}

/** Subscribe once and every published event shows up (and updates) in the member's calendar app. */
export function EventsCalendarSubscribe({ appUrl }: { appUrl: string }) {
  const tr = usePhrase();
  const links = eventsCalendarSubscription(appUrl);
  return (
    <div
      role="group"
      aria-label={tr('Subscribe to community events')}
      className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-sand-200/10 bg-obsidian-900/40 p-4 text-sm"
    >
      <p className="min-w-0 flex-1 text-sand-400">
        <Phrase>{'Subscribe once and every community event shows up in your calendar, kept up to date.'}</Phrase>
      </p>
      <a className={linkClass} href={links.google} rel="noopener noreferrer">
        <Phrase>{'Google Calendar'}</Phrase>
      </a>
      <a className={linkClass} href={links.webcal}>
        <Phrase>{'Apple / Outlook'}</Phrase>
      </a>
      <a className={linkClass} href={links.feed}>
        <Phrase>{'Calendar feed link'}</Phrase>
      </a>
    </div>
  );
}
