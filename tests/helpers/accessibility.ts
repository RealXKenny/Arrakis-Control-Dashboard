import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Accessibility checks for every page (#179): which pages exist, the baseline of known findings, which findings are
 * new, and the report. Shared by `tests/browser/accessibility.spec.ts` (which runs axe-core in Chromium) and
 * `tests/unit/testing/accessibility-checks.test.ts` (which checks the page list, the baseline and the messages
 * without a browser).
 */

export const ACCESSIBILITY_BASELINE_FILE = 'tests/browser/accessibility-baseline.json';
/** axe-core rule tags checked: WCAG 2.0, 2.1 and 2.2, levels A and AA. */
export const ACCESSIBILITY_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] as const;
/** Only these impacts fail CI; minor and moderate findings are reported by axe but not gated. */
export const GATED_IMPACTS = ['serious', 'critical'] as const;

export type AccessMode = 'signed-out' | 'signed-in';
export type Finding = {
  mode: AccessMode;
  page: string;
  rule: string;
  impact: string;
  help: string;
  /** The element: axe-core's CSS selector for it. */
  target: string;
  /** The element's opening HTML, shortened. */
  html: string;
};
/**
 * Known findings per `"<mode> <page> <rule>"`: how many elements the rule flagged when the baseline was recorded.
 * `notes` says, per key, why that finding could not be fixed yet; every finding needs one.
 */
export type AccessibilityBaseline = { notes?: Record<string, string>; findings: Record<string, number> };

/**
 * Every page route the app serves without a parameter, from `src/app`: each folder holding a `page.tsx`, with route
 * groups (`(workspace)`) left out of the path. Pages under a dynamic segment (`[id]`) need real ids and are skipped;
 * private folders (`_x`) and `api` are not pages.
 */
export function listPageRoutes(appDir = 'src/app'): string[] {
  const routes: string[] = [];
  const walk = (dir: string, segments: string[]) => {
    for (const name of readdirSync(dir).sort()) {
      const full = join(dir, name);
      if (!statSync(full).isDirectory()) {
        if (name === 'page.tsx' || name === 'page.ts' || name === 'page.jsx' || name === 'page.js')
          routes.push(`/${segments.join('/')}`);
        continue;
      }
      if (name === 'api' || name.startsWith('_') || name.startsWith('[') || name.startsWith('@')) continue;
      walk(full, /^\(.*\)$/.test(name) ? segments : [...segments, name]);
    }
  };
  walk(appDir, []);
  return [...new Set(routes)].sort();
}

export function readAccessibilityBaseline(file = ACCESSIBILITY_BASELINE_FILE): AccessibilityBaseline {
  return JSON.parse(readFileSync(file, 'utf8')) as AccessibilityBaseline;
}

export const findingKey = (finding: Pick<Finding, 'mode' | 'page' | 'rule'>) =>
  `${finding.mode} ${finding.page} ${finding.rule}`;

/**
 * The findings CI fails on: for each page, mode and rule, every element past the number the baseline allows. A rule
 * that newly flags a page fails with all its elements; one more element for a known rule fails with the elements of
 * that rule (axe cannot tell which one is new, so all of them are listed).
 */
export function newFindings(findings: readonly Finding[], baseline: AccessibilityBaseline): Finding[] {
  const byKey = new Map<string, Finding[]>();
  for (const finding of findings) byKey.set(findingKey(finding), [...(byKey.get(findingKey(finding)) ?? []), finding]);
  return [...byKey].flatMap(([key, group]) => (group.length > (baseline.findings[key] ?? 0) ? group : []));
}

/**
 * Problems with the baseline file itself: an entry for a page that no longer exists, a malformed key or count, or an
 * entry without a note saying why it was not fixed. Checked by the unit tests, so a bad baseline fails fast.
 */
export function baselineProblems(baseline: AccessibilityBaseline, pages: readonly string[]): string[] {
  const known = new Set(pages);
  const problems: string[] = [];
  for (const [key, count] of Object.entries(baseline.findings)) {
    const [mode, page, rule, ...rest] = key.split(' ');
    if (!['signed-out', 'signed-in'].includes(mode ?? '') || !page || !rule || rest.length > 0)
      problems.push(`${key}: key must be "<signed-out|signed-in> <page> <rule>"`);
    else if (!known.has(page)) problems.push(`${key}: ${page} is no longer a page`);
    if (!Number.isInteger(count) || count < 1) problems.push(`${key}: count must be a whole number of at least 1`);
    if (!baseline.notes?.[key]?.trim()) problems.push(`${key}: needs a note saying why it is not fixed yet`);
  }
  return problems;
}

/** One line per element: page, mode, impact, rule and the element, ready for a failure message. */
export function findingLines(findings: readonly Finding[]): string[] {
  return findings.map(
    (finding) =>
      `${finding.page} (${finding.mode}): ${finding.impact} ${finding.rule} — ${finding.help}. Element: ${finding.target} ${finding.html}`,
  );
}

/** Escapes a Markdown table cell: backslashes first, so an escaped pipe cannot be undone by the input. */
const cell = (value: string) => value.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\s+/g, ' ');

/** Markdown table for the GitHub job summary: one row per element, page and element first. */
export function accessibilityReport(title: string, findings: readonly Finding[]): string {
  if (findings.length === 0) return `### ${title}\n\nNo serious or critical accessibility findings.\n`;
  const rows = findings.map(
    (finding) =>
      `| ${cell(finding.page)} | ${finding.mode} | \`${cell(finding.target)}\` | ${finding.impact} | ${cell(finding.rule)} | ${cell(finding.help)} |`,
  );
  return [
    `### ${title}`,
    '',
    '| Page | Mode | Element | Impact | Rule | Problem |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}
