import type { AdminDashboard } from '../server/dashboard';
import { STAFF_LABELS, type StaffLevel } from '../model';
import {
  ago,
  AreaChart,
  Bars,
  compactSolaris,
  Empty,
  formatCount,
  Hero,
  layout,
  Panel,
  RowList,
  Stats,
  ToolGrid,
  type Tone,
  type Tool,
} from './staff-dashboard';
import { AdminDiscord } from './discord-feed';
import { StaffActivityPanel } from './staff-activity-panel';
import type { Locale } from '../../../lib/i18n/locales';
import { translatePhrase } from '../../../lib/i18n/phrases';

const OVERALL: Record<string, { text: string; tone: Tone }> = {
  operational: { text: 'All systems operational', tone: 'good' },
  degraded: { text: 'Some systems degraded', tone: 'warn' },
  down: { text: 'Outage in progress', tone: 'bad' },
};

function uptime(seconds: number) {
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3600);
  return days > 0 ? `${days} d ${hours} h` : `${hours} h ${Math.floor((seconds % 3600) / 60)} min`;
}

/** The administrator dashboard: players, service status, dashboard health, sign-ins, economy and work queues. */
/** `locale` is the reader's dashboard language, for number formats (#178). */
export function AdminDashboardView({
  data,
  level,
  locale = 'en',
}: {
  data: AdminDashboard;
  level: StaffLevel;
  locale?: Locale;
}) {
  const trPhrase = (text: string) => translatePhrase(locale, text);
  const { players, status, bot, health, economy, queues, signIns, eventMix, discord } = data;
  const members = discord?.stats.members ?? null;
  const now = data.generatedAt;
  const overall = status ? (OVERALL[status.overall] ?? { text: 'Status unknown', tone: undefined }) : null;
  const botFresh = bot ? now - bot.receivedAt < 3 * 60_000 : false;
  const tools: Tool[] = [
    {
      href: '/admin/site',
      title: trPhrase('Site controls'),
      text: 'Banner on every page and maintenance mode.',
      icon: 'site',
    },
    {
      href: '/admin/audit',
      title: trPhrase('Audit log'),
      text: 'Search sign-ins, refusals and staff actions.',
      icon: 'audit',
    },
    {
      href: '/mod/members',
      title: trPhrase('Members and bans'),
      text: 'Time out, ban or sign out a member.',
      icon: 'members',
    },
    {
      href: '/admin/health',
      title: trPhrase('Health overview'),
      text: 'Requests, errors, latency, caches and jobs.',
      icon: 'health',
    },
    {
      href: '/admin/bot',
      title: trPhrase('Discord bot'),
      text: 'Bot status and module switches.',
      icon: 'bot',
    },
    {
      href: '/admin/transfers',
      title: trPhrase('Solaris transfers'),
      text: 'Settle deposits and withdrawals with an unknown outcome.',
      icon: 'coins',
      badge: queues.transfers,
    },
    {
      href: '/admin/prizes',
      title: trPhrase('Weekly prize payments'),
      text: 'Settle prizes the game server did not confirm.',
      icon: 'prize',
      badge: queues.prizes,
    },
    {
      href: '/admin/economy',
      title: trPhrase('Economy overview'),
      text: 'Solari in circulation, sources and sinks.',
      icon: 'coins',
    },
    {
      href: '/moderation/marketplace',
      title: trPhrase('Marketplace moderation'),
      text: 'Hide, remove or restore base listings.',
      icon: 'shop',
    },
    {
      href: '/admin/base-backups',
      title: trPhrase('Base backup converter'),
      text: 'New piece types and game version.',
      icon: 'base',
    },
    {
      href: '/admin/backups',
      title: trPhrase('Redis backups'),
      text: 'Backup runs, retention and restore steps.',
      icon: 'backup',
    },
    {
      href: '/mod',
      title: trPhrase('Moderator dashboard'),
      text: 'Case queue, restricted members and staff activity.',
      icon: 'cases',
    },
  ];
  if (level === 'owner')
    tools.push({
      href: '/owner',
      title: trPhrase('Owner dashboard'),
      text: 'Staff roster, security score and lockdown.',
      icon: 'shield',
    });

  const waiting = (queues.transfers ?? 0) + (queues.prizes ?? 0);

  return (
    <div className={layout.grid}>
      <Hero
        locale={locale}
        tier={`Signed in as ${STAFF_LABELS[level]}`}
        title={trPhrase('Admin dashboard')}
        text={`${players?.online === null || !players ? 'Player count unavailable.' : `${formatCount(players.online, locale)} ${players.online === 1 ? 'player' : 'players'} online right now.`} ${waiting > 0 ? `${waiting} payment ${waiting === 1 ? 'item needs' : 'items need'} an administrator.` : 'No payments waiting for an administrator.'}`}
        chips={[
          overall
            ? {
                label: status?.stale ? `${overall.text} (stale)` : overall.text,
                tone: status?.stale ? 'warn' : overall.tone,
              }
            : { label: trPhrase('Status board unavailable'), tone: 'warn' },
          {
            label: bot
              ? botFresh && bot.ready
                ? `Bot ${bot.version} online`
                : trPhrase('Bot not checking in')
              : trPhrase('Bot never checked in'),
            tone: bot && botFresh && bot.ready ? 'good' : 'bad',
          },
          health
            ? { label: `Dashboard ${health.version}, up ${uptime(health.uptimeSeconds)}`, tone: 'good' }
            : { label: trPhrase('Health unavailable'), tone: 'warn' },
          {
            label: data.settings.maintenance ? trPhrase('Maintenance mode on') : trPhrase('Member pages open'),
            tone: data.settings.maintenance ? 'warn' : 'good',
          },
          ...(data.settings.announcement ? [{ label: trPhrase('Site banner showing'), tone: 'warn' as const }] : []),
        ]}
      />

      <Stats
        label={trPhrase('Server at a glance')}
        items={[
          {
            label: trPhrase('Players online'),
            value: formatCount(players?.online, locale),
            hint: `Peak today ${formatCount(players?.peak24h, locale)}`,
            tone: 'accent',
          },
          {
            label: trPhrase('Peak this week'),
            value: formatCount(players?.peak7d, locale),
            hint: 'Highest sample in 7 days',
          },
          {
            label: trPhrase('Discord members'),
            value: formatCount(members?.total, locale),
            hint: members
              ? members.online === null
                ? 'From the bot'
                : `${formatCount(members.online, locale)} online`
              : 'From the bot',
          },
          {
            label: trPhrase('Sign-ins, 24 h'),
            value: formatCount(signIns?.ok24h, locale),
            hint: signIns
              ? `${signIns.uniqueMembers24h} members · ${signIns.failed24h + signIns.denied24h} refused`
              : 'Needs AUDIT_LOG_REDIS',
            tone: signIns && signIns.failed24h + signIns.denied24h > signIns.ok24h ? 'warn' : 'good',
          },
          {
            label: trPhrase('Server errors'),
            value: formatCount(health?.serverErrors, locale),
            hint: health ? `of ${formatCount(health.requests, locale)} requests` : 'Unavailable',
            tone: health && health.serverErrors > 0 ? 'warn' : 'good',
            href: '/admin/health',
          },
          {
            label: trPhrase('Waiting payments'),
            value: queues.transfers === null && queues.prizes === null ? '—' : formatCount(waiting, locale),
            hint: `${formatCount(queues.transfers, locale)} transfers · ${formatCount(queues.prizes, locale)} prizes`,
            tone: waiting > 0 ? 'bad' : 'good',
            href: '/admin/transfers',
          },
          {
            label: trPhrase('Solaris in circulation'),
            value: economy ? compactSolaris(economy.totalSolaris, locale) : '—',
            hint: economy ? `${formatCount(economy.characters, locale)} characters` : 'No board reading yet',
            href: '/solaris',
          },
        ]}
      />

      <div className={layout.wide}>
        <Panel title={trPhrase('Players online')} sub="Hourly average, last 24 hours">
          {players && players.hourly.length > 0 ? (
            <AreaChart
              label={trPhrase('Players online per hour')}
              series={players.hourly}
              legend={[trPhrase('Players online')]}
            />
          ) : (
            <Empty>No population samples yet.</Empty>
          )}
        </Panel>
        <Panel title={trPhrase('Activity mix')} sub="Audit events, last 24 hours">
          {eventMix ? (
            <Bars label={trPhrase('Audit events by category')} series={eventMix} />
          ) : (
            <Empty>Unavailable.</Empty>
          )}
        </Panel>
      </div>

      <div className={layout.wide}>
        <Panel
          title={trPhrase('Sign-ins')}
          sub="Per hour, last 24 hours"
          link={{ href: '/admin/audit', label: trPhrase('Audit log') }}
        >
          {signIns ? (
            <AreaChart
              label={trPhrase('Sign-ins per hour')}
              series={signIns.perHour}
              alt={signIns.failedPerHour}
              legend={[trPhrase('Signed in'), trPhrase('Refused or failed')]}
            />
          ) : (
            <Empty>The audit log is not kept in Redis. Set AUDIT_LOG_REDIS=true to see sign-ins here.</Empty>
          )}
        </Panel>
        <Panel title={trPhrase('Recent status changes')} link={{ href: '/status', label: trPhrase('History') }}>
          {status ? (
            <RowList
              label={trPhrase('Recent status changes')}
              empty="No changes recorded."
              rows={status.events.map((event, index) => ({
                key: `${event.at}-${index}`,
                state: event.to,
                title: event.name,
                sub: `${event.from} → ${event.to}`,
                meta: ago(event.at, now),
              }))}
            />
          ) : (
            <Empty>Unavailable.</Empty>
          )}
        </Panel>
      </div>

      <AdminDiscord feed={discord} now={now} locale={locale} />

      <StaffActivityPanel activity={data.staffActivity} locale={locale} />

      <Panel
        title={trPhrase('Service status')}
        sub={status ? `${status.components.length} checks, once a minute` : undefined}
        link={{ href: '/status', label: trPhrase('Status page') }}
      >
        {status ? (
          <RowList
            columns
            label={trPhrase('Service checks')}
            empty="No checks yet."
            rows={status.components.map((component) => ({
              key: component.id,
              state: component.state,
              title: component.name,
              sub: component.detail,
              meta: component.uptime30 === null ? undefined : `${(component.uptime30 * 100).toFixed(2)}%`,
            }))}
          />
        ) : (
          <Empty>The status board has no reading yet.</Empty>
        )}
      </Panel>

      <div className={layout.cols2}>
        <Panel title={trPhrase('Dashboard health')} link={{ href: '/admin/health', label: trPhrase('Details') }}>
          {health ? (
            <RowList
              label={trPhrase('Dashboard health')}
              empty=""
              rows={[
                {
                  key: 'memory',
                  state: health.memoryMb > 1500 ? 'warn' : 'good',
                  title: trPhrase('Memory'),
                  meta: `${formatCount(health.memoryMb, locale)} MB`,
                },
                {
                  key: 'loop',
                  state: health.eventLoopP99Ms > 200 ? 'warn' : 'good',
                  title: trPhrase('Event loop delay (p99)'),
                  meta: `${health.eventLoopP99Ms} ms`,
                },
                {
                  key: 'upstream',
                  state: health.upstreamErrors > 0 ? 'warn' : 'good',
                  title: trPhrase('Console and Discord errors'),
                  meta: formatCount(health.upstreamErrors, locale),
                },
                {
                  key: 'workers',
                  state: health.workersFailing > 0 ? 'bad' : 'good',
                  title: trPhrase('Background workers'),
                  meta: `${health.workers - health.workersFailing}/${health.workers} healthy`,
                },
              ]}
            />
          ) : (
            <Empty>Unavailable.</Empty>
          )}
        </Panel>
        <Panel
          title={trPhrase('Richest characters')}
          sub={economy ? `Solaris board, read ${ago(economy.fetchedAt, now)}` : undefined}
          link={{ href: '/solaris', label: trPhrase('Leaderboard') }}
        >
          {economy ? (
            <Bars
              label={trPhrase('Richest characters')}
              series={economy.top.map((row) => ({ label: row.name, value: Number(row.balance) }))}
              format={(value) => compactSolaris(String(Math.round(value)), locale)}
            />
          ) : (
            <Empty>No Solaris board reading yet. It fills after the first leaderboard crawl.</Empty>
          )}
        </Panel>
      </div>

      <Panel title={trPhrase('Tools')}>
        <ToolGrid label={trPhrase('Administrator tools')} tools={tools} />
      </Panel>
    </div>
  );
}
