/**
 * Base reconstruction → dune-base-backup converter, adapted from the dune-base-recon-converter tool Kenny shared
 * (2026-12-08). A reconstruction is the Console's "Download base" file (`<owner>_base_<id>.json`): piece types and
 * positions only. A base backup is the Console's `dune-base-backup` file that its base backup import accepts, so the
 * player can place the base again with the game's base backup tool instead of a Solido blueprint.
 */

// Input: base reconstruction (Console GET /api/bases/:id/export)
export interface ReconInstance {
  instance_id: number;
  building_type: string;
  /** Offsets from the base (totem) position. */
  x: number;
  y: number;
  z: number;
  /** Yaw in degrees. */
  rotation: number;
}

export interface ReconPlaceable {
  placeable_id?: string;
  building_type: string;
  /** Offsets from the base (totem) position. */
  x: number;
  y: number;
  z: number;
  /** Pitch, yaw, roll in degrees (ry = yaw). */
  rx?: number;
  ry?: number;
  rz?: number;
}

export interface Reconstruction {
  base_id: string | number;
  name: string;
  base_type?: string;
  owner_name?: string;
  map: string;
  /** Totem world position. */
  x: number;
  y: number;
  z: number;
  piece_count?: number;
  placeable_count?: number;
  instances: ReconInstance[];
  placeables: ReconPlaceable[];
}

// Output: dune-base-backup (Console POST /api/base-backups/import)
export interface BackupEntry<T = any> {
  id: number;
  data: T;
  kind: string;
}

export interface BaseBackup {
  game: any;
  format: 'dune-base-backup';
  source: {
    map: string;
    kind: string;
    name: string;
    baseId: number | string;
    counts: { items: number; pieces: number; placeables: number };
    rawName: string;
    backupId: string | null;
    ownerName: string | null;
    totemType: string;
  };
  console: any;
  entries: BackupEntry[];
  version: number;
  exportedAt: string;
  ownerPlaceholderTransferId: number;
}

// Template library: what each piece and placeable type looks like in a real backup.
export interface PlaceableTemplate {
  class: string;
  serial: number;
  /** `!!act@SELF` marks a reference to the actor itself. */
  properties: any;
  gas_attributes: any;
  health: number;
  fgl: { slot_name: string; components: any }[];
  inventories: {
    inventory_type: number;
    max_item_count: number;
    max_item_volume: number;
    vehicle_module_id: number | null;
    component_name_hash: number | null;
  }[];
  permission: { actor_type: number; access_level: number; is_child: boolean } | null;
}

export interface PieceTemplate {
  health: number;
  building_flags: number;
  shelter: number;
  sand_buildup: number;
  /** Tallies so merging backups keeps the most common values. */
  _stats?: { flags: Record<string, number>; shelter: Record<string, number>; sand: Record<string, number> };
}

export interface TemplateLibrary {
  libraryVersion: 1;
  header: {
    game: any;
    console: any;
    version: number;
    format: 'dune-base-backup';
    sourceKind: string;
    totemType: string;
    /** exportedAt of the backup the header came from; the newest backup wins so the game version stays current. */
    exportedAt?: string;
  } | null;
  ownerEntityId: number | null;
  buildingActor: { class: string; serial: number; properties: any; gas_attributes: any } | null;
  totem: { __lb: any; landclaim_vertical_level: number } | null;
  placeables: Record<string, PlaceableTemplate>;
  pieces: Record<string, PieceTemplate>;
  learnedFrom: { baseId: number | string; name: string; exportedAt: string }[];
}

export interface ConvertOptions {
  /** Totem yaw in degrees. Default: yaw of the lowest-numbered building piece. */
  totemYaw?: number;
  /** Totem placeable type. Default: the library header's totemType. */
  totemType?: string;
  /** Original landclaim centre. Default: the totem position. */
  landclaim?: { x: number; y: number; z: number };
  /** owner_entity_id written on pieces and placeables. Default: the library value. */
  ownerEntityId?: number;
  /** Keep template water amounts instead of starting tanks empty. */
  keepWater?: boolean;
  /** Overrides exportedAt (tests). */
  now?: Date;
}

export interface ConvertResult {
  backup: BaseBackup;
  fileName: string;
  warnings: string[];
  stats: { pieces: number; placeables: number; entries: number };
}
