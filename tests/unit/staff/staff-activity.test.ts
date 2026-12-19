import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { StoredAuditEvent } from '../../../src/lib/security/audit';
import type { ModerationCase } from '../../../src/features/moderation/model';
import { staffActivitySummary } from '../../../src/features/staff/server/staff-activity';
import { StaffActivityPanel, answerTime } from '../../../src/features/staff/components/staff-activity-panel';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const NOW = Date.parse('2027-01-29T12:00:00.000Z');
const iso = (at: number) => new Date(at).toISOString();
let counter = 0;
const uuid = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`;

function moderationCase(
  createdAt: number,
  options: { decidedAt?: number; closedAt?: number; merged?: number[] } = {},
): ModerationCase {
  const history: ModerationCase['history'] = [
    { action: 'assign', actorName: 'Mod', at: iso(createdAt + HOUR), note: null },
  ];
  if (options.decidedAt !== undefined)
    history.push({ action: 'decide', actorName: 'Mod', at: iso(options.decidedAt), note: 'Checked the logs.' });
  if (options.closedAt !== undefined)
    history.push({ action: 'close', actorName: 'Mod', at: iso(options.closedAt), note: null });
  return {
    id: uuid(),
    type: 'player-report',
    reporterOwner: 'member-1',
    reporterName: 'Member',
    subjectName: 'Someone',
    summary: 'Something happened here.',
    evidence: 'A screenshot and a time.',
    sourceId: null,
    status: options.closedAt !== undefined ? 'closed' : options.decidedAt !== undefined ? 'resolved' : 'open',
    assigneeOwner: null,
    assigneeName: null,
    decision: options.decidedAt !== undefined ? 'confirmed' : null,
    decisionReason: options.decidedAt !== undefined ? 'Checked the logs.' : null,
    createdAt: iso(createdAt),
    updatedAt: iso(createdAt),
    closedAt: options.closedAt !== undefined ? iso(options.closedAt) : null,
    revision: uuid(),
    history,
    ...(options.merged
      ? {
          mergedReports: options.merged.map((at) => ({
            id: uuid(),
            reporterOwner: 'member-2',
            reporterName: 'Other',
            summary: 'Same thing happened.',
            evidence: 'Another screenshot.',
            createdAt: iso(at),
          })),
        }
      : {}),
  };
}

function discordAnswer(openedAt: number, resolvedAt: number): StoredAuditEvent {
  return {
    id: uuid(),
    at: iso(resolvedAt + 1000),
    event: 'moderation.player_report',
    outcome: 'success',
    data: { openedAt: iso(openedAt), resolvedAt: iso(resolvedAt), verdict: 'actioned' },
  };
}

describe('weekly staff activity summary (#107)', () => {
  const cases = [
    // This week: opened, answered after 2 hours, closed.
    moderationCase(NOW - 2 * DAY, { decidedAt: NOW - 2 * DAY + 2 * HOUR, closedAt: NOW - DAY }),
    // This week: opened with one merged report, still waiting.
    moderationCase(NOW - 3 * DAY, { merged: [NOW - 3 * DAY + HOUR] }),
    // Last week: opened, answered this week after 6 days.
    moderationCase(NOW - 8 * DAY, { decidedAt: NOW - 2 * DAY }),
    // Two weeks back (days 14 to 21): opened and answered after 30 minutes.
    moderationCase(NOW - 20 * DAY, { decidedAt: NOW - 20 * DAY + 30 * 60_000 }),
  ];
  const audit = [
    discordAnswer(NOW - 4 * DAY, NOW - 4 * DAY + 4 * HOUR),
    { ...discordAnswer(0, NOW - DAY), outcome: 'failure' as const },
  ];
  const summary = staffActivitySummary(cases, audit, NOW);
  const [thisWeek, lastWeek, twoAgo, threeAgo] = summary.weeks;

  it('covers four rolling weeks, newest first', () => {
    expect(summary.weeks).toHaveLength(4);
    expect(thisWeek!.end).toBe(NOW);
    expect(thisWeek!.start).toBe(NOW - 7 * DAY);
    expect(threeAgo!.start).toBe(NOW - 28 * DAY);
    expect(summary.auditAvailable).toBe(true);
  });

  it('counts reports opened, merged reports included, and cases closed', () => {
    expect(thisWeek!.opened).toBe(3);
    expect(lastWeek!.opened).toBe(1);
    expect(twoAgo!.opened).toBe(1);
    expect(threeAgo!.opened).toBe(0);
    expect(thisWeek!.closed).toBe(1);
    expect(lastWeek!.closed).toBe(0);
  });

  it('counts dashboard decisions and Discord answers, with the average answer time', () => {
    // 2 h, 6 days and 4 h (Discord); the failed audit event does not count.
    expect(thisWeek!.answered).toBe(3);
    expect(thisWeek!.answeredInDiscord).toBe(1);
    expect(thisWeek!.averageAnswerMinutes).toBe(Math.round((120 + 6 * 24 * 60 + 240) / 3));
    expect(twoAgo!.answered).toBe(1);
    expect(twoAgo!.averageAnswerMinutes).toBe(30);
    expect(threeAgo!.averageAnswerMinutes).toBeNull();
  });

  it('counts the backlog at the end of each week', () => {
    // Now: only the merged case is waiting.
    expect(thisWeek!.backlog).toBe(1);
    // A week ago: the case reported 8 days ago was not answered yet.
    expect(lastWeek!.backlog).toBe(1);
    // Two weeks back: the 20-day-old case was answered within its week.
    expect(twoAgo!.backlog).toBe(0);
    expect(threeAgo!.backlog).toBe(0);
  });

  it('marks weeks the capped audit read did not reach, and works without the audit log', () => {
    const capped = staffActivitySummary(cases, [discordAnswer(NOW - 9 * DAY, NOW - 9 * DAY)], NOW, true);
    expect(capped.weeks.map((week) => week.partial)).toEqual([false, true, true, true]);
    const noAudit = staffActivitySummary(cases, null, NOW);
    expect(noAudit.auditAvailable).toBe(false);
    expect(noAudit.weeks[0]!.answered).toBe(2);
  });
});

describe('staff activity panel (#107)', () => {
  it('formats answer times', () => {
    expect(answerTime(null)).toBe('—');
    expect(answerTime(45)).toBe('45 min');
    expect(answerTime(200)).toBe('3 h 20 min');
    expect(answerTime(52 * 60)).toBe('2 d 4 h');
  });

  it('renders one row per week with the numbers, and a notice when the cases cannot be read', () => {
    const activity = staffActivitySummary([moderationCase(NOW - DAY, { decidedAt: NOW - DAY + HOUR })], [], NOW);
    const html = renderToStaticMarkup(createElement(StaffActivityPanel, { activity }));
    expect(html).toContain('Staff activity');
    expect(html.match(/<tr/g)).toHaveLength(5);
    expect(html).toContain('This week');
    expect(html).toContain('1 h 0 min');
    expect(renderToStaticMarkup(createElement(StaffActivityPanel, { activity: null }))).toContain(
      'The moderator cases could not be read.',
    );
  });
});
