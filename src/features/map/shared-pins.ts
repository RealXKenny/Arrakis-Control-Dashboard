import { z } from 'zod';
import { LIVE_MAP_NAMES, MAP_PATHS, type LiveMapName } from './maps';

/**
 * Shareable map pins (#102). A member drops a pin on Hagga Basin, the Deep Desert or the Polar Sink, adds a short
 * note and gets a link (`/map/<map>?share=<id>`) that opens the same map, zoomed in the same way, with the pin shown.
 *
 * Browser-safe: shapes and limits shared by the page and the API. A pin holds only what its author typed and where
 * they clicked; it never carries Console data. The author's Discord id stays on the server; viewers see the author's
 * display name and whether the pin is their own (`mine`), which is what lets the author remove it.
 */
export const SHARED_PIN_LIMITS = {
  note: 140,
  /** Active pins per member at once; the oldest must expire or be removed before a new one. */
  active: 20,
  /** Days a pin lasts (the roadmap's "expire after 7 days"). */
  days: 7,
  /** Zoom is stored relative to the fitted map, so it means the same on a phone and on an ultrawide screen. */
  maxZoomFactor: 64,
} as const;
export const SHARED_PIN_TTL_MS = SHARED_PIN_LIMITS.days * 86_400_000;

/** World coordinates beyond this are not on any map (the Deep Desert spans about ±1,000,000 units). */
const COORDINATE_LIMIT = 10_000_000;
/** 128 random bits, base64url. */
export const PIN_ID = /^[A-Za-z0-9_-]{22}$/;
export const isPinId = (value: unknown): value is string => typeof value === 'string' && PIN_ID.test(value);

const coordinate = z.number().finite().min(-COORDINATE_LIMIT).max(COORDINATE_LIMIT);
const note = z
  .string()
  .transform((value) =>
    value
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  )
  .pipe(z.string().max(SHARED_PIN_LIMITS.note));

export const sharedPinInputSchema = z
  .object({
    map: z.enum(LIVE_MAP_NAMES),
    x: coordinate,
    y: coordinate,
    zoom: z.number().finite().min(1).max(SHARED_PIN_LIMITS.maxZoomFactor),
    note,
  })
  .strict()
  .transform((input) => ({
    ...input,
    // Whole world units and two decimals of zoom are plenty, and keep the stored record small and stable.
    x: Math.round(input.x),
    y: Math.round(input.y),
    zoom: Math.round(input.zoom * 100) / 100,
  }));
export type SharedPinInput = z.output<typeof sharedPinInputSchema>;

/** What the page receives. `mine` is worked out per viewer on the server from the session. */
export type SharedPin = {
  id: string;
  map: LiveMapName;
  x: number;
  y: number;
  zoom: number;
  note: string;
  author: string;
  createdAt: number;
  expiresAt: number;
  mine: boolean;
};

/** The pin's link, from the page's own origin. */
export function sharedPinUrl(origin: string, pin: Pick<SharedPin, 'id' | 'map'>): string {
  return `${origin}${MAP_PATHS[pin.map]}?share=${encodeURIComponent(pin.id)}`;
}

/** The `?share=` value of a map page's query, or null when it is missing or not a pin id. */
export function parseShareId(params: Record<string, string | string[] | undefined>): string | null {
  const value = Array.isArray(params.share) ? params.share[0] : params.share;
  return isPinId(value) ? value : null;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** Strict check of a pin from the API, so the page never places a malformed one. */
export function parseSharedPin(value: unknown): SharedPin | null {
  if (!isObject(value)) return null;
  const { id, map, x, y, zoom, note: text, author, createdAt, expiresAt, mine } = value;
  if (!isPinId(id) || !(LIVE_MAP_NAMES as readonly unknown[]).includes(map)) return null;
  if (![x, y, zoom, createdAt, expiresAt].every((entry) => typeof entry === 'number' && Number.isFinite(entry)))
    return null;
  if (typeof text !== 'string' || text.length > SHARED_PIN_LIMITS.note) return null;
  if (typeof author !== 'string' || author.length > 64 || typeof mine !== 'boolean') return null;
  return value as SharedPin;
}
