/**
 * Pure converter (no file, network or Redis access), adapted from Kenny's dune-base-recon-converter tool. Changes from
 * the tool: own-property lookups and a type-name allowlist so a crafted file can't reach Object.prototype, the
 * newest learned backup's header wins (keeps the game version current), and the backup name is cut to the game's
 * 23-character limit.
 */
import type {
  BackupEntry,
  BaseBackup,
  ConvertOptions,
  ConvertResult,
  PlaceableTemplate,
  Reconstruction,
  TemplateLibrary,
} from './types';

export type FileKind = 'reconstruction' | 'backup' | 'unknown';

/** The game refuses longer base backup names (Console BASE_BACKUP_NAME_MAX). */
export const BACKUP_NAME_MAX = 23;
/** Piece and placeable type names are game identifiers: letters, digits, underscores and hyphens. */
const TYPE_NAME = /^[A-Za-z][A-Za-z0-9_-]{0,127}$/;

export class InvalidFileError extends Error {
  readonly code = 'INVALID_FILE';
  constructor(message: string) {
    super(message);
    this.name = 'InvalidFileError';
  }
}

/** The reconstruction uses types the template library has not learned yet. */
export class MissingTemplatesError extends Error {
  readonly code = 'MISSING_TEMPLATES';
  constructor(
    readonly missingPlaceables: string[],
    readonly missingPieces: string[],
  ) {
    super('Some pieces in this base are not known to the converter yet.');
    this.name = 'MissingTemplatesError';
  }
}

/** Tells an uploaded JSON apart: a Console base backup, a base reconstruction, or neither. */
export function detectFileKind(json: unknown): FileKind {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return 'unknown';
  const value = json as Record<string, unknown>;
  if (value.format === 'dune-base-backup' && Array.isArray(value.entries)) return 'backup';
  if (
    Array.isArray(value.instances) &&
    Array.isArray(value.placeables) &&
    typeof value.x === 'number' &&
    typeof value.y === 'number' &&
    typeof value.z === 'number'
  )
    return 'reconstruction';
  return 'unknown';
}

const own = <T>(record: Record<string, T>, key: string): T | undefined =>
  Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;

type Quat = [number, number, number, number]; // x, y, z, w

/** Yaw-only rotation to a quaternion. Keeps the raw angle so the sign matches what the game writes. */
export function quatFromYaw(deg: number): Quat {
  const h = (deg * Math.PI) / 360;
  return [0, 0, Math.sin(h), Math.cos(h)];
}

/** Unreal FRotator (pitch, yaw, roll in degrees) to FQuat. */
export function quatFromRotator(pitch: number, yaw: number, roll: number): Quat {
  if (!pitch && !roll) return quatFromYaw(yaw);
  const dr = Math.PI / 360;
  const sp = Math.sin(pitch * dr),
    cp = Math.cos(pitch * dr);
  const sy = Math.sin(yaw * dr),
    cy = Math.cos(yaw * dr);
  const sr = Math.sin(roll * dr),
    cr = Math.cos(roll * dr);
  return [
    cr * sp * sy - sr * cp * cy,
    -cr * sp * cy - sr * cp * sy,
    cr * cp * sy - sr * sp * cy,
    cr * cp * cy + sr * sp * sy,
  ];
}

/** Replaces the `!!act@<from>` self-reference anywhere inside a value. */
function replaceSelfRef(value: any, from: number | string, to: number | string): any {
  const old = `!!act@${from}`;
  if (Array.isArray(value)) return value.map((v) => replaceSelfRef(v, from, to));
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = replaceSelfRef(v, from, to);
    return out;
  }
  return value === old ? `!!act@${to}` : value;
}

const clone = <T>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

function bump(tally: Record<string, number>, key: number) {
  tally[String(key)] = (own(tally, String(key)) ?? 0) + 1;
}

function mostCommon(tally: Record<string, number>): number {
  let best = '',
    n = -1;
  for (const [k, c] of Object.entries(tally))
    if (c > n) {
      best = k;
      n = c;
    }
  return Number(best);
}

/** File name safe on Windows and in the Console: letters, digits, `_ . -` only. */
function safeFileName(s: string): string {
  return s
    .replace(/[^\p{L}\p{N}._-]+/gu, '_')
    .replace(/_+/g, '_')
    .slice(0, 120);
}

export function emptyLibrary(): TemplateLibrary {
  return {
    libraryVersion: 1,
    header: null,
    ownerEntityId: null,
    buildingActor: null,
    totem: null,
    placeables: {},
    pieces: {},
    learnedFrom: [],
  };
}

/**
 * Learns every placeable and building-piece type in a real backup and merges it into a NEW library. Only backups the
 * Console produced (or an administrator uploaded) should be learned from: their templates end up in every converted
 * file.
 */
export function learnFromBackup(
  backup: BaseBackup,
  library: TemplateLibrary = emptyLibrary(),
  options: { updateHeader?: boolean } = {},
): { library: TemplateLibrary; newPlaceables: string[]; newPieces: string[] } {
  if (detectFileKind(backup) !== 'backup') throw new InvalidFileError('Not a dune-base-backup file');
  const lib = clone(library);
  const newPlaceables: string[] = [],
    newPieces: string[] = [];

  const byKind = new Map<string, BackupEntry[]>();
  for (const e of backup.entries) {
    if (!e || typeof e !== 'object' || !e.data || typeof e.data !== 'object') continue;
    if (!byKind.has(e.kind)) byKind.set(e.kind, []);
    byKind.get(e.kind)!.push(e);
  }
  const rows = (k: string) => byKind.get(k) ?? [];
  const acts = new Map<number, any>(rows('act').map((e) => [e.id, e.data]));
  const invs = new Map<number, any>(rows('inv').map((e) => [e.id, e.data]));
  const invHash = new Map<number, number>(
    rows('ActorInventory').map((e) => [e.data.inventory_id, e.data.component_name_hash]),
  );
  const fglByActor = new Map<number, any[]>();
  for (const e of rows('fgl')) {
    if (!fglByActor.has(e.data.actor_id)) fglByActor.set(e.data.actor_id, []);
    fglByActor.get(e.data.actor_id)!.push(e.data);
  }
  const permByActor = new Map<number, any>(rows('PermissionActor').map((e) => [e.data.actor_id, e.data]));
  const invByActor = new Map<number, number[]>();
  for (const e of rows('inv')) {
    if (!invByActor.has(e.data.actor_id)) invByActor.set(e.data.actor_id, []);
    invByActor.get(e.data.actor_id)!.push(e.id);
  }

  const header = {
    game: backup.game,
    console: backup.console,
    version: backup.version,
    format: backup.format,
    sourceKind: backup.source?.kind ?? 'live-base',
    totemType: TYPE_NAME.test(String(backup.source?.totemType)) ? backup.source.totemType : 'Totem_Placeable',
    exportedAt: String(backup.exportedAt ?? ''),
  };
  // Dev note: the freshest backup sets the game version, like the newest spice report sets the price.
  // A picked-up base's backup may come from an older game build, so only live exports may move the version forward.
  if (!lib.header || (options.updateHeader !== false && String(lib.header.exportedAt ?? '') <= header.exportedAt))
    lib.header = header;

  for (const { data: d } of rows('Placeable')) {
    const act = acts.get(d.id);
    if (!act || !act.class || !TYPE_NAME.test(String(d.building_type))) continue;
    lib.ownerEntityId ??= d.owner_entity_id;
    const perm = permByActor.get(d.id);
    const tpl: PlaceableTemplate = {
      class: act.class,
      serial: act.serial,
      properties: replaceSelfRef(act.properties, d.id, 'SELF'),
      gas_attributes: act.gas_attributes ?? {},
      health: d.health,
      fgl: (fglByActor.get(d.id) ?? []).map((f) => ({ slot_name: f.slot_name, components: f.components })),
      inventories: (invByActor.get(d.id) ?? [])
        .sort((a, b) => a - b)
        .map((id) => {
          const i = invs.get(id);
          return {
            inventory_type: i.inventory_type,
            max_item_count: i.max_item_count,
            max_item_volume: i.max_item_volume,
            vehicle_module_id: i.vehicle_module_id ?? null,
            component_name_hash: invHash.get(id) ?? null,
          };
        }),
      permission: perm
        ? { actor_type: perm.actor_type, access_level: perm.access_level, is_child: perm.is_child }
        : null,
    };
    const existing = own(lib.placeables, d.building_type);
    if (!existing) {
      lib.placeables[d.building_type] = tpl;
      newPlaceables.push(d.building_type);
    } else if (tpl.health > existing.health) {
      existing.health = tpl.health; // keep full (max) health
    }
  }

  for (const { data: d } of rows('BuildingInstance')) {
    if (!TYPE_NAME.test(String(d.building_type))) continue;
    let p = own(lib.pieces, d.building_type);
    if (!p) {
      p = lib.pieces[d.building_type] = {
        health: d.health,
        building_flags: d.building_flags,
        shelter: d.shelter,
        sand_buildup: d.sand_buildup,
        _stats: { flags: {}, shelter: {}, sand: {} },
      };
      newPieces.push(d.building_type);
    }
    p._stats ??= { flags: {}, shelter: {}, sand: {} };
    p.health = Math.max(p.health, d.health);
    bump(p._stats.flags, d.building_flags);
    bump(p._stats.shelter, d.shelter);
    bump(p._stats.sand, d.sand_buildup);
    p.building_flags = mostCommon(p._stats.flags);
    p.shelter = mostCommon(p._stats.shelter);
    p.sand_buildup = mostCommon(p._stats.sand);
  }

  const building = rows('Building')[0];
  if (building && !lib.buildingActor) {
    const a = acts.get(building.data.id);
    if (a?.class)
      lib.buildingActor = {
        class: a.class,
        serial: a.serial,
        properties: a.properties,
        gas_attributes: a.gas_attributes ?? {},
      };
  }
  const totem = rows('Totem')[0];
  if (totem && !lib.totem) {
    lib.totem = { __lb: totem.data.__lb, landclaim_vertical_level: totem.data.landclaim_vertical_level ?? 0 };
  }

  lib.learnedFrom = [
    ...lib.learnedFrom,
    {
      baseId: backup.source?.baseId ?? '',
      name: String(backup.source?.name ?? '').slice(0, 64),
      exportedAt: String(backup.exportedAt ?? ''),
    },
  ].slice(-50);
  return { library: lib, newPlaceables, newPieces };
}

/** Which types in a reconstruction the library can't handle yet. */
export function missingTypes(
  recon: { instances: { building_type: string }[]; placeables: { building_type: string }[] },
  library: TemplateLibrary,
  totemType = library.header?.totemType ?? 'Totem_Placeable',
) {
  const pl = new Set(recon.placeables.map((p) => String(p.building_type)));
  pl.add(totemType);
  const pc = new Set(recon.instances.map((i) => String(i.building_type)));
  return {
    placeables: [...pl].filter((t) => !own(library.placeables, t)).sort(),
    pieces: [...pc].filter((t) => !own(library.pieces, t)).sort(),
  };
}

/**
 * Converts a base reconstruction into a dune-base-backup. Throws InvalidFileError or MissingTemplatesError; otherwise
 * returns the backup ready for the Console's base backup import. A reconstruction carries no items, so none are made.
 */
export function convertReconstruction(
  recon: Reconstruction,
  library: TemplateLibrary,
  opts: ConvertOptions = {},
): ConvertResult {
  if (detectFileKind(recon) !== 'reconstruction') throw new InvalidFileError('Not a base reconstruction file');
  if (!library.header || !library.buildingActor)
    throw new InvalidFileError('The converter has not learned any base backups yet.');
  const warnings: string[] = [];
  const header = library.header;
  const totemType = opts.totemType ?? header.totemType;

  const missing = missingTypes(recon, library, totemType);
  if (missing.placeables.length || missing.pieces.length)
    throw new MissingTemplatesError(missing.placeables, missing.pieces);

  const BX = recon.x,
    BY = recon.y,
    BZ = recon.z;
  const map = recon.map || 'HaggaBasin';
  const owner = opts.ownerEntityId ?? library.ownerEntityId ?? 0;
  const instances = [...recon.instances].sort((a, b) => a.instance_id - b.instance_id);

  let totemYaw = opts.totemYaw;
  if (totemYaw === undefined) {
    totemYaw = instances.length ? ((instances[0].rotation % 360) + 360) % 360 : 0;
    warnings.push('totem-yaw');
  }
  if (!opts.landclaim) warnings.push('landclaim');

  let nextId = 0;
  const nid = () => ++nextId;
  const entries: BackupEntry[] = [];
  const push = (kind: string, data: unknown, id = nid()) => {
    entries.push({ id, data, kind });
    return id;
  };

  // Actors (ids 1..N); id 1 is the owner placeholder the Console maps to the receiving player.
  const placeholderId = push('act', {});
  const actorIds: number[] = [];
  const makeActor = (
    cls: string,
    serial: number,
    props: unknown,
    gas: unknown,
    loc: [number, number, number],
    q: Quat,
  ) => {
    const id = nid();
    entries.push({
      id,
      kind: 'act',
      data: {
        map,
        class: cls,
        state: 'BaseBackup',
        serial,
        transform: {
          location: { x: loc[0], y: loc[1], z: loc[2] },
          rotation: { w: q[3], x: q[0], y: q[1], z: q[2] },
        },
        properties: replaceSelfRef(clone(props), 'SELF', id),
        gas_attributes: clone(gas),
        dimension_index: 0,
        owner_account_id: null,
      },
    });
    actorIds.push(id);
    return id;
  };

  const placeables: { id: number; type: string; tpl: PlaceableTemplate }[] = [];
  for (const p of recon.placeables) {
    const tpl = own(library.placeables, p.building_type)!;
    const id = makeActor(
      tpl.class,
      tpl.serial,
      tpl.properties,
      tpl.gas_attributes,
      [p.x + BX, p.y + BY, p.z + BZ],
      quatFromRotator(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0),
    );
    placeables.push({ id, type: p.building_type, tpl });
  }
  const totemTpl = own(library.placeables, totemType)!;
  const totemId = makeActor(
    totemTpl.class,
    totemTpl.serial,
    totemTpl.properties,
    totemTpl.gas_attributes,
    [BX, BY, BZ],
    quatFromYaw(totemYaw),
  );
  placeables.push({ id: totemId, type: totemType, tpl: totemTpl });

  let buildingActorId: number | null = null;
  if (instances.length) {
    const ba = library.buildingActor,
      i0 = instances[0];
    buildingActorId = makeActor(
      ba.class,
      ba.serial,
      ba.properties,
      ba.gas_attributes,
      [i0.x + BX, i0.y + BY, i0.z + BZ],
      quatFromYaw(i0.rotation),
    );
  }

  // Per-actor tables.
  for (const { id, tpl } of placeables) {
    for (const f of tpl.fgl) {
      const components = clone(f.components);
      if (!opts.keepWater && components?.FWaterStorageComponent?.[1])
        components.FWaterStorageComponent[1].m_WaterStored = 0;
      push('fgl', { actor_id: id, slot_name: f.slot_name, components });
    }
  }
  for (const { id, type, tpl } of placeables) {
    if (!tpl.permission) continue;
    push('PermissionActor', {
      actor_id: id,
      is_child: tpl.permission.is_child,
      actor_name: `##${type}`,
      actor_type: tpl.permission.actor_type,
      access_level: tpl.permission.access_level,
      edited_by_player_id: null,
    });
  }
  const invLinks: { invId: number; hash: number | null }[] = [];
  for (const { id, tpl } of placeables) {
    for (const inv of tpl.inventories) {
      const invId = push('inv', {
        actor_id: id,
        inventory_type: inv.inventory_type,
        max_item_count: inv.max_item_count,
        max_item_volume: inv.max_item_volume,
        vehicle_module_id: inv.vehicle_module_id,
      });
      invLinks.push({ invId, hash: inv.component_name_hash });
    }
  }
  // No "itm" rows: a reconstruction carries no items.
  for (const { invId, hash } of invLinks)
    if (hash !== null) push('ActorInventory', { inventory_id: invId, component_name_hash: hash });

  // Building and pieces.
  if (buildingActorId !== null) {
    push('Building', { id: buildingActorId, owner_id: null });
    for (const i of instances) {
      const pt = own(library.pieces, i.building_type)!;
      const [qx, qy, qz, qw] = quatFromYaw(i.rotation);
      push('BuildingInstance', {
        __lb: { transform: 0 },
        health: pt.health,
        shelter: pt.shelter,
        transform: [i.x + BX, i.y + BY, i.z + BZ, qx, qy, qz, qw],
        building_id: buildingActorId,
        instance_id: i.instance_id,
        sand_buildup: pt.sand_buildup,
        building_type: i.building_type,
        building_flags: pt.building_flags,
        owner_entity_id: owner,
        last_placed_by_player_id: 0,
      });
    }
  }
  for (const { id, type, tpl } of placeables) {
    push('Placeable', {
      id,
      health: tpl.health,
      is_hologram: false,
      building_type: type,
      has_hit_ground: false,
      owner_entity_id: owner,
      has_buildable_support: true,
      last_placed_by_player_id: 0,
    });
  }

  const lc = opts.landclaim ?? { x: BX, y: BY, z: BZ };
  const totemRow = library.totem ?? { __lb: { landclaim_original_global_location: 0 }, landclaim_vertical_level: 0 };
  push('Totem', {
    id: totemId,
    __lb: clone(totemRow.__lb),
    last_backup_timestamp: 0,
    landclaim_vertical_level: totemRow.landclaim_vertical_level,
    landclaim_original_global_location: [lc.x, lc.y, lc.z],
    landclaim_original_global_yaw_rotation: Math.round(totemYaw) % 360,
  });

  const name = (String(recon.name ?? '').trim() || 'Rebuilt base').slice(0, BACKUP_NAME_MAX).trim();
  const backupRowId = push('BaseBackup', {
    player_id: placeholderId,
    base_backup_name: name,
    last_edited_by_player_id: 0,
  });
  for (const actorId of actorIds) push('BaseBackupLinkedActor', { id: backupRowId, actor_id: actorId });

  const baseId = /^\d+$/.test(String(recon.base_id)) ? Number(recon.base_id) : String(recon.base_id ?? '');
  const backup: BaseBackup = {
    game: clone(header.game),
    format: 'dune-base-backup',
    source: {
      map,
      kind: header.sourceKind,
      name,
      baseId,
      counts: { items: 0, pieces: instances.length, placeables: placeables.length },
      rawName: name,
      backupId: null,
      ownerName: recon.owner_name ?? null,
      totemType,
    },
    console: clone(header.console),
    entries,
    version: header.version,
    exportedAt: (opts.now ?? new Date()).toISOString(),
    ownerPlaceholderTransferId: placeholderId,
  };

  const fileName = safeFileName(`${recon.owner_name ?? 'base'}_${name}_base-backup_recon_${recon.base_id}`) + '.json';
  return {
    backup,
    fileName,
    warnings,
    stats: { pieces: instances.length, placeables: placeables.length, entries: entries.length },
  };
}
