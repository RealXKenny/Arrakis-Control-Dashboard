import { z } from 'zod';
import { LIVE_MAP_NAMES } from './maps';

/**
 * Saved live map layer sets (#144, March 2027 roadmap). A set is a named snapshot of which layer switches are off
 * on one live map (for example "spice, worms and guild bases"); applying it sets those switches in one click.
 *
 * Browser-safe: shapes and limits shared by the page and the API. Sets hold layer keys only (marker types, subtypes
 * and overlay names that the page already uses for its local legend settings), never positions or other game data,
 * and they are stored per account on the server so they follow the member to every device.
 */

export const LAYER_SET_LIMITS = {
  /** Sets per member across all live maps (the roadmap's "up to five"). */
  sets: 5,
  name: 40,
  /** Layer switches recorded per set. The busiest map lists well under 200 keys. */
  keys: 300,
  keyLength: 80,
} as const;

/** Unused sets are dropped after this many days without being read or saved. */
export const LAYER_SET_RETENTION_DAYS = 90;

const layerKey = z
  .string()
  .min(1)
  .max(LAYER_SET_LIMITS.keyLength)
  .regex(/^[A-Za-z0-9_:.\- ]+$/);
const disabled = z
  .record(layerKey, z.boolean())
  .refine((value) => Object.keys(value).length <= LAYER_SET_LIMITS.keys, 'Too many layers');
const name = z
  .string()
  .transform((value) => value.replace(/[\u0000-\u001f\u007f]/g, '').trim())
  .pipe(z.string().min(1).max(LAYER_SET_LIMITS.name));

export const layerSetSchema = z
  .object({
    id: z.string().uuid(),
    name,
    map: z.enum(LIVE_MAP_NAMES),
    disabled,
    savedAt: z.string().max(40),
  })
  .strict();
export type LayerSet = z.infer<typeof layerSetSchema>;

export const layerSetActionSchema = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('save'),
      revision: z.string().uuid().nullable(),
      /** Overwrite this set; omit to add a new one. */
      id: z.string().uuid().optional(),
      name,
      map: z.enum(LIVE_MAP_NAMES),
      disabled,
    })
    .strict(),
  z.object({ action: z.literal('delete'), revision: z.string().uuid().nullable(), id: z.string().uuid() }).strict(),
]);
export type LayerSetAction = z.infer<typeof layerSetActionSchema>;

export class LayerSetRuleError extends Error {
  constructor(
    readonly code: 'LAYER_SET_LIMIT' | 'LAYER_SET_NOT_FOUND',
    message: string,
  ) {
    super(message);
  }
}

/** Apply a save or delete to the member's sets. Pure; ids and time come from the caller. */
export function applyLayerSetAction(
  sets: LayerSet[],
  action: LayerSetAction,
  context: { now: number; newId: () => string },
): LayerSet[] {
  if (action.action === 'delete') {
    if (!sets.some((set) => set.id === action.id))
      throw new LayerSetRuleError('LAYER_SET_NOT_FOUND', 'This layer set no longer exists.');
    return sets.filter((set) => set.id !== action.id);
  }
  const savedAt = new Date(context.now).toISOString();
  // Only switched-off layers are kept: "on" is the default, so the set stays small.
  const off = Object.fromEntries(Object.entries(action.disabled).filter(([, value]) => value));
  if (action.id) {
    const index = sets.findIndex((set) => set.id === action.id);
    if (index < 0) throw new LayerSetRuleError('LAYER_SET_NOT_FOUND', 'This layer set no longer exists.');
    return sets.map((set, position) =>
      position === index ? { ...set, name: action.name, map: action.map, disabled: off, savedAt } : set,
    );
  }
  if (sets.length >= LAYER_SET_LIMITS.sets)
    throw new LayerSetRuleError(
      'LAYER_SET_LIMIT',
      `You can save up to ${LAYER_SET_LIMITS.sets} layer sets. Delete or overwrite one first.`,
    );
  return [...sets, { id: context.newId(), name: action.name, map: action.map, disabled: off, savedAt }];
}

/**
 * The legend switches after applying a set: every layer the page knows (`known`) is switched on unless the set
 * switched it off. Layers the set names that this map no longer has are ignored, so an old set can never hide
 * something it did not know about.
 */
export function legendFromSet(set: Pick<LayerSet, 'disabled'>, known: Iterable<string>): Record<string, boolean> {
  const next: Record<string, boolean> = {};
  for (const key of known) next[key] = set.disabled[key] === true;
  return next;
}
