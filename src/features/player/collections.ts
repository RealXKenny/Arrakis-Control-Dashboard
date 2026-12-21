/**
 * Character collections the Console added after game 1.6.0: specialization keystones, owned customizations, research
 * progress (with the Water Discipline tab), stored vehicles and Frostbite stacks. Pure and browser-safe. The
 * `summarize*` helpers run on the server before a reading is cached, so only the small view the pages need is kept
 * (the customization catalog alone is several hundred rows).
 */

type Raw = Record<string, unknown>;
const obj = (value: unknown): Raw =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Raw) : {};
const list = (value: unknown): Raw[] => (Array.isArray(value) ? value.map(obj) : []);
const text = (value: unknown, max = 120): string => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const whole = (value: unknown): number | null => {
  if (value == null || value === '' || typeof value === 'boolean') return null;
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.floor(number)) : null;
};

/** Postgres timestamp text ("2026-12-06 10:00:00+00") or ISO, as ISO; null when it is not a time. */
export function consoleTime(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const iso = value
    .trim()
    .replace(' ', 'T')
    .replace(/([+-]\d{2})$/, '$1:00');
  const at = Date.parse(iso);
  return Number.isFinite(at) ? new Date(at).toISOString() : null;
}

export const COLLECTION_LIMITS = { customizations: 200, keystones: 40 } as const;

export type OwnedCustomization = { id: string; name: string; group: string; image: string };
export type CustomizationSummary = {
  available: boolean;
  unlocked: number;
  catalog: number;
  items: OwnedCustomization[];
};

/** `/api/players/{id}/customizations`: keeps the cosmetics the character has unlocked, by name and group. */
export function summarizeCustomizations(payload: unknown): CustomizationSummary | null {
  const root = obj(payload);
  if (!Array.isArray(root.rows)) return null;
  const rows = list(root.rows);
  const owned = rows.filter((row) => row.status === 'Unlocked');
  return {
    available: root.libraryAvailable !== false,
    unlocked: owned.length,
    catalog: rows.length,
    items: owned.slice(0, COLLECTION_LIMITS.customizations).map((row) => ({
      id: text(row.itemId ?? row.id, 240),
      name: text(row.name) || text(row.itemId, 240),
      group: text(row.group, 60),
      image: text(row.image, 240),
    })),
  };
}

export type ResearchCard = { key: string; name: string; section: string; purchased: boolean; pieces: number };
export type ResearchSummary = {
  unlocked: number;
  total: number;
  tab: { name: string; sections: string[]; cards: ResearchCard[] } | null;
};

/**
 * `/api/players/{id}/research-items`: totals over the character's research rows (the tab's own entries counted once)
 * and the cards of the Water Discipline tab, a group card standing for the recipes stacked on it.
 */
export function summarizeResearch(payload: unknown): ResearchSummary | null {
  const root = obj(payload);
  if (!Array.isArray(root.rows)) return null;
  const rows = list(root.rows);
  const purchased = (row: Raw) => row.unlocked === true || row.researchPurchased === true;
  const byKey = new Map(rows.map((row) => [text(row.itemKey, 240), row]));
  const entries = list(root.tabEntries);
  const info = obj(root.tabInfo);
  const cards = entries
    .filter((entry) => !text(entry.stackOf, 240))
    .map((entry) => {
      const key = text(entry.itemKey, 240);
      const row = byKey.get(key);
      const pieces = entries.filter((piece) => text(piece.stackOf, 240) === key);
      const done =
        (row ? purchased(row) : false) ||
        (pieces.length > 0 &&
          pieces.every(
            (piece) => byKey.has(text(piece.itemKey, 240)) && purchased(byKey.get(text(piece.itemKey, 240))!),
          ));
      return {
        key,
        name: text(entry.displayName) || key,
        section: text(entry.category, 60),
        purchased: done,
        pieces: pieces.length,
      };
    })
    .filter((card) => card.key);
  return {
    unlocked: rows.filter(purchased).length,
    total: rows.length,
    tab: cards.length
      ? {
          name: text(info.name, 60) || 'Water Discipline',
          sections: Array.isArray(info.sections)
            ? info.sections.map((section) => text(section, 60)).filter(Boolean)
            : [],
          cards,
        }
      : null,
  };
}

export type SpecializationTrack = {
  track: string;
  name: string;
  level: number | null;
  keystones: { name: string; owned: boolean }[];
  owned: number;
  total: number;
};

/** `/api/players/{id}/specs` rows: each track with its level and keystones (listed by the Console since Dec 2026). */
export function specializationTracks(payload: unknown): SpecializationTrack[] | null {
  const root = obj(payload);
  const rows = Array.isArray(payload) ? list(payload) : Array.isArray(root.rows) ? list(root.rows) : null;
  if (!rows) return null;
  return rows.map((row) => {
    const keystones = list(row.keystones)
      .slice(0, COLLECTION_LIMITS.keystones)
      .map((keystone) => ({ name: text(keystone.name, 160), owned: keystone.owned === true }))
      .filter((keystone) => keystone.name);
    const track = text(row.track_type, 60);
    return {
      track,
      name: text(row.track_name, 60) || track || 'Specialization',
      level: whole(row.level),
      keystones,
      owned: keystones.length
        ? keystones.filter((keystone) => keystone.owned).length
        : (whole(row.keystone_count) ?? 0),
      total: keystones.length || (whole(row.keystone_total) ?? 0),
    };
  });
}

/** The game's saved Frostbite stack count from `/vitals`; null when the save holds none. */
export function frostbiteStacks(vitals: unknown): number | null {
  return whole(obj(vitals).frostbiteStacks);
}

export type StoredState = 'backup' | 'recovery' | null;

/** Vehicle Backup and Stored for Recovery are the two put-away states; every other lifecycle state is in the world. */
export function storedState(row: unknown): StoredState {
  const state = text(obj(row).lifecycle_state ?? obj(row).lifecycleState, 40).toLowerCase();
  if (state === 'vehiclebackup') return 'backup';
  if (state === 'vehiclerecovery') return 'recovery';
  return null;
}
