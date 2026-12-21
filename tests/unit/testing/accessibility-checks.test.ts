import { describe, expect, it } from 'vitest';
import {
  accessibilityReport,
  baselineProblems,
  findingLines,
  listPageRoutes,
  newFindings,
  readAccessibilityBaseline,
  type Finding,
} from '../../helpers/accessibility';

/** Accessibility checks (#179): the page list, the baseline and the messages; axe itself runs in the browser spec. */
describe('accessibility checks', () => {
  const finding = (over: Partial<Finding> = {}): Finding => ({
    mode: 'signed-in',
    page: '/bank',
    rule: 'color-contrast',
    impact: 'serious',
    help: 'Elements must meet minimum color contrast ratio thresholds',
    target: '.balance',
    html: '<span class="balance">',
    ...over,
  });

  it('lists every page without a parameter, with route groups left out of the path', () => {
    const pages = listPageRoutes();
    expect(pages).toEqual(
      expect.arrayContaining(['/', '/bank', '/map/hagga-basin', '/login', '/admin/site', '/terms']),
    );
    expect(pages.some((page) => page.includes('(') || page.includes('[') || page.startsWith('/api'))).toBe(false);
    expect(pages.length).toBeGreaterThan(60);
  });

  it('keeps a baseline whose every entry names a real page and says why it is not fixed', () => {
    expect(baselineProblems(readAccessibilityBaseline(), listPageRoutes())).toEqual([]);
    expect(baselineProblems({ findings: { 'signed-in /gone color-contrast': 0, 'odd key': 1 } }, ['/bank'])).toEqual([
      'signed-in /gone color-contrast: /gone is no longer a page',
      'signed-in /gone color-contrast: count must be a whole number of at least 1',
      'signed-in /gone color-contrast: needs a note saying why it is not fixed yet',
      'odd key: key must be "<signed-out|signed-in> <page> <rule>"',
      'odd key: needs a note saying why it is not fixed yet',
    ]);
  });

  it('fails only on findings past the baseline, listing every element of that rule', () => {
    const findings = [finding(), finding({ target: '.total' }), finding({ rule: 'label', target: '#amount' })];
    const baseline = { findings: { 'signed-in /bank color-contrast': 2 } };
    expect(newFindings(findings, baseline)).toEqual([finding({ rule: 'label', target: '#amount' })]);
    expect(newFindings([...findings, finding({ target: '.fee' })], baseline)).toHaveLength(4);
    expect(newFindings([finding({ mode: 'signed-out' })], baseline)).toHaveLength(1);
  });

  it('names the page and the element in messages and in the job summary', () => {
    expect(findingLines([finding()])).toEqual([
      '/bank (signed-in): serious color-contrast — Elements must meet minimum color contrast ratio thresholds. Element: .balance <span class="balance">',
    ]);
    const report = accessibilityReport('New accessibility findings', [finding({ target: 'a | b' })]);
    expect(report).toContain('| /bank | signed-in | `a \\| b` | serious | color-contrast |');
    expect(accessibilityReport('Clean', [])).toContain('No serious or critical accessibility findings.');
  });
});
