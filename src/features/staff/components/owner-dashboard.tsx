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

const TOOLS: Tool[] = [
  {
    href: '/owner/staff',
    title: 'Staff',
    text: 'Give or take away dashboard moderator and administrator access.',
    icon: 'staff',
  },
  {
    href: '/owner/security',
    title: 'Security',
    text: 'Require an authenticator, emergency lockdown, audit export.',
    icon: 'lock',
  },
  { href: '/admin', title: 'Admin dashboard', text: 'Players, service status, health and economy.', icon: 'health' },
  { href: '/admin/site', title: 'Site controls', text: 'Banner on every page and maintenance mode.', icon: 'site' },
  { href: '/admin/audit', title: 'Audit log', text: 'Search sign-ins, refusals and staff actions.', icon: 'audit' },
  {
    href: '/mod',
    title: 'Moderator dashboard',
    text: 'Case queue, restricted members and staff activity.',
    icon: 'cases',
  },
];

/** The owner dashboard: staff roster, security score, staff activity and configuration. */
/** `locale` is the reader's dashboard language, for number formats (#178). */
export function OwnerDashboardView({ data, locale = 'en' }: { data: OwnerDashboard; locale?: Locale }) {
  const { roster, tierRoles, score, staffActions, integrations, settings } = data;
  const granted = roster.filter((member) => member.source === 'grant');
  const missing = roster.filter((member) => !member.inServer).length;
  const open = score.checks.filter((check) => !check.ok);
  const onCount = integrations.filter((row) => row.on).length;

  return (
    <div className={layout.grid}>
      <Hero
        tier="Signed in as Owner"
        title="Owner dashboard"
        text={
          open.length === 0
            ? 'Every security check passes. Staff access, sign-in and the audit log are set up the safe way.'
            : `Security score ${score.value} of 100. ${open.length} ${open.length === 1 ? 'check needs' : 'checks need'} attention below.`
        }
        chips={[
          settings.lockdown
            ? { label: 'Emergency lockdown on', tone: 'bad' }
            : { label: 'Staff tools unlocked', tone: 'good' },
          {
            label: settings.requireTwoStep ? 'Staff need an authenticator' : 'Authenticator optional for staff',
            tone: settings.requireTwoStep ? 'good' : 'warn',
          },
          {
            label: settings.maintenance ? 'Maintenance mode on' : 'Member pages open',
            tone: settings.maintenance ? 'warn' : 'good',
          },
          ...(settings.announcement ? [{ label: 'Site banner showing', tone: 'warn' as const }] : []),
        ]}
      />

      <Stats
        label="Staff at a glance"
        items={[
          {
            label: 'Security score',
            value: `${score.value}`,
            hint: 'Out of 100',
            tone: score.value >= 80 ? 'good' : score.value < 50 ? 'bad' : 'warn',
            href: '/owner/security',
          },
          {
            label: 'Staff listed',
            value: formatCount(roster.length, locale),
            hint: `${granted.length} given here`,
            tone: 'accent',
            href: '/owner/staff',
          },
          {
            label: 'Not in the server',
            value: formatCount(missing, locale),
            hint: 'Their access does not count',
            tone: missing > 0 ? 'warn' : 'good',
          },
          {
            label: 'Staff actions, 14 days',
            value: formatCount(staffActions?.total14d, locale),
            hint: staffActions ? 'From the audit log' : 'Needs AUDIT_LOG_REDIS',
          },
          {
            label: 'Refused staff actions',
            value: formatCount(staffActions?.denied7d, locale),
            hint: 'Last 7 days',
            tone: staffActions && staffActions.denied7d > 0 ? 'warn' : 'good',
          },
          { label: 'Integrations on', value: `${onCount}/${integrations.length}` },
        ]}
      />

      <div className={layout.wide}>
        <Panel
          title="Security checklist"
          sub="Weighted score of the settings that protect staff access"
          link={{ href: '/owner/security', label: 'Security' }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
            <ScoreRing value={score.value} caption="score" />
            <div style={{ flex: '1 1 260px', minWidth: 0 }}>
              <RowList
                label="Security checks"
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
        <Panel title="Staff roles in Discord" sub="Role IDs set in the environment">
          <Bars
            label="Discord roles per tier"
            series={tierRoles.map((row) => ({ label: row.tier, value: row.roles }))}
          />
        </Panel>
      </div>

      <div className={layout.cols2}>
        <Panel
          title="Staff roster"
          sub="Owners by user ID and access given here. Discord role holders are not listed."
          link={{ href: '/owner/staff', label: 'Manage staff' }}
        >
          <RowList
            label="Staff roster"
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
          title="Staff activity"
          sub="Staff and case actions per day, last 14 days"
          link={{ href: '/admin/audit', label: 'Audit log' }}
        >
          {staffActions ? (
            <>
              <Columns label="Staff actions per day" series={staffActions.perDay} />
              <Bars label="Most active staff" series={staffActions.byActor} />
            </>
          ) : (
            <Empty>The audit log is not kept in Redis. Set AUDIT_LOG_REDIS=true to see staff activity here.</Empty>
          )}
        </Panel>
      </div>

      <Panel title="Integrations" sub="Which optional features are configured. Values are never shown.">
        <ul className={styles.chips} aria-label="Integrations">
          {integrations.map((row) => (
            <li key={row.label} className={styles.chip} data-tone={row.on ? 'good' : undefined}>
              <span className={styles.dot} aria-hidden />
              {row.label}
              <span className="sr-only">{row.on ? ' (on)' : ' (off)'}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Tools">
        <ToolGrid label="Owner tools" tools={TOOLS} />
      </Panel>
    </div>
  );
}
