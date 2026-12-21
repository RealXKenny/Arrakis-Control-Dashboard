import type { BotFeed } from '../server/dashboard';
import { ago, AreaChart, Bars, Columns, Empty, formatCount, layout, Panel, RowList } from './staff-dashboard';
import type { Locale } from '../../../lib/i18n/locales';
import { translatePhrase } from '../../../lib/i18n/phrases';

const series = (values: number[], labels: string[]) =>
  values.map((value, index) => ({ label: labels[index] ?? '', value }));

function sub(feed: BotFeed, now: number) {
  return `From the bot ${feed.stats.version}, ${ago(feed.stats.receivedAt, now)}${feed.fresh ? '' : ' (not updating)'}`;
}

function Missing({ title }: { title: string }) {
  return (
    <Panel title={title}>
      <Empty>
        The bot has not sent its numbers yet. Bot 2.0.24 or newer sends them every 5 minutes once DASHBOARD_URL and
        DASHBOARD_API_TOKEN are set on the bot.
      </Empty>
    </Panel>
  );
}

/** Moderator view of the bot's numbers: tickets and the safety tools. */
export function ModDiscord({ feed, now, locale = 'en' }: { feed: BotFeed | null; now: number; locale?: Locale }) {
  const trPhrase = (text: string) => translatePhrase(locale, text);
  if (!feed) return <Missing title={trPhrase('Discord tickets and safety')} />;
  const { tickets, honeypot, applications } = feed.stats;
  return (
    <div className={layout.wide}>
      <Panel title={trPhrase('Discord tickets')} sub={sub(feed, now)}>
        {tickets ? (
          <>
            <Columns label={trPhrase('Tickets opened per day')} series={series(tickets.openedPerDay, feed.dayLabels)} />
            <Bars label={trPhrase('Open tickets by category')} series={tickets.byCategory} />
          </>
        ) : (
          <Empty>Tickets are off on the bot (no database).</Empty>
        )}
      </Panel>
      <Panel title={trPhrase('Discord safety')} sub="Honeypot catches and staff applications">
        <RowList
          label={trPhrase('Discord safety')}
          empty=""
          rows={[
            ...(tickets
              ? [
                  {
                    key: 'unclaimed',
                    state: tickets.unclaimed > 0 ? 'warn' : 'good',
                    title: trPhrase('Tickets nobody has claimed'),
                    meta: formatCount(tickets.unclaimed, locale),
                  },
                  {
                    key: 'close',
                    title: trPhrase('Median time to close (7 days)'),
                    meta: tickets.medianCloseHours7d === null ? '—' : `${tickets.medianCloseHours7d.toFixed(1)} h`,
                  },
                ]
              : []),
            ...(honeypot
              ? [
                  {
                    key: 'honeypot',
                    state: honeypot.caught24h > 0 ? 'warn' : 'good',
                    title: trPhrase('Honeypot catches'),
                    sub: `${honeypot.caught7d} in 7 days · ${honeypot.caught30d} in 30 days`,
                    meta: `${formatCount(honeypot.caught24h, locale)} today`,
                  },
                ]
              : [{ key: 'honeypot', title: trPhrase('Honeypot'), meta: 'Off' }]),
            ...(applications
              ? [
                  {
                    key: 'applications',
                    state: applications.pending > 0 ? 'warn' : 'good',
                    title: trPhrase('Staff applications waiting'),
                    sub: `${applications.decided30d} decided in 30 days`,
                    meta: formatCount(applications.pending, locale),
                  },
                ]
              : []),
          ]}
        />
      </Panel>
    </div>
  );
}

/** Administrator view of the bot's numbers: the Discord community at a glance. */
export function AdminDiscord({ feed, now, locale = 'en' }: { feed: BotFeed | null; now: number; locale?: Locale }) {
  const trPhrase = (text: string) => translatePhrase(locale, text);
  if (!feed) return <Missing title={trPhrase('Discord community')} />;
  const { members, tickets, suggestions, giveaways, reminders, levels, messages, voiceRooms } = feed.stats;
  const rows = [
    members && {
      key: 'members',
      state: 'good',
      title: trPhrase('Discord members'),
      sub: members.online === null ? undefined : `${formatCount(members.online, locale)} online`,
      meta: formatCount(members.total, locale),
    },
    tickets && {
      key: 'tickets',
      state: tickets.unclaimed > 0 ? 'warn' : 'good',
      title: trPhrase('Open tickets'),
      sub: `${tickets.opened7d} opened · ${tickets.closed7d} closed in 7 days`,
      meta: formatCount(tickets.open, locale),
    },
    suggestions && {
      key: 'suggestions',
      title: trPhrase('Suggestions'),
      sub: `${suggestions.new7d} new this week · ${suggestions.inProgress} in progress · ${suggestions.implemented} added`,
      meta: formatCount(suggestions.posts, locale),
    },
    giveaways && {
      key: 'giveaways',
      title: trPhrase('Running giveaways'),
      sub: `${giveaways.activeEntries} entries · ${giveaways.ended30d} ended in 30 days`,
      meta: formatCount(giveaways.active, locale),
    },
    levels && {
      key: 'levels',
      title: trPhrase('Members with levels'),
      sub: `${formatCount(levels.active7d, locale)} active in 7 days`,
      meta: formatCount(levels.members, locale),
    },
    reminders && {
      key: 'reminders',
      title: trPhrase('Pending reminders'),
      meta: formatCount(reminders.pending, locale),
    },
    voiceRooms && {
      key: 'voice',
      title: trPhrase('Private voice rooms'),
      meta: formatCount(voiceRooms.active, locale),
    },
  ].filter((row) => row !== null);
  return (
    <div className={layout.wide}>
      <Panel title={trPhrase('Discord messages')} sub={sub(feed, now)}>
        {messages ? (
          <AreaChart
            label={trPhrase('Discord messages archived per day')}
            series={series(messages.perDay, feed.dayLabels)}
            legend={[
              `${formatCount(messages.archived24h, locale)} today · ${formatCount(messages.deleted24h, locale)} deleted`,
            ]}
          />
        ) : (
          <Empty>The message archive is off on the bot.</Empty>
        )}
      </Panel>
      <Panel title={trPhrase('Discord community')}>
        <RowList label={trPhrase('Discord community')} empty="No bot features are on." rows={rows} />
      </Panel>
    </div>
  );
}
