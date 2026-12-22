/**
 * Ko-fi support button (Kenny, 2.0.39): Ko-fi's floating "Support me" overlay on every site page.
 *
 * `KOFI_WIDGET` names the Ko-fi page; `off` removes the Support Project button.
 * the raw variable (it runs before the server env is parsed), so the parsing lives here for both sides.
 */
export const KOFI_DEFAULT_PAGE = 'realxkenny';

/** Ko-fi page names are letters, digits and underscores. */
export const KOFI_WIDGET_PATTERN = /^(?:off|[A-Za-z0-9_]{1,64})$/;

/** The Ko-fi page to show, or null when the button is off. Unset means the default page; invalid values turn it off. */
export function kofiPage(raw: string | undefined): string | null {
  const value = (raw ?? '').trim() || KOFI_DEFAULT_PAGE;
  if (!KOFI_WIDGET_PATTERN.test(value) || value === 'off') return null;
  return value;
}
