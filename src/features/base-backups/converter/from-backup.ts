/**
 * Real base backup → base reconstruction. A member's own backup file can hold stored items, so it is never imported as
 * it is: only the piece and placeable types, their positions and rotations, the totem's facing and the land claim
 * centre are read from it, and the base is rebuilt from the learned templates like a base download. Storage boxes,
 * cisterns and every other placeable are placed again, empty.
 */
import type { ConvertOptions, Reconstruction } from './types';

type Row = Record<string, unknown>;
type Quat = { x: number; y: number; z: number; w: number };

const DEG = 180 / Math.PI;
/** Only these entry kinds are needed to rebuild a base; the browser drops everything else before uploading. */
export const BACKUP_LAYOUT_KINDS = ['act', 'Placeable', 'BuildingInstance', 'Totem', 'BaseBackup'] as const;

const object = (value: unknown): Row | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Row) : null;
const finite = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null);

function quat(value: unknown): Quat | null {
  const q = object(value);
  if (!q) return null;
  const [x, y, z, w] = [finite(q.x), finite(q.y), finite(q.z), finite(q.w)];
  return x === null || y === null || z === null || w === null ? null : { x, y, z, w };
}

const normalize = (deg: number) => {
  const d = ((deg % 360) + 360) % 360;
  return d > 180 ? d - 360 : d;
};
const tidy = (deg: number) => Math.round(deg * 1e6) / 1e6;

/** Unreal FQuat → FRotator (pitch, yaw, roll in degrees), the inverse of quatFromRotator. */
export function rotatorFromQuat({ x: X, y: Y, z: Z, w: W }: Quat): { pitch: number; yaw: number; roll: number } {
  const singularity = Z * X - W * Y;
  const yaw = Math.atan2(2 * (W * Z + X * Y), 1 - 2 * (Y * Y + Z * Z)) * DEG;
  if (singularity < -0.4999995)
    return { pitch: -90, yaw: tidy(yaw), roll: tidy(normalize(-yaw - 2 * Math.atan2(X, W) * DEG)) };
  if (singularity > 0.4999995)
    return { pitch: 90, yaw: tidy(yaw), roll: tidy(normalize(yaw - 2 * Math.atan2(X, W) * DEG)) };
  return {
    pitch: tidy(Math.asin(2 * singularity) * DEG),
    yaw: tidy(yaw),
    roll: tidy(Math.atan2(-2 * (W * X + Y * Z), 1 - 2 * (X * X + Y * Y)) * DEG),
  };
}

export class BackupLayoutError extends Error {
  readonly code = 'INVALID_BACKUP';
  constructor(message: string) {
    super(message);
    this.name = 'BackupLayoutError';
  }
}

/**
 * Reads the layout of a `dune-base-backup`. The result still goes through the strict reconstruction check before it
 * is converted. Options carry what a base download lacks but a backup records: totem facing, totem type, land claim.
 */
export function reconstructionFromBackup(value: unknown): { recon: Reconstruction; options: ConvertOptions } {
  const backup = object(value);
  if (!backup || backup.format !== 'dune-base-backup' || !Array.isArray(backup.entries))
    throw new BackupLayoutError('Not a dune-base-backup file');

  const acts = new Map<number, Row>();
  const placeables: Row[] = [];
  const pieces: Row[] = [];
  let totem: Row | null = null;
  let backupName = '';
  for (const entry of backup.entries) {
    const row = object(entry);
    const data = object(row?.data);
    if (!row || !data) continue;
    if (row.kind === 'act' && typeof row.id === 'number') acts.set(row.id, data);
    else if (row.kind === 'Placeable') placeables.push(data);
    else if (row.kind === 'BuildingInstance') pieces.push(data);
    else if (row.kind === 'Totem') totem ??= data;
    else if (row.kind === 'BaseBackup' && typeof data.base_backup_name === 'string')
      backupName ||= data.base_backup_name;
  }
  if (!totem || typeof totem.id !== 'number') throw new BackupLayoutError('The backup has no totem.');
  const totemActor = acts.get(totem.id);
  const totemLocation = object(object(totemActor?.transform)?.location);
  const totemRotation = quat(object(totemActor?.transform)?.rotation);
  const [BX, BY, BZ] = [finite(totemLocation?.x), finite(totemLocation?.y), finite(totemLocation?.z)];
  if (BX === null || BY === null || BZ === null) throw new BackupLayoutError('The backup has no totem position.');

  const totemPlaceable = placeables.find((p) => p.id === totem.id);
  const reconPlaceables: Reconstruction['placeables'] = [];
  for (const p of placeables) {
    if (p.id === totem.id || typeof p.id !== 'number' || typeof p.building_type !== 'string') continue;
    const transform = object(acts.get(p.id)?.transform);
    const at = object(transform?.location);
    const rotation = quat(transform?.rotation);
    const [x, y, z] = [finite(at?.x), finite(at?.y), finite(at?.z)];
    if (x === null || y === null || z === null || !rotation)
      throw new BackupLayoutError('A placeable has no position.');
    const { pitch, yaw, roll } = rotatorFromQuat(rotation);
    reconPlaceables.push({
      placeable_id: String(p.id),
      building_type: p.building_type,
      x: x - BX,
      y: y - BY,
      z: z - BZ,
      rx: pitch,
      ry: yaw,
      rz: roll,
    });
  }

  const instances: Reconstruction['instances'] = [];
  for (const piece of pieces) {
    const t = Array.isArray(piece.transform) ? piece.transform.map(finite) : [];
    if (t.length < 7 || t.some((n) => n === null) || typeof piece.building_type !== 'string')
      throw new BackupLayoutError('A building piece has no position.');
    const [x, y, z, qx, qy, qz, qw] = t as number[];
    instances.push({
      instance_id: typeof piece.instance_id === 'number' ? piece.instance_id : -1,
      building_type: piece.building_type,
      x: x - BX,
      y: y - BY,
      z: z - BZ,
      rotation: rotatorFromQuat({ x: qx, y: qy, z: qz, w: qw }).yaw,
    });
  }
  instances.sort((a, b) => a.instance_id - b.instance_id);

  const source = object(backup.source) ?? {};
  const name = typeof source.name === 'string' && source.name.trim() ? source.name : backupName;
  const map = typeof totemActor?.map === 'string' ? totemActor.map : typeof source.map === 'string' ? source.map : '';
  const baseId = typeof source.baseId === 'number' || typeof source.baseId === 'string' ? source.baseId : '';
  const recon: Reconstruction = {
    base_id: baseId,
    name,
    owner_name: typeof source.ownerName === 'string' ? source.ownerName : undefined,
    map: map || 'HaggaBasin',
    x: BX,
    y: BY,
    z: BZ,
    instances,
    placeables: reconPlaceables,
  };

  const options: ConvertOptions = {};
  if (totemRotation) options.totemYaw = ((rotatorFromQuat(totemRotation).yaw % 360) + 360) % 360;
  if (typeof totemPlaceable?.building_type === 'string') options.totemType = totemPlaceable.building_type;
  const claim = Array.isArray(totem.landclaim_original_global_location)
    ? totem.landclaim_original_global_location.map(finite)
    : [];
  if (claim.length === 3 && claim.every((n) => n !== null)) {
    const [x, y, z] = claim as number[];
    options.landclaim = { x, y, z };
  }
  return { recon, options };
}

/**
 * Drops everything from a backup that rebuilding does not read (items, inventories, permissions, actor properties),
 * so a big backup uploads as a small layout. Runs in the browser; the server reads the layout the same way either way.
 */
export function backupLayout(value: unknown): unknown {
  const backup = object(value);
  if (!backup || backup.format !== 'dune-base-backup' || !Array.isArray(backup.entries)) return value;
  const kinds = new Set<string>(BACKUP_LAYOUT_KINDS);
  const entries = [];
  for (const entry of backup.entries) {
    const row = object(entry);
    if (!row || typeof row.kind !== 'string' || !kinds.has(row.kind)) continue;
    if (row.kind === 'act') {
      const data = object(row.data);
      entries.push({ id: row.id, kind: 'act', data: { map: data?.map, transform: data?.transform } });
    } else entries.push(row);
  }
  const source = object(backup.source);
  return {
    format: backup.format,
    source: source
      ? { name: source.name, baseId: source.baseId, ownerName: source.ownerName, map: source.map }
      : undefined,
    entries,
  };
}
