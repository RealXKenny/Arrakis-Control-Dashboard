import { describe, expect, it } from 'vitest';
import { NAVIGATION_ITEMS, sidebarLinks, type NavigationItem } from '../../../src/components/navigation/nav-config';
import { extraCatalog, extraLocales } from '../../../src/lib/i18n/catalog';
import { englishPhrases } from '../../../src/lib/i18n/phrases';
import { targetSelector, TOUR_STEPS, TOUR_VERSION, tourPhrases } from '../../../src/features/tour/steps';

const flat = (items: readonly NavigationItem[]): NavigationItem[] =>
  items.flatMap((item) => [item, ...(item.children ? flat(item.children) : [])]);

describe('first-visit tour steps (#121)', () => {
  it('opens with a welcome, ends with a way back in, and keeps step ids unique', () => {
    expect(TOUR_VERSION).toBeGreaterThanOrEqual(1);
    expect(TOUR_STEPS[0]!.id).toBe('welcome');
    expect(TOUR_STEPS.at(-1)!.id).toBe('done');
    expect(TOUR_STEPS.at(-1)!.body).toMatch(/account menu/);
    expect(new Set(TOUR_STEPS.map((step) => step.id)).size).toBe(TOUR_STEPS.length);
  });

  it('covers the Portal, live map, bank and notifications the roadmap issue asks for', () => {
    expect(TOUR_STEPS.map((step) => step.id)).toEqual(
      expect.arrayContaining(['portal', 'map', 'bank', 'notifications']),
    );
  });

  it('only highlights sidebar links and opens pages that the navigation really has', () => {
    const pages = new Set(flat(NAVIGATION_ITEMS).flatMap((item) => (item.href ? [item.href] : [])));
    const sidebar = new Set(
      NAVIGATION_ITEMS.flatMap((item) => (item.href ? [item.href] : sidebarLinks(item).map((link) => link.href))),
    );
    for (const step of TOUR_STEPS) {
      if (step.href) expect(pages, step.id).toContain(step.href);
      for (const target of step.targets ?? []) {
        expect(targetSelector(target), `${step.id} ${target}`).not.toBeNull();
        if (target.startsWith('href:')) expect(sidebar, `${step.id} ${target}`).toContain(target.slice(5));
      }
    }
  });

  it('builds selectors only from safe paths and names', () => {
    expect(targetSelector('href:/map/hagga-basin')).toBe(
      '[data-console-sidebar] .console-sidebar-link[data-href="/map/hagga-basin"]',
    );
    expect(targetSelector('notifications')).toBe('[data-tour-target="notifications"]');
    expect(targetSelector('href:/x"] body [x="')).toBeNull();
    expect(targetSelector('a"b')).toBeNull();
  });

  it('is translated into every supported language', () => {
    const phrases = [...new Set(tourPhrases())];
    // Listed in the page catalog means a German and French row exists (a translation equal to the English, such as
    // "Bank" in German, is simply not repeated in the dictionary); the extra languages must carry their own text.
    const listed = new Set(englishPhrases());
    expect(phrases.filter((text) => !listed.has(text))).toEqual([]);
    for (const locale of extraLocales()) {
      const catalog = extraCatalog(locale);
      expect(
        phrases.filter((text) => !catalog.phrases[text]?.trim()),
        locale,
      ).toEqual([]);
    }
  });
});
