import {
  discordContainer,
  discordPageButton,
  type DiscordActionButton,
  type DiscordLinkButton,
} from '../../lib/discord-components';
import { eventCalendarLinks } from './calendar';
import { EVENT_STATUS_LABELS, type CommunityEvent } from './contracts';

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

export function buildEventAnnouncement(event: CommunityEvent, appUrl?: string, rsvp?: EventAnnouncementRsvp | null) {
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
    appUrl?.startsWith('https://') && event.status !== 'cancelled' ? eventCalendarLinks(event, appUrl) : null;
  const links = [
    ...discordPageButton('View community event', appUrl, `/events#${event.id}`),
    ...(calendar
      ? [...httpsLink('Google Calendar', calendar.google), ...httpsLink('Apple / Outlook (.ics)', calendar.ics)]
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
