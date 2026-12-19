/**
 * Turns off zod's eval probe in the browser before any page code loads (#213 follow-up).
 *
 * zod 4 checks once whether it may compile faster object parsers with `Function("")` (its `allowsEval` probe, in a
 * try/catch). The dashboard's CSP has no `'unsafe-eval'`, so the probe always fails and zod falls back to its normal
 * parser; but Firefox and Safari also send a CSP violation report for the blocked `eval` on every page that parses an
 * object with zod, which filled the Health page's browser policy reports with noise and hid real ones. `jitless`
 * skips the probe; parsing works exactly as it already did under the CSP.
 *
 * zod keeps its settings on `globalThis.__zod_globalConfig` and reads them lazily, so setting the flag here, in an
 * inline `<head>` script that runs before the Next.js chunks, needs no zod import on first load (#137). The server
 * has no CSP and keeps zod's faster parsers.
 */
export function zodJitlessBootScript(): string {
  return 'var c=globalThis.__zod_globalConfig||(globalThis.__zod_globalConfig={});c.jitless=true;';
}
