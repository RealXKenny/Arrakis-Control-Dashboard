import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { listCommunityEvents } from '../../events/server/store';
import { readEventRegistration } from '../../events/server/registrations-store';
import type { StoredOperation } from '../operations';
import { readGuildOperations } from './operations-store';
import { readGuildPolls } from './polls-store';
import {
  ANNOUNCE_WINDOW_MS,
  MAX_RECIPIENTS,
  REMINDER_WINDOW_MS,
  SETTINGS,
  changesKey,
  membersKey,
  parseSettings,
  redis,
  type StoredSettings,
} from './reminder-records';

export {
  ANNOUNCE_WINDOW_MS,
  DEFAULT_REMINDER_SETTINGS,
  REMINDER_WINDOW_MS,
  readReminderSettings,
  recordOperationChange,
  rememberGuildMember,
  reminderSettingsSchema,
  saveReminderSettings,
  type ReminderSettings,
} from './reminder-records';

/**
 * Discord reminders (#29). A guild leader opts in per guild: reminder times before an operation starts, whether the
 * bot sends them as DMs to the sign-ups or posts them in one Discord channel (mentioning the sign-ups), and whether
 * time, meeting-point and cancellation changes and poll openings and closings are announced too. Members who
 * registered for a community event get DM reminders at `EVENT_REMINDER_MINUTES`.
 *
 * The dashboard never talks to Discord itself. It exposes a small feed, authenticated with `BOT_API_TOKEN`, of what is
 * due now; the bot polls it, posts each item once (it remembers item IDs) and ignores anything older than the feed's
 * window, so a bot that was offline does not flood members with stale reminders.
 *
 * A game guild member ID is mapped to the Discord account that used it on the dashboard (recorded when a member opens
 * the guild's operations), because sign-ups only hold game IDs. Members never seen on the dashboard are not mentioned.
 *
 * Guild events (#128, operations with `calendar: true`) are for the whole guild: their reminders and change notices go
 * to every mapped member who is still on the guild roster (shared roster index), plus the sign-ups. The mapping keeps
 * members who have since left, so without a roster reading only the sign-ups are reminded, never a possible ex-member.
 */
export type ReminderItem = {
  id: string;
  kind:
    | 'operation-reminder'
    | 'operation-changed'
    | 'operation-cancelled'
    | 'poll-opened'
    | 'poll-closed'
    | 'event-reminder';
  delivery: { mode: 'dm' | 'channel'; channelId: string | null };
  recipients: string[];
  title: string;
  text: string;
  startsAt: string | null;
  url: string;
  /** Community event reminders name their event, so the bot can add Leave and calendar buttons. */
  eventId?: string;
};

function appUrl(path: string): string {
  const base = getServerEnv().APP_URL ?? 'http://localhost:3000';
  return new URL(path, base).toString();
}

const when = (iso: string) =>
  `<t:${Math.floor(Date.parse(iso) / 1000)}:F> (<t:${Math.floor(Date.parse(iso) / 1000)}:R>)`;

function eventMinutes(): number[] {
  const raw = getServerEnv().EVENT_REMINDER_MINUTES.trim();
  if (!raw || raw === '0') return [];
  return [
    ...new Set(
      raw
        .split(',')
        .map((part) => Number(part.trim()))
        .filter((value) => Number.isInteger(value) && value >= 5 && value <= 2_880),
    ),
  ].slice(0, 3);
}

/** Everything due for the bot right now. Pure reads; safe to call as often as the bot polls. */
export async function reminderFeed(now = Date.now()): Promise<ReminderItem[]> {
  const client = redis();
  const items: ReminderItem[] = [];
  const raw = await client.command(['HGETALL', SETTINGS]);
  const guilds: Array<[string, StoredSettings]> = [];
  if (Array.isArray(raw))
    for (let index = 0; index + 1 < raw.length; index += 2) {
      const settings = parseSettings(raw[index + 1]);
      if (settings?.enabled) guilds.push([String(raw[index]), settings]);
    }
  for (const [guildId, settings] of guilds.slice(0, 200)) {
    const delivery = {
      mode: settings.delivery,
      channelId: settings.delivery === 'channel' ? settings.channelId : null,
    };
    const map = await client.command(['HGETALL', membersKey(guildId)]);
    const discord = new Map<string, string>();
    if (Array.isArray(map))
      for (let index = 0; index + 1 < map.length; index += 2) discord.set(String(map[index]), String(map[index + 1]));
    const recipients = (memberIds: string[]) =>
      [...new Set(memberIds.map((id) => discord.get(id)).filter((id): id is string => !!id))].slice(0, MAX_RECIPIENTS);
    const guildLabel = settings.guildName ? ` (${settings.guildName})` : '';
    // Guild events (#128): every mapped member still on the roster. Read once per guild, only when needed.
    let everyone: string[] | null = null;
    const wholeGuild = async (): Promise<string[]> => {
      if (everyone) return everyone;
      try {
        // Loaded on first use: the player handler pulls in the Console client, which the feed needs only for events.
        const { guildRosterMemberIds } = await import('../../player/server/handler');
        const roster = await guildRosterMemberIds(guildId);
        everyone = [...discord.keys()].filter((memberId) => roster.has(memberId));
      } catch {
        everyone = [];
      }
      return everyone;
    };
    let operations: StoredOperation[] = [];
    try {
      operations = await readGuildOperations(guildId);
    } catch {
      // One unreadable guild does not hide the others.
    }
    for (const operation of operations) {
      if (operation.status !== 'scheduled') continue;
      const start = Date.parse(operation.startsAt);
      for (const minutes of settings.minutes) {
        const due = start - minutes * 60_000;
        if (due > now || now - due > REMINDER_WINDOW_MS || start <= now) continue;
        const signedUp = operation.signups.map((signup) => signup.memberId);
        const to = recipients(operation.calendar ? [...signedUp, ...(await wholeGuild())] : signedUp);
        // A guild event posted in a channel still goes out with nobody to mention: the post is for the whole guild.
        if (to.length === 0 && !(operation.calendar && delivery.mode === 'channel')) continue;
        items.push({
          id: `operation-reminder:${guildId}:${operation.id}:${operation.startsAt}:${minutes}`,
          kind: 'operation-reminder',
          delivery,
          recipients: to,
          title: `${operation.calendar ? 'Guild event' : 'Guild operation'}${guildLabel}: ${operation.title}`,
          text: `Starts ${when(operation.startsAt)}. Meeting point: ${operation.meetingPoint}.`,
          startsAt: operation.startsAt,
          url: appUrl('/guild?tab=operations'),
        });
      }
    }
    if (settings.changes) {
      const log = await client.command(['LRANGE', changesKey(guildId), 0, 49]);
      if (Array.isArray(log))
        for (const line of log) {
          try {
            const entry = JSON.parse(String(line)) as {
              id: string;
              kind: 'operation-changed' | 'operation-cancelled';
              title: string;
              startsAt: string;
              meetingPoint: string;
              changed: string[];
              memberIds: string[];
              /** Guild event (#128): tell every member still on the roster, not only `memberIds`. */
              everyone?: boolean;
              at: number;
            };
            if (now - entry.at > ANNOUNCE_WINDOW_MS) continue;
            const to = recipients(entry.everyone ? [...entry.memberIds, ...(await wholeGuild())] : entry.memberIds);
            if (to.length === 0 && !(entry.everyone && delivery.mode === 'channel')) continue;
            items.push({
              id: entry.id,
              kind: entry.kind,
              delivery,
              recipients: to,
              title:
                entry.kind === 'operation-cancelled'
                  ? `Guild operation cancelled${guildLabel}: ${entry.title}`
                  : `Guild operation changed${guildLabel}: ${entry.title}`,
              text:
                entry.kind === 'operation-cancelled'
                  ? 'The guild leader cancelled this operation.'
                  : `New ${entry.changed.join(' and ')}. Starts ${when(entry.startsAt)}. Meeting point: ${entry.meetingPoint}.`,
              startsAt: entry.startsAt,
              url: appUrl('/guild?tab=operations'),
            });
          } catch {
            // Skip a malformed entry.
          }
        }
    }
    if (settings.polls && settings.delivery === 'channel') {
      let polls: Awaited<ReturnType<typeof readGuildPolls>> = [];
      try {
        polls = await readGuildPolls(guildId);
      } catch {
        // As above.
      }
      for (const poll of polls) {
        const created = Date.parse(poll.createdAt);
        const closes = Date.parse(poll.closesAt);
        if (now - created <= ANNOUNCE_WINDOW_MS && now >= created && closes > now)
          items.push({
            id: `poll-opened:${guildId}:${poll.id}`,
            kind: 'poll-opened',
            delivery,
            recipients: [],
            title: `New guild poll${guildLabel}: ${poll.question}`,
            text: `Vote on the dashboard before ${when(poll.closesAt)}.`,
            startsAt: null,
            url: appUrl('/guild?tab=polls'),
          });
        if (closes <= now && now - closes <= ANNOUNCE_WINDOW_MS)
          items.push({
            id: `poll-closed:${guildId}:${poll.id}`,
            kind: 'poll-closed',
            delivery,
            recipients: [],
            title: `Guild poll closed${guildLabel}: ${poll.question}`,
            text: 'Results are on the dashboard.',
            startsAt: null,
            url: appUrl('/guild?tab=polls'),
          });
      }
    }
  }
  const minutes = eventMinutes();
  if (minutes.length) {
    let events: Awaited<ReturnType<typeof listCommunityEvents>> = [];
    try {
      events = await listCommunityEvents(false);
    } catch {
      // Event reminders resume on the next poll.
    }
    for (const event of events) {
      if (!event.startsAt || event.status === 'cancelled' || event.visibility !== 'published') continue;
      const start = Date.parse(event.startsAt);
      const due = minutes.filter((value) => {
        const at = start - value * 60_000;
        return at <= now && now - at <= REMINDER_WINDOW_MS && start > now;
      });
      if (due.length === 0) continue;
      let to: string[] = [];
      try {
        to = (await readEventRegistration(event.id)).entries
          .filter((entry) => entry.status === 'registered' && /^\d{15,25}$/.test(entry.owner))
          .map((entry) => entry.owner)
          .slice(0, MAX_RECIPIENTS);
      } catch {
        continue;
      }
      if (to.length === 0) continue;
      const channelId = getServerEnv().EVENT_REMINDER_CHANNEL_ID ?? null;
      for (const value of due) {
        items.push({
          id: `event-reminder:${event.id}:${event.startsAt}:${value}`,
          kind: 'event-reminder',
          delivery: { mode: 'dm', channelId: null },
          recipients: to,
          title: `Community event: ${event.title}`,
          text: `Starts ${when(event.startsAt)}. You signed up for this event.`,
          startsAt: event.startsAt,
          url: appUrl(`/events#${event.id}`),
          eventId: event.id,
        });
        // The optional channel ping mentions the same sign-ups once per reminder time.
        if (channelId)
          items.push({
            id: `event-reminder-channel:${event.id}:${event.startsAt}:${value}`,
            kind: 'event-reminder',
            delivery: { mode: 'channel', channelId },
            recipients: to,
            title: `Community event: ${event.title}`,
            text: `Starts ${when(event.startsAt)}.`,
            startsAt: event.startsAt,
            url: appUrl(`/events#${event.id}`),
            eventId: event.id,
          });
      }
    }
  }
  return items;
}
