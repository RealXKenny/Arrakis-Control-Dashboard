import { z } from 'zod';
import { LIVE_MAP_NAMES, type LiveMapName } from './maps';

/**
 * Named places (#202): points of interest that staff add to the live maps (trading posts, event spots, meeting places,
 * landmarks). Browser-safe: the schemas, limits and the marker shape the map draws.
 *
 * A place is shown to everyone or only to staff (moderator tier and up, checked fresh on every read). Every change is
 * audited on the server. Positions are world units, the same as Console markers, so places line up with everything
 * else on the map.
 */

export const PLACE_KINDS = ['trading-post', 'event', 'meeting', 'landmark', 'other'] as const;
export type PlaceKind = (typeof PLACE_KINDS)[number];
export const PLACE_KIND_LABELS: Record<PlaceKind, string> = {
  'trading-post': 'Trading post',
  event: 'Event spot',
  meeting: 'Meeting place',
  landmark: 'Landmark',
  other: 'Other place',
};

export const PLACE_VISIBILITIES = ['everyone', 'staff'] as const;
export type PlaceVisibility = (typeof PLACE_VISIBILITIES)[number];

export const PLACE_LIMITS = {
  /** Places kept across all live maps. */
  places: 300,
  name: 60,
  note: 200,
  /** World units; the live maps span well under a million either way. */
  coordinate: 2_000_000,
} as const;

const nameSchema = z
  .string()
  .trim()
  .min(1)
  .max(PLACE_LIMITS.name)
  // One line only: a name is drawn as a marker label and read out by screen readers.
  .refine((value) => !/[\r\n\t]/.test(value), 'One line only');
const noteSchema = z.string().trim().max(PLACE_LIMITS.note);
const coordinateSchema = z.number().finite().min(-PLACE_LIMITS.coordinate).max(PLACE_LIMITS.coordinate);

export const namedPlaceSchema = z
  .object({
    id: z.uuid(),
    map: z.enum(LIVE_MAP_NAMES),
    x: z.number().int(),
    y: z.number().int(),
    name: nameSchema,
    kind: z.enum(PLACE_KINDS),
    note: noteSchema.nullable(),
    visibility: z.enum(PLACE_VISIBILITIES),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    /** Display name of the staff member who saved it last; account ids stay in the audit log. */
    updatedByName: z.string().trim().min(1).max(100),
    revision: z.uuid(),
  })
  .strict();
export type NamedPlace = z.infer<typeof namedPlaceSchema>;

const placeFields = {
  name: nameSchema,
  kind: z.enum(PLACE_KINDS),
  note: noteSchema.optional(),
  visibility: z.enum(PLACE_VISIBILITIES),
  x: coordinateSchema,
  y: coordinateSchema,
};

/** `POST /api/v2/map/places` bodies. Updates send the whole place as edited plus the revision they started from. */
export const placeActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('create'), map: z.enum(LIVE_MAP_NAMES), ...placeFields }).strict(),
  z.object({ action: z.literal('update'), id: z.uuid(), revision: z.uuid(), ...placeFields }).strict(),
  z.object({ action: z.literal('remove'), id: z.uuid(), revision: z.uuid() }).strict(),
]);
export type PlaceAction = z.infer<typeof placeActionSchema>;

/** What `GET /api/v2/map/places?map=` answers: the map's places the reader may see, and whether they may edit. */
export interface PlacesView {
  places: NamedPlace[];
  canEdit: boolean;
}

/** Places of one map that a reader may see, by name. Staff-only places need the fresh staff check. */
export function visiblePlaces(places: readonly NamedPlace[], map: LiveMapName, staff: boolean): NamedPlace[] {
  return places
    .filter((place) => place.map === map && (staff || place.visibility === 'everyone'))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

/**
 * One map marker per place, in the shape the live map draws (type `place`, the kind as sub-type), so places join the
 * map's search, Layers switches, keyboard order and popups. `facts` must already be in the reader's language.
 */
export function placeMarker(place: NamedPlace, facts: Array<[string, string]>) {
  return {
    type: 'place',
    subtype: place.kind,
    id: `place:${place.id}`,
    placeId: place.id,
    name: place.name,
    x: place.x,
    y: place.y,
    staffOnly: place.visibility === 'staff',
    facts,
  };
}
