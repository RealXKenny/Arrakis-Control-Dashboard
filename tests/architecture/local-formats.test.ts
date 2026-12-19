import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { expect, it } from 'vitest';

/**
 * #178: no page shows a hard-coded English date or number format. Components format through `useFormat()`,
 * `serverFormat()`, `<LocalTime>` or the `format*In(locale, …)` helpers, all in the reader's dashboard language.
 * A bare `toLocaleString()` follows the runtime instead (the server and the browser disagree, and the dashboard
 * language is ignored), and `'en-US'` ignores the reader altogether.
 */
const PATTERNS: Array<[RegExp, string]> = [
  [/\.toLocale(?:String|DateString|TimeString)\((?:\)|undefined|\[\]|'en-US'|"en-US")/, 'runtime or English toLocale*'],
  [
    /Intl\.(?:NumberFormat|DateTimeFormat|RelativeTimeFormat)\((?:undefined|'en-US'|"en-US"|\[\])/,
    'runtime or English Intl',
  ],
];
/** English on purpose: the legal pages are English only (see the page itself). */
const ALLOWED = new Set(['src/features/legal/components/legal-document.tsx']);

it('formats numbers and dates in the reader language on every page component', () => {
  const violations: string[] = [];
  function walk(directory: string) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const file = join(directory, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'assets') walk(file);
        continue;
      }
      if (!file.endsWith('.tsx')) continue;
      const name = relative(process.cwd(), file).replaceAll('\\', '/');
      if (ALLOWED.has(name)) continue;
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, index) => {
          for (const [pattern, label] of PATTERNS)
            if (pattern.test(line)) violations.push(`${name}:${index + 1} ${label}`);
        });
    }
  }
  walk(join(process.cwd(), 'src'));
  expect(violations).toEqual([]);
});
