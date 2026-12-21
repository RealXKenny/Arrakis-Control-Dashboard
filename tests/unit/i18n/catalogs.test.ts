import { describe, expect, it } from 'vitest';
import {
  NAVIGATION_ITEMS,
  NOTIFICATION_ITEMS,
  TITLE_ONLY_PAGES,
  type NavigationItem,
} from '../../../src/components/navigation/nav-config';
import { extraCatalog, extraLocales } from '../../../src/lib/i18n/catalog';
import { LOCALES } from '../../../src/lib/i18n/locales';
import { MESSAGES_EN } from '../../../src/lib/i18n/messages';
import { englishPhrases, phraseDictionary, translatePhrase } from '../../../src/lib/i18n/phrases';

const flat = (items: readonly NavigationItem[]): NavigationItem[] =>
  items.flatMap((item) => [item, ...(item.children ? flat(item.children) : [])]);
const placeholders = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(([match]) => match).sort();

/** Every language beyond English, German and French lives in `catalogs/<code>.json` and must be complete. */
describe('language catalogs', () => {
  it('has a catalog for every language except English, German and French', () => {
    expect([...extraLocales()].sort()).toEqual(LOCALES.filter((locale) => !['en', 'de', 'fr'].includes(locale)).sort());
  });

  for (const locale of extraLocales()) {
    describe(locale, () => {
      const catalog = extraCatalog(locale);

      it('translates every shell message and keeps its placeholders', () => {
        const missing: string[] = [];
        for (const [key, english] of Object.entries(MESSAGES_EN)) {
          const value = catalog.messages[key];
          if (!value?.trim()) missing.push(key);
          else expect(placeholders(value), key).toEqual(placeholders(english));
        }
        expect(missing).toEqual([]);
        expect(Object.keys(catalog.messages).filter((key) => !Object.hasOwn(MESSAGES_EN, key))).toEqual([]);
      });

      it('translates every navigation label and description', () => {
        const missing: string[] = [];
        for (const item of flat([...NAVIGATION_ITEMS, ...NOTIFICATION_ITEMS, ...TITLE_ONLY_PAGES])) {
          const own = catalog.navigation[item.id];
          if (!own?.label?.trim()) missing.push(`${item.id} label`);
          if (item.description && !own?.description?.trim()) missing.push(`${item.id} description`);
        }
        expect(missing).toEqual([]);
      });

      it('translates every page phrase and lists nothing that is gone', () => {
        const english = new Set(englishPhrases());
        expect(Object.keys(catalog.phrases).filter((text) => !english.has(text))).toEqual([]);
        expect([...english].filter((text) => !catalog.phrases[text]?.trim())).toEqual([]);
        expect(Object.keys(phraseDictionary(locale)).length).toBeGreaterThan(english.size * 0.8);
        expect(translatePhrase(locale, 'Not in the catalog')).toBe('Not in the catalog');
      });
    });
  }
});
