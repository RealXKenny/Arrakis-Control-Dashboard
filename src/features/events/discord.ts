import {
  discordContainer,
  discordPageButton,
  type DiscordActionButton,
  type DiscordLinkButton,
} from '../../lib/discord-components';
import { DISCORD_LINK_URL_MAX, eventCalendarLinks, eventCalendarWindow } from './calendar';
import { EVENT_STATUS_LABELS, type CommunityEvent } from './contracts';
import { resultsPagePath } from './results-path';

/** Custom ID prefix of the Join/Leave buttons; the bot (same Discord application) answers them. */
export const EVENT_RSVP_PREFIX = 'event-rsvp:';

/** Aggregate sign-up counts shown on the post. Never names who signed up. */
export type EventAnnouncementRsvp = {
  registered: number;
  capacity: number;
  waiting: number;
  /** Registration still takes new sign-ups (published, scheduled, not started, not cancelled). */
  open: boolean;
};

function httpsLink(label: string, url: string): DiscordLinkButton[] {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password
      ? [{ type: 2, style: 5, label, url: parsed.toString() }]
      : [];
  } catch {
    return [];
  }
}

/**
 * The event's Discord post. `results` is true once the event's results page (#204) is published; the post then links
 * to it first, so the post that announced the event also leads to how it ended.
 */
export function buildEventAnnouncement(
  event: CommunityEvent,
  appUrl?: string,
  rsvp?: EventAnnouncementRsvp | null,
  results = false,
) {
  const date = (value: string) => `<t:${Math.floor(Date.parse(value) / 1000)}:f>`;
  const schedule =
    [
      event.startsAt ? `Starts ${date(event.startsAt)} (<t:${Math.floor(Date.parse(event.startsAt) / 1000)}:R>)` : '',
      event.endsAt ? `Ends ${date(event.endsAt)}` : '',
    ]
      .filter(Boolean)
      .join(' · ') || 'Schedule to be announced';
  const going = rsvp
    ? `**Going:** ${rsvp.registered}/${rsvp.capacity}${rsvp.waiting ? ` · **Waiting list:** ${rsvp.waiting}` : ''}`
    : '';
  const actions: DiscordActionButton[] =
    rsvp?.open && event.startsAt
      ? [
          {
            type: 2,
            style: 3,
            label: rsvp.registered >= rsvp.capacity ? 'Join waiting list' : 'Join',
            custom_id: `${EVENT_RSVP_PREFIX}join:${event.id}`,
            emoji: { name: '✅' },
          },
          {
            type: 2,
            style: 2,
            label: 'Leave',
            custom_id: `${EVENT_RSVP_PREFIX}leave:${event.id}`,
            emoji: { name: '👋' },
          },
          { type: 2, style: 2, label: 'My status', custom_id: `${EVENT_RSVP_PREFIX}status:${event.id}` },
        ]
      : [];
  // Like the page button, calendar links only point at a public HTTPS dashboard, never a local development address.
  const calendar =
    appUrl?.startsWith('https://') && event.status !== 'cancelled'
      ? eventCalendarLinks(event, appUrl, { maxLength: DISCORD_LINK_URL_MAX })
      : null;
  const links = [
    ...(results ? discordPageButton('See the results', appUrl, resultsPagePath(event.id)) : []),
    ...discordPageButton('View community event', appUrl, `/events#${event.id}`),
    ...(calendar
      ? [
          ...httpsLink('Google Calendar', calendar.google),
          ...httpsLink('Outlook', calendar.outlook),
          ...httpsLink('Apple Calendar (.ics)', calendar.ics),
        ]
      : []),
  ];
  return discordContainer(
    [
      `# ${event.title}`,
      `**Community event · ${EVENT_STATUS_LABELS[event.status]}**`,
      event.summary,
      `## Prizes\n${[event.prizeSolaris ? `**${event.prizeSolaris.toLocaleString('en-US')} Solaris coins**` : '', event.prizeItems].filter(Boolean).join('\n') || 'Prizes to be announced.'}`,
      event.attendeeSolaris
        ? `**Attendance reward**\n${event.attendeeSolaris.toLocaleString('en-US')} Solaris paid into the player bank of every signed-up member who attends.`
        : '',
      `**Schedule**\n${schedule}`,
      `**How to enter**\n${event.participation || 'Entry details will be announced on the dashboard.'}`,
      [
        going,
        actions.length
          ? 'Press **Join** to sign up right here; it counts the same as signing up on the dashboard, and you get a DM reminder before it starts.'
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
      'Full details and competition rules are available on Community events.',
    ],
    links,
    undefined,
    actions,
  );
}

/** Discord's `EXTERNAL` entity type and `GUILD_ONLY` privacy level. */
const DISCORD_EXTERNAL_EVENT = 3;
const DISCORD_GUILD_ONLY = 2;
/** Statuses that still belong in the server's Events tab; completed and cancelled events leave it. */
const SCHEDULED_STATUSES = new Set<CommunityEvent['status']>(['upcoming', 'open', 'judging']);

export type DiscordScheduledEventBody = {
  name: string;
  description: string;
  scheduled_start_time: string;
  scheduled_end_time: string;
  entity_type: typeof DISCORD_EXTERNAL_EVENT;
  privacy_level: typeof DISCORD_GUILD_ONLY;
  channel_id: null;
  entity_metadata: { location: string };
};

function clip(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

/** The dashboard page of the event when the dashboard has a public HTTPS address that fits Discord's location. */
export function scheduledEventLocation(event: Pick<CommunityEvent, 'id'>, appUrl?: string): string {
  const fallback = 'Dune: Awakening';
  if (!appUrl?.startsWith('https://')) return fallback;
  try {
    const url = new URL(`/events#${event.id}`, appUrl);
    if (url.username || url.password) return fallback;
    const text = url.toString();
    return text.length <= 100 ? text : fallback;
  } catch {
    return fallback;
  }
}

/**
 * The Discord Scheduled Event that mirrors a dashboard event, or null when it should not be in the Events tab:
 * drafts, events without a start, completed or cancelled events and events that already ended. Only text the
 * public Discord post already shows is used, never drafts, sign-ups or names.
 */
export function buildDiscordScheduledEvent(
  event: CommunityEvent,
  appUrl?: string,
  now = Date.now(),
): DiscordScheduledEventBody | null {
  if (event.visibility !== 'published' || !SCHEDULED_STATUSES.has(event.status)) return null;
  const window = eventCalendarWindow(event);
  if (!window || window.end <= now) return null;
  const location = scheduledEventLocation(event, appUrl);
  const prizes = [
    event.prizeSolaris ? `${event.prizeSolaris.toLocaleString('en-US')} Solaris coins` : '',
    event.prizeItems,
  ]
    .filter(Boolean)
    .join(' · ');
  const footer = location.startsWith('https://')
    ? `Sign up and full details: ${location}`
    : 'Sign up and full details on the Arrakis Control dashboard.';
  const body = [
    event.summary,
    prizes ? `**Prizes:** ${prizes}` : '',
    event.attendeeSolaris
      ? `**Attendance reward:** ${event.attendeeSolaris.toLocaleString('en-US')} Solaris for every signed-up member who attends.`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');
  return {
    name: clip(event.title, 100),
    description: `${clip(body, 1000 - footer.length - 2)}\n\n${footer}`,
    scheduled_start_time: new Date(window.start).toISOString(),
    scheduled_end_time: new Date(window.end).toISOString(),
    entity_type: DISCORD_EXTERNAL_EVENT,
    privacy_level: DISCORD_GUILD_ONLY,
    channel_id: null,
    entity_metadata: { location },
  };
}
