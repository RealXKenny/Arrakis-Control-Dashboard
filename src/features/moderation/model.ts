import { z } from 'zod';
import type { HelpRequest } from '../assistance/model';

export const MODERATION_CASE_LIMIT = 200;
export const MODERATION_HISTORY_LIMIT = 30;
/** Reports merged into one case (#106), counting reports merged earlier into the reports being merged. */
export const MODERATION_MERGE_LIMIT = 20;
/** Reports picked in one merge action. */
export const MODERATION_MERGE_BATCH = 10;
const moderationCaseTypeSchema = z.enum(['player-report', 'assistance-abuse', 'listing-report']);
const moderationStatusSchema = z.enum(['open', 'assigned', 'resolved', 'closed']);
const moderationDecisionSchema = z.enum(['confirmed', 'dismissed']);
const moderationHistorySchema = z
  .object({
    action: z.string().min(1).max(40),
    actorName: z.string().min(1).max(100),
    at: z.iso.datetime(),
    note: z.string().max(2000).nullable(),
  })
  .strict();
const ownerSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/);
/**
 * A report merged into another case (#106): the original report's own words and reporter, kept so moderators still
 * see every account of the incident and so its reporter sees the outcome of the case it was merged into.
 */
export const mergedReportSchema = z
  .object({
    id: z.uuid(),
    reporterOwner: ownerSchema,
    reporterName: z.string().trim().min(1).max(100),
    summary: z.string().trim().min(10).max(1000),
    evidence: z.string().trim().min(10).max(4000),
    createdAt: z.iso.datetime(),
  })
  .strict();
export type MergedReport = z.infer<typeof mergedReportSchema>;
const mergedReportViewSchema = mergedReportSchema.omit({ reporterOwner: true }).strict();

export const moderationCaseSchema = z
  .object({
    id: z.uuid(),
    type: moderationCaseTypeSchema,
    reporterOwner: z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/),
    reporterName: z.string().trim().min(1).max(100),
    subjectName: z.string().trim().min(1).max(120),
    summary: z.string().trim().min(10).max(1000),
    evidence: z.string().trim().min(10).max(4000),
    sourceId: z.uuid().nullable(),
    status: moderationStatusSchema,
    assigneeOwner: z
      .string()
      .regex(/^[a-zA-Z0-9_-]{1,128}$/)
      .nullable(),
    assigneeName: z.string().trim().min(1).max(100).nullable(),
    decision: moderationDecisionSchema.nullable(),
    decisionReason: z.string().trim().min(10).max(2000).nullable(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    closedAt: z.iso.datetime().nullable(),
    revision: z.uuid(),
    history: z.array(moderationHistorySchema).max(MODERATION_HISTORY_LIMIT),
    /** Reports merged into this case (#106). Absent on cases that never had one, so older records stay valid. */
    mergedReports: z.array(mergedReportSchema).max(MODERATION_MERGE_LIMIT).optional(),
  })
  .strict();
export type ModerationCase = z.infer<typeof moderationCaseSchema>;
export const reportInputSchema = z
  .object({
    subjectName: z.string().trim().min(1).max(120),
    summary: z.string().trim().min(10).max(1000),
    evidence: z.string().trim().min(10).max(4000),
  })
  .strict();
export const moderationActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.enum(['assign', 'unassign', 'close']), revision: z.uuid() }).strict(),
  z.object({ action: z.literal('evidence'), revision: z.uuid(), text: z.string().trim().min(10).max(1000) }).strict(),
  z
    .object({
      action: z.literal('decide'),
      revision: z.uuid(),
      decision: moderationDecisionSchema,
      reason: z.string().trim().min(10).max(2000),
      /** The case template the reason started from (#172), for the audit trail only; the reason is what counts. */
      template: z
        .string()
        .regex(/^[a-z0-9][a-z0-9-]{0,39}$/)
        .optional(),
    })
    .strict(),
  z
    .object({
      action: z.literal('merge'),
      /** The revision of the case the reports are merged into (the case in the URL). */
      revision: z.uuid(),
      /** The reports to merge into it, each at the revision the moderator saw. */
      sources: z
        .array(z.object({ id: z.uuid(), revision: z.uuid() }).strict())
        .min(1)
        .max(MODERATION_MERGE_BATCH),
    })
    .strict(),
]);

/** Only member reports kept in the case store can be merged; assistance abuse cases come from help requests. */
export const isMergeableCase = (record: { type: string; status: string }) =>
  (record.type === 'player-report' || record.type === 'listing-report') &&
  (record.status === 'open' || record.status === 'assigned');

export function assistanceModerationCase(request: HelpRequest): ModerationCase | null {
  if (!request.abuse) return null;
  return {
    id: request.id,
    type: 'assistance-abuse',
    reporterOwner: request.abuse.reporter,
    reporterName: 'Member report',
    subjectName: request.title,
    summary: `Abuse reported for a ${request.category} assistance request.`,
    evidence: `Assistance request: ${request.details}\n\nAbuse report: ${request.abuse.reason}`,
    sourceId: request.id,
    status: 'open',
    assigneeOwner: null,
    assigneeName: null,
    decision: null,
    decisionReason: null,
    createdAt: request.abuse.at,
    updatedAt: request.abuse.at,
    closedAt: null,
    revision: request.revision,
    history: [{ action: 'reported', actorName: 'Member report', at: request.abuse.at, note: null }],
  };
}

export function moderationCaseView(record: ModerationCase) {
  return {
    id: record.id,
    type: record.type,
    reporterName: record.reporterName,
    subjectName: record.subjectName,
    summary: record.summary,
    evidence: record.evidence,
    sourceId: record.sourceId,
    status: record.status,
    assigneeName: record.assigneeName,
    decision: record.decision,
    decisionReason: record.decisionReason,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    closedAt: record.closedAt,
    revision: record.revision,
    history: record.history,
    ...(record.mergedReports?.length
      ? { mergedReports: record.mergedReports.map(({ reporterOwner: _owner, ...report }) => report) }
      : {}),
  };
}

/**
 * What a reporter sees of a case. A member whose report was merged into another case (#106) sees that case, its
 * status and its outcome, marked `merged`, so every reporter learns the decision once the case is closed.
 */
export function reporterCaseView(record: ModerationCase, owner?: string) {
  const merged = Boolean(
    owner && record.reporterOwner !== owner && record.mergedReports?.some((report) => report.reporterOwner === owner),
  );
  return {
    ...(merged ? { merged: true } : {}),
    id: record.id,
    type: record.type,
    subjectName: record.subjectName,
    summary: record.summary,
    status: record.status,
    decision: record.decision,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export const moderationCaseViewSchema = moderationCaseSchema
  .omit({ reporterOwner: true, assigneeOwner: true, mergedReports: true })
  .extend({ mergedReports: z.array(mergedReportViewSchema).max(MODERATION_MERGE_LIMIT).optional() })
  .strict();
export const reporterCaseViewSchema = moderationCaseSchema
  .pick({
    id: true,
    type: true,
    subjectName: true,
    summary: true,
    status: true,
    decision: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({ merged: z.literal(true).optional() })
  .strict();
