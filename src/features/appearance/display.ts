/**
 * Display settings that follow a member across devices (#174 reduced motion, #175 text size). Colours stay in the
 * browser (`storage.ts`); these two are saved on the account because they are about the reader, not the device, and
 * the root layout applies them on the server (`data-text-size`, `data-motion` on <html>) so a page never flashes at
 * the wrong size or animates before the choice is known. Browser-safe.
 */
export const TEXT_SIZES = ['normal', 'large', 'xlarge'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];
/** `device` follows the device's reduced-motion setting; `reduce` always reduces motion on this account. */
export const MOTION_CHOICES = ['device', 'reduce'] as const;
export type MotionChoice = (typeof MOTION_CHOICES)[number];

export type DisplayPreference = { textSize: TextSize; motion: MotionChoice };

export const DEFAULT_DISPLAY: DisplayPreference = { textSize: 'normal', motion: 'device' };

/** Root font size per choice; every rem-based size (text and the spacing around it) scales with it. */
export const TEXT_SCALE: Record<TextSize, number> = { normal: 1, large: 1.125, xlarge: 1.25 };

/** Cookie for this browser: `<textSize>.<motion>`, so signed-out pages and a storage hiccup still get the choice. */
export const DISPLAY_COOKIE = 'arrakis_display';

export function isTextSize(value: unknown): value is TextSize {
  return typeof value === 'string' && (TEXT_SIZES as readonly string[]).includes(value);
}
export function isMotionChoice(value: unknown): value is MotionChoice {
  return typeof value === 'string' && (MOTION_CHOICES as readonly string[]).includes(value);
}

/** Parse the cookie or stored value; anything unexpected falls back to the defaults, field by field. */
export function parseDisplay(value: unknown): DisplayPreference | null {
  if (typeof value !== 'string' || value.length > 40) return null;
  const [textSize, motion] = value.split('.');
  if (!isTextSize(textSize) || !isMotionChoice(motion)) return null;
  return { textSize, motion };
}

export function serializeDisplay(preference: DisplayPreference): string {
  return `${preference.textSize}.${preference.motion}`;
}

/** Attributes for <html>: none at all for the defaults, so the default page is unchanged. */
export function displayAttributes(preference: DisplayPreference): {
  'data-text-size'?: TextSize;
  'data-motion'?: 'reduce';
} {
  return {
    ...(preference.textSize === 'normal' ? {} : { 'data-text-size': preference.textSize }),
    ...(preference.motion === 'reduce' ? { 'data-motion': 'reduce' as const } : {}),
  };
}
