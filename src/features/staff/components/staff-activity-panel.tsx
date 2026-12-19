import type { StaffActivity, StaffActivityWeek } from '../server/staff-activity';
import { formatters } from '../../../lib/i18n/formatters';
import type { Locale } from '../../../lib/i18n/locales';
import { Empty, Panel } from './staff-dashboard';
import { translatePhrase } from '../../../lib/i18n/phrases';

/** "45 min", "3 h 20 min", "2 d 4 h"; a dash when no report was answered that week. */
export function answerTime(minutes: number | null): string {
  if (minutes === null) return '—';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} h ${minutes % 60} min`;
  return `${Math.floor(hours / 24)} d ${hours % 24} h`;
}

function weekLabel(week: StaffActivityWeek, index: number, date: (value: number) => string): string {
  // Windows are half-open, so the last moment inside one is `end - 1`.
  const range = `${date(week.start)} – ${date(week.end - 1)}`;
  return index === 0 ? `This week (${range})` : range;
}

/**
 * Weekly moderation summary on the Admin page (#107): cases opened and closed, reports answered (on the dashboard and
 * in Discord), the average time to answer and the backlog at the end of each of the last four weeks.
 */
export function StaffActivityPanel({ activity, locale = 'en' }: { activity: StaffActivity | null; locale?: Locale }) {
  const trPhrase = (text: string) => translatePhrase(locale, text);
  const fmt = formatters(locale);
  return (
    <Panel
      title={trPhrase('Staff activity')}
      sub="Moderation per week, last 4 weeks"
      link={{ href: '/mod', label: trPhrase('Moderator dashboard') }}
    >
      {activity ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{trPhrase('Moderation per week, last 4 weeks')}</caption>
            <thead>
              <tr>
                <th scope="col" className="py-2 pr-3">
                  {trPhrase('Week')}
                </th>
                <th scope="col" className="py-2 pr-3 text-right">
                  {trPhrase('Cases opened')}
                </th>
                <th scope="col" className="py-2 pr-3 text-right">
                  {trPhrase('Cases closed')}
                </th>
                <th scope="col" className="py-2 pr-3 text-right">
                  {trPhrase('Reports answered')}
                </th>
                <th scope="col" className="py-2 pr-3 text-right">
                  {trPhrase('Average answer time')}
                </th>
                <th scope="col" className="py-2 text-right">
                  {trPhrase('Open backlog')}
                </th>
              </tr>
            </thead>
            <tbody>
              {activity.weeks.map((week, index) => (
                <tr key={week.start} className="border-t border-sand-200/10 align-top">
                  <th scope="row" className="py-2 pr-3 font-normal whitespace-nowrap">
                    {weekLabel(week, index, fmt.date)}
                    {week.partial ? (
                      <span className="block text-xs text-status-warn">Discord answers incomplete</span>
                    ) : null}
                  </th>
                  <td className="py-2 pr-3 text-right tabular-nums">{fmt.integer(week.opened)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{fmt.integer(week.closed)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {fmt.integer(week.answered)}
                    {week.answeredInDiscord ? (
                      <span className="block text-xs text-sand-300">
                        {fmt.integer(week.answeredInDiscord)} in Discord
                      </span>
                    ) : null}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">{answerTime(week.averageAnswerMinutes)}</td>
                  <td className="py-2 text-right tabular-nums">{fmt.integer(week.backlog)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-sand-300">
            From the moderator cases and the audit log. Answered means a decision on a dashboard case or a player report
            reviewed in Discord; the answer time runs from the report to that decision. The backlog counts cases still
            waiting for a decision at the end of the week.
            {activity.auditAvailable ? '' : ' The audit log could not be read, so Discord answers are left out.'}
          </p>
        </div>
      ) : (
        <Empty>The moderator cases could not be read.</Empty>
      )}
    </Panel>
  );
}
