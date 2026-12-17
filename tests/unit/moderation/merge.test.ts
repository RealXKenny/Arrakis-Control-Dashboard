import { randomUUID } from 'node:crypto';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ModerationCases } from '../../../src/features/moderation/components/moderation-cases';
import { ReportIntake } from '../../../src/features/moderation/components/report-intake';
import {
  MODERATION_MERGE_BATCH,
  isMergeableCase,
  moderationActionSchema,
  moderationCaseSchema,
  moderationCaseView,
  moderationCaseViewSchema,
  reporterCaseView,
  reporterCaseViewSchema,
  type ModerationCase,
} from '../../../src/features/moderation/model';

const at = '2027-01-10T12:00:00.000Z';
const base = (patch: Partial<ModerationCase> = {}): ModerationCase => ({
  id: randomUUID(),
  type: 'player-report',
  reporterOwner: 'owner-a',
  reporterName: 'Reporter A',
  subjectName: 'Griefer',
  summary: 'Destroyed my base wall twice',
  evidence: 'Screenshots of the wall at 20:01 and 20:05',
  sourceId: null,
  status: 'open',
  assigneeOwner: null,
  assigneeName: null,
  decision: null,
  decisionReason: null,
  createdAt: at,
  updatedAt: at,
  closedAt: null,
  revision: randomUUID(),
  history: [{ action: 'reported', actorName: 'Reporter A', at, note: null }],
  ...patch,
});
const mergedFromB = {
  id: randomUUID(),
  reporterOwner: 'owner-b',
  reporterName: 'Reporter B',
  summary: 'Same griefer hit my base too',
  evidence: 'Video of the attack at 20:03',
  createdAt: at,
};

describe('merging duplicate reports (#106)', () => {
  it('accepts a merge of 1 to 10 reports and nothing more', () => {
    const source = { id: randomUUID(), revision: randomUUID() };
    expect(
      moderationActionSchema.safeParse({ action: 'merge', revision: randomUUID(), sources: [source] }).success,
    ).toBe(true);
    expect(moderationActionSchema.safeParse({ action: 'merge', revision: randomUUID(), sources: [] }).success).toBe(
      false,
    );
    const many = Array.from({ length: MODERATION_MERGE_BATCH + 1 }, () => source);
    expect(moderationActionSchema.safeParse({ action: 'merge', revision: randomUUID(), sources: many }).success).toBe(
      false,
    );
  });

  it('only merges open or assigned member reports', () => {
    expect(isMergeableCase(base())).toBe(true);
    expect(isMergeableCase(base({ status: 'assigned' }))).toBe(true);
    expect(isMergeableCase(base({ type: 'listing-report' }))).toBe(true);
    expect(isMergeableCase(base({ status: 'resolved' }))).toBe(false);
    expect(isMergeableCase(base({ type: 'assistance-abuse' }))).toBe(false);
  });

  it('keeps older cases without merged reports valid and hides reporter accounts from every view', () => {
    expect(moderationCaseSchema.safeParse(base()).success).toBe(true);
    const record = moderationCaseSchema.parse(base({ mergedReports: [mergedFromB] }));
    const view = moderationCaseViewSchema.parse(moderationCaseView(record));
    expect(view.mergedReports).toEqual(
      [{ ...mergedFromB, reporterOwner: undefined }].map(({ reporterOwner: _, ...rest }) => rest),
    );
    expect(JSON.stringify(view)).not.toMatch(/owner-a|owner-b/);
    expect(moderationCaseView(base())).not.toHaveProperty('mergedReports');
  });

  it('marks the case as merged only for reporters whose report was merged into it', () => {
    const record = base({ status: 'closed', decision: 'confirmed', mergedReports: [mergedFromB] });
    expect(reporterCaseViewSchema.parse(reporterCaseView(record, 'owner-b'))).toMatchObject({
      merged: true,
      decision: 'confirmed',
    });
    expect(reporterCaseView(record, 'owner-a')).not.toHaveProperty('merged');
    expect(reporterCaseView(record)).not.toHaveProperty('merged');
  });

  it('shows merged reports to moderators and the merge note to reporters', () => {
    const record = moderationCaseViewSchema.parse(moderationCaseView(base({ mergedReports: [mergedFromB] })));
    const other = moderationCaseViewSchema.parse(moderationCaseView(base({ subjectName: 'Second report' })));
    const html = renderToStaticMarkup(createElement(ModerationCases, { initial: [record, other], templates: [] }));
    expect(html).toContain('more reports merged into this case from');
    expect(html).toContain('Reporter B');
    expect(html).toContain('Video of the attack at 20:03');
    expect(html.match(/Pick to merge/g)).toHaveLength(2);
    const mine = reporterCaseViewSchema.parse(reporterCaseView(base({ mergedReports: [mergedFromB] }), 'owner-b'));
    const reports = renderToStaticMarkup(createElement(ReportIntake, { initial: [mine], canModerate: false }));
    expect(reports).toContain('Moderators merged your report with other reports of the same incident.');
  });
});
