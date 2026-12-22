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

  it('falls behind the page frame, so it never draws over cards, their text or corners', () => {
    const frame = Number(/z-index:\s*(\d+)/.exec(rule("html[data-holiday='christmas'] .app-frame"))?.[1]);
    expect(rule("html[data-holiday='christmas'] .app-frame")).toMatch(/position:\s*relative/);
    const z = Number(/z-index:\s*(\d+)/.exec(rule(both))?.[1]);
    expect(z).toBe(0);
    expect(z).toBeLessThan(frame);
  });

  it('lays the bank along the bottom in front of the cards, above the phone tab bar rather than over it', () => {
    const frame = Number(/z-index:\s*(\d+)/.exec(rule("html[data-holiday='christmas'] .app-frame"))?.[1]);
    const pile = Number(/z-index:\s*(\d+)/.exec(rule("html[data-holiday='christmas']::after"))?.[1]);
    expect(pile).toBeGreaterThan(frame);
    expect(rule("html[data-holiday='christmas']:has(.phone-tab-bar)::after", media('(max-width: 767px)'))).toMatch(
      /bottom:\s*calc\(3\.75rem/,
    );
  });

  it('falls only when motion is allowed, by moving a composited layer instead of repainting', () => {
    const allowed = media(motion);
    expect(rule(both, allowed)).toMatch(/display:\s*block/);
    expect(rule("html[data-holiday='christmas'] body::before", allowed)).toMatch(/holiday-snow-near/);
    expect(rule("html[data-holiday='christmas'] body::after", allowed)).toMatch(/holiday-snow-far/);
    const animated = [...css.matchAll(/@keyframes (holiday-snow-[a-z]+) \{([\s\S]*?)\n\}/g)];
    expect(animated.map((m) => m[1])).toEqual([
      'holiday-snow-near',
      'holiday-snow-far',
      'holiday-snow-drift',
      'holiday-snow-pile',
    ]);
    for (const [, , body] of animated) {
      expect(body).not.toMatch(/background-position|top:|left:|height:/);
    }
    // Each sheet slides exactly one tile, so the loop has no visible jump.
    expect(rule("html[data-holiday='christmas'] body::before")).toMatch(/background-size:\s*240px 240px/);
    expect(animated[0]![2]).toMatch(/translate3d\(0, 240px, 0\)/);
    expect(rule("html[data-holiday='christmas'] body::after")).toMatch(/background-size:\s*160px 160px/);
    expect(animated[1]![2]).toMatch(/translate3d\(0, 160px, 0\)/);
  });

  it('falls lightly: a few flakes per tile', () => {
    const flakes = (selector: string) => (rule(selector).match(/radial-gradient\(/g) ?? []).length;
    expect(flakes("html[data-holiday='christmas'] body::before")).toBeLessThanOrEqual(3);
    expect(flakes("html[data-holiday='christmas'] body::after")).toBeLessThanOrEqual(2);
  });

  it('piles up along the bottom of the screen without taking a click or reflowing the page', () => {
    const pile = rule("html[data-holiday='christmas']::after");
    expect(pile).toMatch(/position:\s*fixed/);
    expect(pile).toMatch(/bottom:\s*0/);
    expect(pile).toMatch(/pointer-events:\s*none/);
    expect(pile).toMatch(/display:\s*none/);
    expect(pile).toMatch(/transform-origin:\s*50% 100%/);
    // Grows only where motion is allowed, by a composited scale, and keeps its final depth.
    const grow = rule("html[data-holiday='christmas']::after", media(motion));
    expect(grow).toMatch(/display:\s*block/);
    expect(grow).toMatch(/holiday-snow-pile [^;]*\bboth\b/);
    expect(css).toMatch(/@keyframes holiday-snow-pile \{[\s\S]*?scaleY\(1\)/);
  });

  it('is left out of print', () => {
    expect(rule(`${both}, html[data-holiday='christmas']::after`, media('print'))).toMatch(/display:\s*none/);
  });
});
