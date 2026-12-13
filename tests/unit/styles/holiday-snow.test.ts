import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(path.join(process.cwd(), 'src/styles/holiday.css'), 'utf8');

/** The body of the first rule whose selector list matches exactly (whitespace-insensitive). */
function rule(selector: string, source = css): string {
  const wanted = selector.replace(/\s+/g, ' ').trim();
  for (const match of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const found = match[1]!
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (found === wanted) return match[2]!;
  }
  throw new Error(`No rule for ${selector}`);
}

/** The inside of the first `@media` block with this exact condition. */
function media(condition: string): string {
  const start = css.indexOf(`@media ${condition} {`);
  if (start < 0) throw new Error(`No @media ${condition}`);
  let depth = 0;
  for (let i = css.indexOf('{', start); i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}' && --depth === 0) return css.slice(css.indexOf('{', start) + 1, i);
  }
  throw new Error(`Unclosed @media ${condition}`);
}

const both = "html[data-holiday='christmas'] body::before, html[data-holiday='christmas'] body::after";
const motion = '(prefers-reduced-motion: no-preference) and (forced-colors: none)';

describe('Christmas falling snow', () => {
  it('only shows with the Christmas look and never takes a click', () => {
    const base = rule(both);
    expect(base).toMatch(/position:\s*fixed/);
    expect(base).toMatch(/pointer-events:\s*none/);
    // Hidden until the device allows motion, so reduced motion and forced colours get no snow at all.
    expect(base).toMatch(/display:\s*none/);
    expect(css).not.toMatch(/html\[data-holiday='new-year'\] body::/);
  });

  it('sits above the page and top bar but under menus, drawers and toasts', () => {
    const z = Number(/z-index:\s*(\d+)/.exec(rule(both))?.[1]);
    expect(z).toBeGreaterThan(40);
    expect(z).toBeLessThan(50);
  });

  it('falls only when motion is allowed, by moving a composited layer instead of repainting', () => {
    const allowed = media(motion);
    expect(rule(both, allowed)).toMatch(/display:\s*block/);
    expect(rule("html[data-holiday='christmas'] body::before", allowed)).toMatch(/holiday-snow-near/);
    expect(rule("html[data-holiday='christmas'] body::after", allowed)).toMatch(/holiday-snow-far/);
    const animated = [...css.matchAll(/@keyframes (holiday-snow-[a-z]+) \{([\s\S]*?)\n\}/g)];
    expect(animated.map((m) => m[1])).toEqual(['holiday-snow-near', 'holiday-snow-far', 'holiday-snow-drift']);
    for (const [, , body] of animated) {
      expect(body).not.toMatch(/background-position|top:|left:|height:/);
    }
    // Each sheet slides exactly one tile, so the loop has no visible jump.
    expect(rule("html[data-holiday='christmas'] body::before")).toMatch(/background-size:\s*240px 240px/);
    expect(animated[0]![2]).toMatch(/translate3d\(0, 240px, 0\)/);
    expect(rule("html[data-holiday='christmas'] body::after")).toMatch(/background-size:\s*160px 160px/);
    expect(animated[1]![2]).toMatch(/translate3d\(0, 160px, 0\)/);
  });

  it('is left out of print', () => {
    expect(rule(both, media('print'))).toMatch(/display:\s*none/);
  });
});
