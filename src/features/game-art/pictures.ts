import data from './pictures.json' with { type: 'json' };

/**
 * Game textures the RedBlink Console ships for rows of its Players, Research, Vehicles, Bases and Landsraad views,
 * copied into src/assets/game-art (and src/assets/items for item pictures) and served under /game-art and /items.
 * `pictures.json` is generated from the Console's gamePictures maps and research picture lists: key to local URL.
 * Server-side use only: the research list alone is ~1,100 entries.
 */
type PictureMap = Record<string, string>;
const maps = data as unknown as Record<
  'vehicles' | 'houses' | 'decrees' | 'specializations' | 'placeables' | 'researchTab' | 'researchItems',
  PictureMap
>;

function lookup(map: PictureMap, key: unknown): string | null {
  const name = typeof key === 'string' ? key.trim() : '';
  // Own-property lookup, so "constructor" and friends never resolve through the prototype.
  return name && Object.hasOwn(map, name) ? map[name] : null;
}

/** Keyed by the vehicle type label the Console sends ("Scout Ornithopter", "Battle Tank", "BP_TreadWheel"). */
export function vehiclePicture(type: unknown): string | null {
  return lookup(maps.vehicles, type);
}

/** Keyed by the saved house id ("DA_HouseAlexin"); a bare house name ("Alexin") works too. */
export function housePicture(house: unknown): string | null {
  if (typeof house !== 'string') return null;
  const name = house.trim();
  return lookup(maps.houses, name) ?? lookup(maps.houses, `DA_House${name.replace(/^House\s*/i, '')}`);
}

/** Keyed by the saved decree id ("ExperienceRateIncrease"). */
export function decreePicture(decree: unknown): string | null {
  return lookup(maps.decrees, decree);
}

/** Keyed by the specialization track type ("Combat", "Crafting", "Exploration", "Gathering", "Sabotage"). */
export function specializationPicture(track: unknown): string | null {
  return lookup(maps.specializations, track);
}

/** Keyed by the lowercase building type of a base placeable ("storagecontainer_placeable"). */
export function placeablePicture(buildingType: unknown): string | null {
  return lookup(maps.placeables, typeof buildingType === 'string' ? buildingType.trim().toLowerCase() : null);
}

/** The picture the game draws for a research entry (recipe, building patent or group), when it has one. */
export function researchPicture(key: unknown): string | null {
  const tab = lookup(maps.researchTab, key);
  if (tab) return tab;
  const item = lookup(maps.researchItems, key);
  return item ? `/items/${encodeURIComponent(`${item}.png`)}` : null;
}

/** "ExperienceRateIncrease" → "Experience Rate Increase", "DA_HouseRichese" → "Richese". */
export function gameWords(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const words = value
    .trim()
    .replace(/^DA_/i, '')
    .replace(/^(House|Decree)_?/i, '')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z0-9])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
  return words ? words.slice(0, 60) : null;
}

/**
 * A keystone's saved name ("Combat_CombatKeystone_SkillPoint4") as words without the track prefix ("Skill Point 4").
 * The map has no display names, so this is the closest readable form.
 */
export function keystoneName(name: unknown, track?: string): string {
  const raw = typeof name === 'string' ? name.trim() : '';
  const parts = raw.split('_').filter(Boolean);
  if (parts.length > 1 && (!track || parts[0].toLowerCase() === track.toLowerCase())) parts.shift();
  const rest = parts.filter((part, index) => !(index === 0 && /keystone$/i.test(part) && parts.length > 1));
  return gameWords(rest.join('_')) ?? (raw || 'Keystone');
}
