import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import type { ConvertOptions, Reconstruction } from '../converter/types';

/** Well past the biggest bases on the server (some downloads are over 8 MiB); anything larger is not a real base. */
export const MAX_PIECES = 50_000;
export const MAX_PLACEABLES = 10_000;

const coordinate = z.number().finite().min(-10_000_000).max(10_000_000);
const angle = z.number().finite().min(-3600).max(3600);
const typeName = z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,127}$/);

const schema = z.object({
  base_id: z.union([z.string().max(64), z.number().int().nonnegative()]),
  name: z.string().max(200).optional().default(''),
  base_type: z.string().max(200).optional(),
  owner_name: z.string().max(200).optional(),
  map: z
    .string()
    .regex(/^[A-Za-z0-9_]{1,64}$/)
    .optional()
    .default('HaggaBasin'),
  x: coordinate,
  y: coordinate,
  z: coordinate,
  instances: z
    .array(
      z.object({
        instance_id: z.number().int().min(0).max(1_000_000),
        building_type: typeName,
        x: coordinate,
        y: coordinate,
        z: coordinate,
        rotation: angle,
      }),
    )
    .max(MAX_PIECES),
  placeables: z
    .array(
      z.object({
        placeable_id: z.union([z.string().max(64), z.number()]).optional(),
        building_type: typeName,
        x: coordinate,
        y: coordinate,
        z: coordinate,
        rx: angle.optional(),
        ry: angle.optional(),
        rz: angle.optional(),
      }),
    )
    .max(MAX_PLACEABLES),
});

/** Strict reading of an uploaded base download; only the fields the converter uses survive. */
export function parseReconstruction(value: unknown): Reconstruction {
  const parsed = schema.safeParse(value);
  if (!parsed.success)
    throw new AppError('This file is not a base download the converter can read.', 400, 'INVALID_RECONSTRUCTION', true);
  const recon = parsed.data;
  if (!recon.instances.length && !recon.placeables.length)
    throw new AppError('This base has no pieces to rebuild.', 400, 'EMPTY_BASE', true);
  const ids = new Set(recon.instances.map((i) => i.instance_id));
  if (ids.size !== recon.instances.length)
    throw new AppError('This file repeats a building piece.', 400, 'INVALID_RECONSTRUCTION', true);
  return {
    ...recon,
    base_id: recon.base_id ?? '',
    placeables: recon.placeables.map((p) => ({ ...p, placeable_id: String(p.placeable_id ?? '') })),
  } as Reconstruction;
}

const optionsSchema = z
  .object({
    totemYaw: z.number().finite().min(0).max(360).optional(),
    totemType: typeName.optional(),
    landclaim: z.object({ x: coordinate, y: coordinate, z: coordinate }).strict().optional(),
  })
  .strict();

/** What a real backup adds over a download (totem facing and type, land claim centre), checked like the layout. */
export function parseConvertOptions(value: unknown): ConvertOptions {
  const parsed = optionsSchema.safeParse(value);
  if (!parsed.success) throw new AppError('This base backup could not be read.', 400, 'INVALID_BACKUP', true);
  return parsed.data;
}
