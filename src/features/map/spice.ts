/**
 * Active Deep Desert spice fields, shared by the live map's "Spice by sector" panel, the portal world reading and the
 * bot's rich-field pings (`GET /api/v1/bot/spice`). Browser-safe and pure.
 *
 * The Console reports each blooming field as a `spice_active` row with its `field_id` as `id`, the game's size tier
 * ("Small", "Medium" or "Large") as `subtype`, and its Deep Desert `sector` ("A1" to "I9"). Positions come from
 * decoding the field id and are not always exact, so the sector is the unit people act on.
 */
export type SpiceSize = 'small' | 'medium' | 'large';

export type SpiceField = {
  /** The game's field id, stable while the field is up; new ids mean new fields. */
  id: string;
  sector: string | null;
  size: SpiceSize | null;
};

export type SpiceSector = { sector: string; large: number; medium: number; small: number; total: number };

/** At most this many fields are listed; a Deep Desert layout has far fewer blooming at once. */
export const MAX_SPICE_FIELDS = 300;

const SIZES = new Set<SpiceSize>(['small', 'medium', 'large']);
const SECTOR = /^[A-I][1-9]$/;
const FIELD_ID = /^[A-Za-z0-9_.:-]{1,80}$/;

export function spiceSize(value: unknown): SpiceSize | null {
  const size = String(value ?? '')
    .trim()
    .toLowerCase();
  return SIZES.has(size as SpiceSize) ? (size as SpiceSize) : null;
}

export function spiceSector(value: unknown): string | null {
  return typeof value === 'string' && SECTOR.test(value) ? value : null;
}

/** The active fields among Console rows or map markers, bounded and with only the public fields kept. */
export function activeSpiceFields(entries: readonly unknown[]): SpiceField[] {
  const fields: SpiceField[] = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') continue;
    const row = entry as Record<string, unknown>;
    if (row.type !== 'spice_active') continue;
    const id = typeof row.id === 'string' || typeof row.id === 'number' ? String(row.id) : '';
    if (!FIELD_ID.test(id) || seen.has(id)) continue;
    seen.add(id);
    fields.push({ id, sector: spiceSector(row.sector), size: spiceSize(row.subtype) });
    if (fields.length >= MAX_SPICE_FIELDS) break;
  }
  return fields;
}

/**
 * Fields grouped by sector, richest first: most Large fields, then most fields in all, then grid order. Fields
 * without a sector are left out.
 */
export function spiceBySector(fields: readonly SpiceField[]): SpiceSector[] {
  const sectors = new Map<string, SpiceSector>();
  for (const field of fields) {
    if (!field.sector) continue;
    const entry = sectors.get(field.sector) ?? { sector: field.sector, large: 0, medium: 0, small: 0, total: 0 };
    if (field.size) entry[field.size] += 1;
    entry.total += 1;
    sectors.set(field.sector, entry);
  }
  return [...sectors.values()].sort(
    (a, b) => b.large - a.large || b.total - a.total || a.sector.localeCompare(b.sector),
  );
}
