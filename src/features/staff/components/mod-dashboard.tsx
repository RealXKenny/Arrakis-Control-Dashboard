import { easternStamp } from '../../../lib/time/eastern';
import type { ModDashboard } from '../server/dashboard';
import { STAFF_LABELS, type StaffLevel } from '../model';
import {
  ago,
  AreaChart,
  Bars,
  Columns,
  Empty,
  formatCount,
  Hero,
  layout,
  Panel,
  Pill,
  RowList,
  Stats,
  ToolGrid,
  type Tool,
} from './staff-dashboard';
import { eventLabel, outcomeState } from './staff-format';
import { ModDiscord } from './discord-feed';
import type { Locale } from '../../../lib/i18n/locales';
import { translatePhrase } from '../../../lib/i18n/phrases';

const CASE_STATUS: Record<string, string> = { open: 'Unassigned', assigned: 'Assigned' };

/** The moderator dashboard: case queue, restricted members, marketplace state and staff activity. */
/** `locale` is the reader's dashboard language, for number formats (#178). */
export function ModDashboardView({
  data,
  level,
  admin,
  locale = 'en',
}: {
  data: ModDashboard;
  level: StaffLevel;
  admin: boolean;
  locale?: Locale;
}) {
  const trPhrase = (text: string) => translatePhrase(locale, text);
  const { cases, restrictions, marketplace, activity, discord } = data;
  const tickets = discord?.stats.tickets ?? null;
  const honeypot = discord?.stats.honeypot ?? null;
  const now = data.generatedAt;
  const tools: Tool[] = [
    {
      href: '/moderation',
      title: trPhrase('Moderator cases'),
      text: 'Player reports: review evidence, assign, decide and close.',
      icon: 'cases',
      badge: cases?.unassigned,
    },
    {
      href: '/moderation/marketplace',
      title: trPhrase('Marketplace moderation'),
      text: 'Hide, remove or restore base listings that break the rules.',
      icon: 'shop',
    },
    {
      href: '/mod/members',
      title: trPhrase('Members'),
      text: 'Look up a member, keep notes, time them out or sign them out.',
      icon: 'members',
    },
  ];
  if (admin)
    tools.push({
      href: '/admin',
      title: trPhrase('Admin dashboard'),
      text: 'Players, service status, health and economy.',
      icon: 'health',
    });
  if (level === 'owner')
    tools.push({
      href: '/owner',
      title: trPhrase('Owner dashboard'),
      text: 'Staff roster, security score and lockdown.',
      icon: 'shield',
    });

  const openText =
    cases === null
      ? 'Moderator cases could not be read just now.'
      : cases.open === 0
        ? 'The case queue is clear.'
        : `${cases.open} open ${cases.open === 1 ? 'case' : 'cases'}, ${cases.unassigned} waiting for a moderator.`;
  const restrictedCount = restrictions.timeouts + restrictions.bans;

  return (
    <div className={layout.grid}>
      <Hero
        locale={locale}
        tier={`Signed in as ${STAFF_LABELS[level]}`}
        title={trPhrase('Moderator dashboard')}
        text={`${openText} ${restrictedCount === 0 ? 'Nobody is restricted.' : `${restrictedCount} restricted ${restrictedCount === 1 ? 'member' : 'members'}.`}`}
        chips={[
          {
            label: data.settings.maintenance ? trPhrase('Maintenance mode on') : trPhrase('Member pages open'),
            tone: data.settings.maintenance ? 'warn' : 'good',
          },
          ...(data.settings.lockdown ? [{ label: trPhrase('Staff lockdown on'), tone: 'bad' as const }] : []),
          ...(data.settings.announcement ? [{ label: trPhrase('Site banner showing'), tone: 'warn' as const }] : []),
          {
            label: activity ? trPhrase('Audit log stored') : trPhrase('Audit log not stored'),
            tone: activity ? 'good' : 'warn',
          },
        ]}
      />

      <Stats
        label={trPhrase('Moderation at a glance')}
        items={[
          {
            label: trPhrase('Open cases'),
            value: formatCount(cases?.open, locale),
            hint: cases ? `${cases.assigned} assigned` : 'Unavailable',
            tone: cases && cases.unassigned > 0 ? 'warn' : 'good',
            href: '/moderation',
          },
          {
            label: trPhrase('Oldest open case'),
            value:
              cases?.oldestOpenHours === null || !cases
                ? '—'
                : cases.oldestOpenHours < 48
                  ? `${cases.oldestOpenHours} h`
                  : `${Math.round(cases.oldestOpenHours / 24)} d`,
            hint: 'Waiting time',
            tone: cases && (cases.oldestOpenHours ?? 0) > 48 ? 'bad' : undefined,
          },
          {
            label: trPhrase('New this week'),
            value: formatCount(cases?.new7d, locale),
            hint: `${formatCount(cases?.resolved7d, locale)} closed`,
            tone: 'accent',
          },
          {
            label: trPhrase('Restricted members'),
            value: formatCount(restrictedCount, locale),
            hint: `${restrictions.timeouts} timed out · ${restrictions.bans} banned`,
            tone: restrictions.bans > 0 ? 'bad' : restrictedCount > 0 ? 'warn' : 'good',
            href: '/mod/members',
          },
          {
            label: trPhrase('Hidden listings'),
            value: marketplace ? formatCount(marketplace.hidden + marketplace.removed, locale) : '—',
            hint: marketplace ? `${marketplace.hidden} hidden · ${marketplace.removed} removed` : 'Unavailable',
            href: '/moderation/marketplace',
          },
          {
            label: trPhrase('Open Discord tickets'),
            value: formatCount(tickets?.open, locale),
            hint: tickets ? `${tickets.unclaimed} unclaimed · ${tickets.opened24h} new today` : 'From the bot',
            tone: tickets && tickets.unclaimed > 0 ? 'warn' : undefined,
          },
          {
            label: trPhrase('Honeypot catches, 7 days'),
            value: formatCount(honeypot?.caught7d, locale),
            hint: honeypot ? `${honeypot.caught24h} today` : 'From the bot',
          },
          {
            label: trPhrase('Staff actions, 7 days'),
            value: formatCount(activity?.actions7d, locale),
            hint: activity ? 'From the audit log' : 'Needs AUDIT_LOG_REDIS',
          },
        ]}
      />

      <div className={layout.wide}>
        <Panel
          title={trPhrase('Case queue')}
          sub="Oldest first"
          link={{ href: '/moderation', label: trPhrase('Open cases') }}
        >
          {cases === null ? (
            <Empty>Moderator cases could not be read just now.</Empty>
          ) : (
            <RowList
              label={trPhrase('Open cases')}
              empty="No open cases. Nice work."
              rows={cases.queue.map((row) => ({
                key: row.id,
                state: row.status === 'open' ? 'warn' : 'good',
                title: row.subject,
                sub: `${row.type} · ${row.assignee ? `with ${row.assignee}` : 'nobody assigned'}`,
                meta: (
                  <>
                    <Pill>{CASE_STATUS[row.status] ?? row.status}</Pill> {ago(row.createdAt, now)}
                  </>
                ),
                href: '/moderation',
              }))}
            />
          )}
        </Panel>
        <Panel title={trPhrase('Open cases by type')}>
          {cases ? <Bars label={trPhrase('Open cases by type')} series={cases.byType} /> : <Empty>Unavailable.</Empty>}
        </Panel>
      </div>

      <ModDiscord feed={discord} now={now} locale={locale} />

      <div className={layout.cols2}>
        <Panel title={trPhrase('New cases')} sub="Last 14 days">
          {cases ? (
            <Columns label={trPhrase('New cases per day')} series={cases.perDay} />
          ) : (
            <Empty>Unavailable.</Empty>
          )}
        </Panel>
        <Panel
          title={trPhrase('Staff activity')}
          sub="Moderation and member actions, last 14 days"
          link={{ href: admin ? '/admin/audit' : '/mod', label: admin ? trPhrase('Audit log') : trPhrase('Refresh') }}
        >
          {activity ? (
            <AreaChart
              label={trPhrase('Staff actions per day')}
              series={activity.perDay}
              legend={[trPhrase('Actions per day')]}
            />
          ) : (
            <Empty>The audit log is not kept in Redis. Set AUDIT_LOG_REDIS=true to see staff activity here.</Empty>
          )}
        </Panel>
      </div>

      <div className={layout.cols2}>
        <Panel
          title={trPhrase('Restricted members')}
          sub="Newest first"
          link={{ href: '/mod/members', label: trPhrase('Members') }}
        >
          <RowList
            label={trPhrase('Restricted members')}
            empty="Nobody is timed out or banned."
            rows={restrictions.list.map((row) => ({
              key: row.id,
              state: row.kind === 'ban' ? 'bad' : 'warn',
              title: <span className="font-mono">{row.id}</span>,
              sub: row.reason,
              meta:
                row.kind === 'ban'
                  ? 'Banned'
                  : row.until
                    ? `until ${easternStamp(new Date(row.until).getTime())}`
                    : 'Timed out',
              href: `/mod/members?id=${row.id}`,
            }))}
          />
        </Panel>
        <Panel title={trPhrase('Recent staff actions')}>
          {activity ? (
            <RowList
              label={trPhrase('Recent staff actions')}
              empty="No staff actions in the last 14 days."
              rows={activity.recent.map((row) => ({
                key: row.id,
                state: outcomeState(row.outcome),
                title: eventLabel(row.event),
                sub: row.actor ? `by ${row.actor}` : undefined,
                meta: ago(row.at, now),
              }))}
            />
          ) : (
            <Empty>Unavailable without the stored audit log.</Empty>
          )}
        </Panel>
      </div>

      <Panel title={trPhrase('Tools')}>
        <ToolGrid label={trPhrase('Moderator tools')} tools={tools} />
      </Panel>
    </div>
  );
}
