import { z } from 'zod';
import { portalWidgetIds, type PortalLayout } from './widgets';
export {
  portalWidgetIds,
  portalWidgetCatalog,
  recommendedPortalLayout,
  personalPortalLayout,
  type PortalWidgetId,
  type PortalLayout,
} from './widgets';

export const portalLayoutSchema = z
  .object({
    schemaVersion: z.literal(1),
    density: z.enum(['comfortable', 'compact']),
    widgets: z
      .array(z.enum(portalWidgetIds))
      .max(portalWidgetIds.length)
      .refine((ids) => new Set(ids).size === ids.length, 'Widgets must be unique.'),
  })
  .strict();
// Compile-time guard: the hand-written client type in widgets.ts must stay identical to the schema.
type SchemaLayout = z.infer<typeof portalLayoutSchema>;
const layoutTypesMatch: [SchemaLayout, PortalLayout] extends [PortalLayout, SchemaLayout] ? true : never = true;
void layoutTypesMatch;
export const portalLayoutRecordSchema = z
  .object({ revision: z.string().uuid().nullable(), layout: portalLayoutSchema })
  .strict();
export type PortalLayoutRecord = z.infer<typeof portalLayoutRecordSchema>;
