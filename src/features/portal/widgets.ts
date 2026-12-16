/**
 * The Portal widget catalog and preset layouts, kept free of zod.
 *
 * The Portal's client components import these on first load. The strict zod schemas for saved
 * layouts live in `layout.ts` and are loaded on demand (save/reload) or on the server, so the
 * Portal's first-load JavaScript does not carry zod (#137). `layout.ts` re-exports everything
 * here and checks at compile time that `PortalLayout` matches its schema.
 */
export const portalWidgetIds = [
  'conditions',
  'character',
  'solaris',
  'exchange',
  'holdings',
  'fleet',
  'population',
  'landsraad',
] as const;
export type PortalWidgetId = (typeof portalWidgetIds)[number];
export const portalWidgetCatalog: Record<PortalWidgetId, { name: string; description: string }> = {
  conditions: { name: 'Field conditions', description: 'Spice reports and the Coriolis cycle for your briefing map.' },
  character: { name: 'Your character', description: 'Your character, level and current status.' },
  solaris: { name: 'Solari credit', description: 'Your personal reserves.' },
  exchange: { name: 'Exchange', description: 'Market listing and item counts.' },
  holdings: { name: 'Holdings', description: 'Your owned and shared bases.' },
  fleet: { name: 'Fleet', description: 'Your owned and shared vehicles.' },
  population: { name: 'Server rhythm', description: 'Population over the last 24 hours.' },
  landsraad: { name: 'Landsraad', description: 'The current council term, house scores and player allegiance.' },
};
/** One saved Portal arrangement; `layout.ts`'s `portalLayoutSchema` is the authority. */
export type PortalLayout = {
  schemaVersion: 1;
  density: 'comfortable' | 'compact';
  widgets: PortalWidgetId[];
};
export function recommendedPortalLayout(hasGuild: boolean): PortalLayout {
  return hasGuild
    ? { schemaVersion: 1, density: 'comfortable', widgets: [...portalWidgetIds] }
    : personalPortalLayout();
}
export function personalPortalLayout(): PortalLayout {
  return { schemaVersion: 1, density: 'compact', widgets: ['conditions', 'character', 'solaris', 'holdings', 'fleet'] };
}
