import type { InventoryRow } from './transfers/service';
import type { Augment, BankItem, Durability } from './transfers/types';

/**
 * Strict parsing of the Console's `GET /api/players/{id}/inventory` rows for the bank. A row that does not parse is
 * left out rather than guessed at, because what is parsed here is what the bank later gives back.
 *
 * Field names follow the Console's database columns (`id`, `template_id`, `stack_size`, `quality_level`,
 * `inventory_type`, `current_durability`, `max_durability`); the older aliases other dashboard readers accept are
 * accepted too. Postgres returns bigint columns as strings, so whole numbers are read either way.
 */

const ID = /^[A-Za-z0-9_-]{1,64}$/;
const TEMPLATE = /^[A-Za-z0-9_.:/&-]{1,200}$/;
const AUGMENT_FIELDS = ['augments', 'applied_augments', 'appliedAugments'] as const;
const MAX_AUGMENTS = 20;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function whole(value: unknown): number | null {
  const n = typeof value === 'string' && /^(0|[1-9][0-9]{0,15})$/.test(value) ? Number(value) : value;
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 ? n : null;
}

function first(row: Record<string, unknown>, keys: string[]) {
  for (const key of keys) if (row[key] !== undefined && row[key] !== null) return row[key];
  return undefined;
}

function grade(value: unknown): number | null {
  const n = whole(value);
  return n !== null && n <= 5 ? n : null;
}

function durability(row: Record<string, unknown>): Durability | null | 'invalid' {
  const rawCurrent = first(row, ['current_durability', 'currentDurability']);
  const rawMax = first(row, ['max_durability', 'maxDurability']);
  if (rawCurrent === undefined && rawMax === undefined) return null;
  const current = typeof rawCurrent === 'number' ? rawCurrent : Number(rawCurrent);
  const max = typeof rawMax === 'number' ? rawMax : Number(rawMax);
  if (!Number.isFinite(current) || !Number.isFinite(max) || current < 0 || max < 0 || current > max) return 'invalid';
  // Items without wear report 0/0; only a positive maximum means the item wears.
  return max > 0 ? { current, max } : null;
}

/** Augments as `[{ id, quality }]`, `null` when the row does not report them, `'invalid'` when it does but oddly. */
function augments(row: Record<string, unknown>): Augment[] | null | 'invalid' {
  const field = AUGMENT_FIELDS.find((key) => row[key] !== undefined && row[key] !== null);
  if (!field) return null;
  const list = row[field];
  if (!Array.isArray(list) || list.length > MAX_AUGMENTS) return 'invalid';
  const out: Augment[] = [];
  for (const raw of list) {
    const entry = record(raw);
    const id = first(entry, ['template_id', 'templateId', 'augment_id', 'augmentId', 'id']);
    const quality = grade(first(entry, ['quality_level', 'quality', 'grade']));
    if (typeof id !== 'string' || !TEMPLATE.test(id) || quality === null || quality < 1) return 'invalid';
    out.push({ id, quality });
  }
  return out;
}

/** One inventory row for the bank, or null when it cannot be read exactly. */
export function parseInventoryRow(value: unknown): InventoryRow | null {
  const row = record(value);
  const id = first(row, ['id', 'item_id']);
  const templateId = row.template_id;
  const stack = whole(first(row, ['stack_size', 'quantity']));
  const quality = grade(first(row, ['quality_level', 'quality']));
  const inventoryType = whole(row.inventory_type);
  const wear = durability(row);
  const applied = augments(row);
  const rowId = typeof id === 'number' ? String(id) : id;
  if (typeof rowId !== 'string' || !ID.test(rowId)) return null;
  if (typeof templateId !== 'string' || !TEMPLATE.test(templateId)) return null;
  if (stack === null || stack < 1 || quality === null || inventoryType === null) return null;
  if (wear === 'invalid' || applied === 'invalid') return null;
  const rawName = first(row, ['display_name', 'item_name', 'name']);
  const name = typeof rawName === 'string' && rawName.trim() ? rawName.trim().slice(0, 120) : templateId;
  const item: BankItem = { templateId, name, quality, durability: wear, augments: applied ?? [] };
  // A stackable item (no wear) carries no augments. Gear must say which augments it has, all of one grade, because the
  // Console's grant applies one grade to every augment it adds.
  const grades = new Set((applied ?? []).map((augment) => augment.quality));
  const restorable = wear === null ? (applied ?? []).length === 0 : applied !== null && grades.size <= 1;
  return { id: rowId, inventoryType, stack, item, restorable };
}

/** Every bank-readable row of an inventory reply. Throws when the reply itself is not an inventory. */
export function parseInventory(payload: unknown): InventoryRow[] {
  const rows = record(payload).rows;
  if (!Array.isArray(rows)) throw new Error('Invalid inventory response.');
  return rows.flatMap((raw) => {
    const row = parseInventoryRow(raw);
    return row ? [row] : [];
  });
}

/** Units of one template and grade, used to double-check a grant whose receipt did not prove it. */
export function countOf(rows: InventoryRow[], templateId: string, quality: number) {
  return rows
    .filter((row) => row.item.templateId === templateId && row.item.quality === quality)
    .reduce((sum, row) => sum + row.stack, 0);
}
