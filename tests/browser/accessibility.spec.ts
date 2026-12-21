import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import {
  ACCESSIBILITY_BASELINE_FILE,
  ACCESSIBILITY_TAGS,
  GATED_IMPACTS,
  accessibilityReport,
  findingKey,
  findingLines,
  listPageRoutes,
  newFindings,
  readAccessibilityBaseline,
  type AccessMode,
  type Finding,
} from '../helpers/accessibility';

/**
 * Accessibility checks for every page (#179, April 2027 roadmap).
 *
 * Every page route in `src/app` (see `listPageRoutes`) is opened in Chromium twice, signed out and signed in as a
 * fixture member, and checked with axe-core against WCAG 2.0, 2.1 and 2.2 A/AA. Serious and critical findings are
 * compared with `tests/browser/accessibility-baseline.json`, the findings that existed when the check was added:
 * a page fails when a rule flags more elements than the baseline allows, and the failure lists the page and every
 * element (axe-core's CSS selector and opening HTML). Findings are also written to the GitHub job summary.
 *
 * Fix a finding rather than adding it to the baseline. When one is fixed, lower or remove its entry so it cannot come
 * back unnoticed. `A11Y_BASELINE=update` rewrites the baseline from a full local run (review the diff).
 *
 * Signed-out pages show what a visitor sees (often the sign-in page or a redirect); the fixture has no staff session,
 * so staff pages are checked as a member sees them. Pages under a dynamic segment (`[id]`) need real ids and are
 * covered by their own specs. Only Chromium runs this: axe-core's results do not depend on the engine.
 */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const baseline = readAccessibilityBaseline();
const updating = process.env.A11Y_BASELINE === 'update';
const recorded: Finding[] = [];

type AxeResult = {
  violations: {
    id: string;
    impact: string | null;
    help: string;
    nodes: { target: unknown[]; html: string; impact: string | null }[];
  }[];
};

async function check(page: import('@playwright/test').Page, path: string, mode: AccessMode): Promise<Finding[]> {
  await page.goto(path, { waitUntil: 'load' });
  // Client pages fill in after the load event; give them a moment to settle before checking.
  await page
    .locator('main, h1')
    .first()
    .waitFor({ timeout: 10_000 })
    .catch(() => undefined);
  await page.waitForTimeout(500);
  await page.evaluate(axeSource);
  const result = await page.evaluate(
    async (tags) =>
      (window as unknown as { axe: { run(context: Document, options: object): Promise<AxeResult> } }).axe.run(
        document,
        { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] },
      ),
    [...ACCESSIBILITY_TAGS],
  );
  return result.violations.flatMap((violation) =>
    violation.nodes
      .filter((node) => (GATED_IMPACTS as readonly string[]).includes(node.impact ?? violation.impact ?? ''))
      .map((node) => ({
        mode,
        page: path,
        rule: violation.id,
        impact: node.impact ?? violation.impact ?? 'serious',
        help: violation.help,
        target: node.target.map(String).join(' '),
        html: node.html.replace(/\s+/g, ' ').slice(0, 160),
      })),
  );
}

test.describe.configure({ mode: 'parallel' });

test.afterAll(async () => {
  if (!updating) return;
  const findings: Record<string, number> = {};
  for (const finding of recorded) findings[findingKey(finding)] = (findings[findingKey(finding)] ?? 0) + 1;
  const sorted = Object.fromEntries(Object.entries(findings).sort(([a], [b]) => a.localeCompare(b)));
  // Keep the reasons for findings that remain; a new finding needs its reason written by hand.
  const notes = Object.fromEntries(Object.entries(baseline.notes ?? {}).filter(([key]) => key in sorted));
  writeFileSync(ACCESSIBILITY_BASELINE_FILE, `${JSON.stringify({ notes, findings: sorted }, null, 2)}\n`);
});

for (const path of listPageRoutes()) {
  for (const mode of ['signed-out', 'signed-in'] as const) {
    test(`${path} has no new serious accessibility findings (${mode})`, async ({
      page,
      context,
      browserName,
    }, testInfo) => {
      test.skip(browserName !== 'chromium', 'Accessibility is checked on Chromium only.');
      test.setTimeout(60_000);
      if (mode === 'signed-in') {
        const member = await fakeConsole.newMember('Access Checker');
        await context.setExtraHTTPHeaders({ Cookie: member.cookie });
      }
      const findings = await check(page, path, mode);
      recorded.push(...findings);
      if (updating) return;
      const fresh = newFindings(findings, baseline);
      if (fresh.length > 0) {
        const report = accessibilityReport(`New accessibility findings: ${path} (${mode})`, fresh);
        await testInfo.attach('accessibility.md', { body: report, contentType: 'text/markdown' });
        if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
      }
      expect(
        findingLines(fresh),
        `New serious or critical accessibility findings (baseline: ${ACCESSIBILITY_BASELINE_FILE}). Fix them; ` +
          'only record a finding in the baseline when it cannot be fixed in this pull request, and say why.',
      ).toEqual([]);
    });
  }
}
