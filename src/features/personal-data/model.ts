import { z } from 'zod';
import { taskRecordSchema } from '../tasks/model';
import { privacyRecordSchema } from '../privacy/model';
import { activityRecordSchema } from '../activity-views/model';
import { plannerRecordSchema } from '../progression/model';
import { journalRecordSchema } from '../progression/journal';
export const dataScopes = ['tasks', 'sharing', 'views', 'planner', 'journal'] as const;
/** Scopes stored per account and linked character; they need a confirmed linked character to read or erase. */
export const characterScopes: readonly DataScope[] = ['planner', 'journal'];
export type DataScope = (typeof dataScopes)[number];
export const dataScopeLabels: Record<DataScope, string> = {
  tasks: 'Notes and plans',
  sharing: 'Sharing drafts and snapshots',
  views: 'Saved activity views',
  planner: 'Progression planner',
  journal: 'Observation journal',
};
export const scopeSummarySchema = z
  .object({
    scope: z.enum(dataScopes),
    revision: z.uuid().nullable(),
    entries: z.number().int().min(0).max(1000),
    snapshots: z.number().int().min(0).max(4),
    /** Set on character scopes when no linked character could be confirmed; nothing was read. */
    unavailable: z.literal(true).optional(),
  })
  .strict();
export type ScopeSummary = z.infer<typeof scopeSummarySchema>;
export const dataSummarySchema = z
  .object({
    checkedAt: z.iso.datetime(),
    scopes: z
      .array(scopeSummarySchema)
      .length(dataScopes.length)
      .refine((values) => new Set(values.map((v) => v.scope)).size === dataScopes.length),
  })
  .strict();
export type DataSummary = z.infer<typeof dataSummarySchema>;
const selection = z.object({ scope: z.enum(dataScopes), revision: z.uuid().nullable() }).strict();
export const exportInputSchema = z
  .object({
    selection: z
      .array(selection)
      .min(1)
      .max(dataScopes.length)
      .refine((values) => new Set(values.map((v) => v.scope)).size === values.length),
  })
  .strict();
export const eraseInputSchema = selection.extend({ confirmation: z.literal('DELETE MY DATA') }).strict();
export const dataExportSchema = z
  .object({
    format: z.literal('arrakis-personal-data'),
    schemaVersion: z.literal(1),
    exportedAt: z.iso.datetime(),
    records: z
      .array(
        z.discriminatedUnion('scope', [
          z.object({ scope: z.literal('views'), data: activityRecordSchema }).strict(),
          z
            .object({
              scope: z.literal('tasks'),
              data: taskRecordSchema,
            })
            .strict(),
          z
            .object({
              scope: z.literal('sharing'),
              data: privacyRecordSchema.omit({ shareId: true }),
            })
            .strict(),
          z.object({ scope: z.literal('planner'), data: plannerRecordSchema }).strict(),
          z.object({ scope: z.literal('journal'), data: journalRecordSchema }).strict(),
        ]),
      )
      .min(1)
      .max(dataScopes.length),
  })
  .strict();
export const erasureResultSchema = z.object({ checkedAt: z.iso.datetime(), erased: scopeSummarySchema }).strict();
