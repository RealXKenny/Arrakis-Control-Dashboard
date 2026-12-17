import type { OwnerDashboard } from '../server/dashboard';
import {
  Bars,
  Columns,
  Empty,
  formatCount,
  Hero,
  layout,
  Panel,
  Pill,
  RowList,
  ScoreRing,
  Stats,
  ToolGrid,
  type Tool,
} from './staff-dashboard';
import styles from './staff-dashboard.module.css';
import type { Locale } from '../../../lib/i18n/locales';
import { translatePhrase } from '../../../lib/i18n/phrases';

/** The owner's tool cards; titles in the reader's language (#140). */
function ownerTools(trPhrase: (text: string) => string): Tool[] {
  return [
    {
      href: '/owner/staff',
      title: trPhrase('Staff'),
      text: 'Give or take away dashboard moderator and administrator access.',
      icon: 'staff',
    },
    {
      href: '/owner/security',
      title: trPhrase('Security'),
      text: 'Require an authenticator, emergency lockdown, audit export.',
      icon: 'lock',
    },
    {
      href: '/admin',
      title: trPhrase('Admin dashboard'),
      text: 'Players, service status, health and economy.',
      icon: 'health',
    },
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
      href: '/mod',
      title: trPhrase('Moderator dashboard'),
      text: 'Case queue, restricted members and staff activity.',
      icon: 'cases',
    },
  ];
}

/** The owner dashboard: staff roster, security score, staff activity and configuration. */
/** `locale` is the reader's dashboard language, for number formats (#178). */
export function OwnerDashboardView({ data, locale = 'en' }: { data: OwnerDashboard; locale?: Locale }) {
  const trPhrase = (text: string) => translatePhrase(locale, text);
  const { roster, tierRoles, score, staffActions, integrations, settings } = data;
  const granted = roster.filter((member) => member.source === 'grant');
  const missing = roster.filter((member) => !member.inServer).length;
  const open = score.checks.filter((check) => !check.ok);
  const onCount = integrations.filter((row) => row.on).length;

  return (
    <div className={layout.grid}>
      <Hero
        locale={locale}
        tier={trPhrase('Signed in as Owner')}
        title={trPhrase('Owner dashboard')}
        text={
          open.length === 0
            ? 'Every security check passes. Staff access, sign-in and the audit log are set up the safe way.'
            : `Security score ${score.value} of 100. ${open.length} ${open.length === 1 ? 'check needs' : 'checks need'} attention below.`
        }
        chips={[
          settings.lockdown
            ? { label: trPhrase('Emergency lockdown on'), tone: 'bad' }
            : { label: trPhrase('Staff tools unlocked'), tone: 'good' },
          {
            label: settings.requireTwoStep
              ? trPhrase('Staff need an authenticator')
              : trPhrase('Authenticator optional for staff'),
            tone: settings.requireTwoStep ? 'good' : 'warn',
          },
          {
            label: settings.maintenance ? trPhrase('Maintenance mode on') : trPhrase('Member pages open'),
            tone: settings.maintenance ? 'warn' : 'good',
          },
          ...(settings.announcement ? [{ label: trPhrase('Site banner showing'), tone: 'warn' as const }] : []),
        ]}
      />

      <Stats
        label={trPhrase('Staff at a glance')}
        items={[
          {
            label: trPhrase('Security score'),
            value: `${score.value}`,
            hint: 'Out of 100',
            tone: score.value >= 80 ? 'good' : score.value < 50 ? 'bad' : 'warn',
            href: '/owner/security',
          },
          {
            label: trPhrase('Staff listed'),
            value: formatCount(roster.length, locale),
            hint: `${granted.length} given here`,
            tone: 'accent',
            href: '/owner/staff',
          },
          {
            label: trPhrase('Not in the server'),
            value: formatCount(missing, locale),
            hint: 'Their access does not count',
            tone: missing > 0 ? 'warn' : 'good',
          },
          {
            label: trPhrase('Staff actions, 14 days'),
            value: formatCount(staffActions?.total14d, locale),
            hint: staffActions ? 'From the audit log' : 'Needs AUDIT_LOG_REDIS',
          },
          {
            label: trPhrase('Refused staff actions'),
            value: formatCount(staffActions?.denied7d, locale),
            hint: 'Last 7 days',
            tone: staffActions && staffActions.denied7d > 0 ? 'warn' : 'good',
          },
          { label: trPhrase('Integrations on'), value: `${onCount}/${integrations.length}` },
        ]}
      />

      <div className={layout.wide}>
        <Panel
          title={trPhrase('Security checklist')}
          sub="Weighted score of the settings that protect staff access"
          link={{ href: '/owner/security', label: trPhrase('Security') }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
            <ScoreRing value={score.value} caption={trPhrase('score')} />
            <div style={{ flex: '1 1 260px', minWidth: 0 }}>
              <RowList
                label={trPhrase('Security checks')}
                empty=""
                rows={score.checks.map((check) => ({
                  key: check.label,
                  state: check.ok ? 'good' : 'warn',
                  title: (
                    <>
                      {check.label}
                      <span className="sr-only">{check.ok ? ' (ok)' : ' (needs attention)'}</span>
                    </>
                  ),
                  sub: check.ok ? undefined : check.hint,
                  meta: `${check.weight} pts`,
                }))}
              />
            </div>
          </div>
        </Panel>
        <Panel title={trPhrase('Staff roles in Discord')} sub="Role IDs set in the environment">
          <Bars
            label={trPhrase('Discord roles per tier')}
            series={tierRoles.map((row) => ({ label: row.tier, value: row.roles }))}
          />
        </Panel>
      </div>

      <div className={layout.cols2}>
        <Panel
          title={trPhrase('Staff roster')}
          sub="Owners by user ID and access given here. Discord role holders are not listed."
          link={{ href: '/owner/staff', label: trPhrase('Manage staff') }}
        >
          <RowList
            label={trPhrase('Staff roster')}
            empty="Nobody is listed yet."
            rows={roster.map((member) => ({
              key: `${member.source}-${member.id}`,
              state: member.inServer ? 'good' : 'bad',
              title: member.name ?? <span className="font-mono">{member.id}</span>,
              sub: `${member.source === 'grant' ? 'Given here' : 'OWNER_DISCORD_USER_IDS'}${member.inServer ? '' : ' · not in the server'}${member.note ? ` · ${member.note}` : ''}`,
              meta: <Pill>{member.tier}</Pill>,
              href: member.source === 'grant' ? `/mod/members?id=${member.id}` : undefined,
            }))}
          />
        </Panel>
        <Panel
          title={trPhrase('Staff activity')}
          sub="Staff and case actions per day, last 14 days"
          link={{ href: '/admin/audit', label: trPhrase('Audit log') }}
        >
          {staffActions ? (
            <>
              <Columns label={trPhrase('Staff actions per day')} series={staffActions.perDay} />
              <Bars label={trPhrase('Most active staff')} series={staffActions.byActor} />
            </>
          ) : (
            <Empty>The audit log is not kept in Redis. Set AUDIT_LOG_REDIS=true to see staff activity here.</Empty>
          )}
        </Panel>
      </div>

      <Panel title={trPhrase('Integrations')} sub="Which optional features are configured. Values are never shown.">
        <ul className={styles.chips} aria-label={trPhrase('Integrations')}>
          {integrations.map((row) => (
            <li key={row.label} className={styles.chip} data-tone={row.on ? 'good' : undefined}>
              <span className={styles.dot} aria-hidden />
              {row.label}
              <span className="sr-only">{row.on ? ' (on)' : ' (off)'}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title={trPhrase('Tools')}>
        <ToolGrid label={trPhrase('Owner tools')} tools={ownerTools(trPhrase)} />
      </Panel>
    </div>
  );
}
