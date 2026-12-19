import type { StoredAuditEvent } from '../../../lib/security/audit';
import type { ModerationCase } from '../../moderation/model';

/**
 * Weekly moderation summary for administrators (#107): for each of the last four weeks, how many cases were opened
 * and closed, how many reports staff answered and how fast, and how many cases were still waiting at the end of the
 * week.
 *
 * Sources, chosen so the numbers match what moderators see elsewhere:
 * - The moderator case store (`readModerationCases`): opened (each case and each report merged into one, #106, by its
 *   own report time), closed (`closedAt`, the same field as the moderator dashboard's "resolved in 7 days"), dashboard
 *   answers (the case's first `decide` history entry) and the backlog.
 * - The audit log: player reports staff answered in Discord (`moderation.player_report`, sent by the bot with the
 *   ticket's `openedAt` and `resolvedAt`), which never become dashboard cases.
 *
 * Weeks are rolling seven-day windows ending at `now`, newest first, like the other staff dashboard charts.
 */

const DAY = 24 * 60 * 60_000;
const WEEK = 7 * DAY;
export const STAFF_ACTIVITY_WEEKS = 4;

export type StaffActivityWeek = {
  /** Window start (inclusive) and end (exclusive), epoch milliseconds. */
  start: number;
  end: number;
  opened: number;
  closed: number;
  /** Reports given a decision: dashboard cases decided plus player reports answered in Discord. */
  answered: number;
  answeredInDiscord: number;
  /** Mean time from report to decision for the reports answered this week; null when none were. */
  averageAnswerMinutes: number | null;
  /** Cases reported before the week ended that had no decision and were not closed by then. */
  backlog: number;
  /**
   * True when the audit log read did not reach back to this week's start (it is capped at its newest events), so
   * Discord answers may be missing from this week.
   */
  partial: boolean;
};

export type StaffActivity = {
  weeks: StaffActivityWeek[];
  /** False when the audit log could not be read: Discord answers are then left out of every week. */
  auditAvailable: boolean;
};

const time = (value: string | null | undefined): number | null => {
  if (!value) return null;
  const at = Date.parse(value);
  return Number.isFinite(at) ? at : null;
};

/** When the case got its first decision, from its history; null while it has none. */
function decidedAt(record: ModerationCase): number | null {
  for (const entry of record.history) if (entry.action === 'decide') return time(entry.at);
  return null;
}

type Answer = { at: number; minutes: number; discord: boolean };

/** Every answer the sources show: decided dashboard cases and Discord player report verdicts. */
function answers(cases: readonly ModerationCase[], audit: readonly StoredAuditEvent[] | null): Answer[] {
  const list: Answer[] = [];
  for (const record of cases) {
    const at = decidedAt(record);
    const created = time(record.createdAt);
    if (at !== null && created !== null)
      list.push({ at, minutes: Math.max(0, (at - created) / 60_000), discord: false });
  }
  for (const event of audit ?? []) {
    if (event.event !== 'moderation.player_report' || event.outcome !== 'success') continue;
    const resolved = time(typeof event.data?.resolvedAt === 'string' ? event.data.resolvedAt : null) ?? time(event.at);
    const opened = time(typeof event.data?.openedAt === 'string' ? event.data.openedAt : null);
    if (resolved === null) continue;
    list.push({
      at: resolved,
      minutes: opened === null ? NaN : Math.max(0, (resolved - opened) / 60_000),
      discord: true,
    });
  }
  return list;
}

/**
 * Builds the four weeks from the case store and the audit log read since four weeks ago. `auditLimitHit` says the
 * audit read returned as many events as it may, so weeks older than its oldest event are marked partial.
 */
export function staffActivitySummary(
  cases: readonly ModerationCase[],
  audit: readonly StoredAuditEvent[] | null,
  now: number,
  auditLimitHit = false,
): StaffActivity {
  const reported = cases.flatMap((record) => [
    record.createdAt,
    ...(record.mergedReports ?? []).map((report) => report.createdAt),
  ]);
  const reportTimes = reported.map(time).filter((at): at is number => at !== null);
  const all = answers(cases, audit);
  let oldestAudit: number | null = null;
  if (audit && auditLimitHit)
    for (const event of audit) {
      const at = time(event.at);
      if (at !== null && (oldestAudit === null || at < oldestAudit)) oldestAudit = at;
    }

  const weeks: StaffActivityWeek[] = [];
  for (let index = 0; index < STAFF_ACTIVITY_WEEKS; index++) {
    const end = now - index * WEEK;
    const start = end - WEEK;
    const within = (at: number | null) => at !== null && at >= start && at < end;
    const answered = all.filter((answer) => within(answer.at));
    const timed = answered.filter((answer) => Number.isFinite(answer.minutes));
    weeks.push({
      start,
      end,
      opened: reportTimes.filter(within).length,
      closed: cases.filter((record) => within(time(record.closedAt))).length,
      answered: answered.length,
      answeredInDiscord: answered.filter((answer) => answer.discord).length,
      averageAnswerMinutes: timed.length
        ? Math.round(timed.reduce((sum, answer) => sum + answer.minutes, 0) / timed.length)
        : null,
      backlog: cases.filter((record) => {
        const created = time(record.createdAt);
        if (created === null || created >= end) return false;
        const decided = decidedAt(record);
        const closed = time(record.closedAt);
        return (decided === null || decided >= end) && (closed === null || closed >= end);
      }).length,
      partial: oldestAudit !== null && oldestAudit > start,
    });
  }
  return { weeks, auditAvailable: audit !== null };
}
