import { describe, expect, it } from 'vitest';
import {
  NAVIGATION_ITEMS,
  NOTIFICATION_ITEMS,
  TITLE_ONLY_PAGES,
  type NavigationItem,
} from '../../../src/components/navigation/nav-config';
import { formatDateTimeIn, formatNumberIn, formatRelativeIn, formatSolariIn } from '../../../src/lib/i18n/format';
import { messageCatalog, navigationText, translate } from '../../../src/lib/i18n/catalog';
import { isLocale, LOCALES, matchLocale, negotiateLocale, resolveLocale } from '../../../src/lib/i18n/locales';
import { MESSAGES_EN, translatorFrom, type MessageKey } from '../../../src/lib/i18n/messages';
import { localizeNavigation } from '../../../src/lib/i18n/navigation';

const ids = (items: readonly NavigationItem[]): string[] =>
  items.flatMap((item) => [item.id, ...(item.children ? ids(item.children) : [])]);

describe('language resolution', () => {
  it('picks the best supported language from Accept-Language', () => {
    expect(negotiateLocale('de-DE,de;q=0.9,en;q=0.8')).toBe('de');
    expect(negotiateLocale('es-ES,fr;q=0.7,en;q=0.5')).toBe('es');
    expect(negotiateLocale('en;q=0.2, fr;q=0.9')).toBe('fr');
    expect(negotiateLocale('ja, zh')).toBe('ja');
    expect(negotiateLocale('xx-YY, ga;q=0.9, pt-PT;q=0.5')).toBe('pt-BR');
    expect(negotiateLocale('xx, *')).toBeNull();
    expect(negotiateLocale('fr;q=0, de')).toBe('de');
    expect(negotiateLocale('')).toBeNull();
  });

  it('maps regional and script variants to the languages Discord offers', () => {
    expect(matchLocale('es-419')).toBe('es');
    expect(matchLocale('es-MX')).toBe('es');
    expect(matchLocale('pt-br')).toBe('pt-BR');
    expect(matchLocale('pt')).toBe('pt-BR');
    expect(matchLocale('zh-Hant-HK')).toBe('zh-TW');
    expect(matchLocale('zh_TW')).toBe('zh-TW');
    expect(matchLocale('zh-SG')).toBe('zh-CN');
    expect(matchLocale('zh')).toBe('zh-CN');
    expect(matchLocale('ko-KR')).toBe('ko');
    expect(matchLocale('tr')).toBe('tr');
    expect(matchLocale('en-GB')).toBe('en');
    expect(matchLocale('ar')).toBeNull();
    expect(LOCALES).toHaveLength(13);
  });

  it('prefers the cookie, then the account, then the browser, then English', () => {
    expect(resolveLocale({ cookie: 'fr', account: 'de', acceptLanguage: 'en' })).toBe('fr');
    expect(resolveLocale({ cookie: 'xx', account: 'de', acceptLanguage: 'fr' })).toBe('de');
    expect(resolveLocale({ cookie: null, account: null, acceptLanguage: 'fr-CA' })).toBe('fr');
    expect(resolveLocale({})).toBe('en');
    expect(isLocale('de')).toBe(true);
    expect(isLocale('__proto__')).toBe(false);
  });
});

describe('shell strings', () => {
  it('translates and fills placeholders', () => {
    expect(translate('en', 'nav.accountMenu', { name: 'Paul' })).toBe('Account menu for Paul');
    expect(translate('de', 'nav.accountMenu', { name: 'Paul' })).toBe('Kontomenü für Paul');
    expect(translate('fr', 'shell.skip')).toBe('Aller au contenu');
    expect(translate('en', 'nav.command', {})).toBe('{label} command');
  });

  it('has a non-empty string for every key in every language', () => {
    for (const locale of LOCALES)
      for (const key of Object.keys(MESSAGES_EN) as MessageKey[]) expect(translate(locale, key).trim()).not.toBe('');
  });

  it('sends the browser only the reader’s messages, and nothing for English', () => {
    expect(messageCatalog('en')).toEqual({});
    expect(translatorFrom(messageCatalog('de'))('shell.skip')).toBe('Zum Inhalt springen');
    expect(translatorFrom({})('nav.accountMenu', { name: 'Paul' })).toBe('Account menu for Paul');
  });
});

describe('navigation', () => {
  it('only translates ids that exist in the navigation', () => {
    const known = new Set([...ids(NAVIGATION_ITEMS), ...ids(NOTIFICATION_ITEMS), ...ids(TITLE_ONLY_PAGES)]);
    for (const locale of LOCALES)
      expect(
        Object.keys(navigationText(locale)).filter((id) => !known.has(id)),
        locale,
      ).toEqual([]);
  });

  it('translates labels and descriptions and keeps the tree', () => {
    const german = localizeNavigation(NAVIGATION_ITEMS, navigationText('de'));
    expect(ids(german)).toEqual(ids(NAVIGATION_ITEMS));
    const world = german.find((item) => item.id === 'world');
    expect(world?.label).toBe('Welt');
    expect(world?.children?.[0].label).toBe('Karten');
    expect(world?.children?.[0].children?.find((item) => item.id === 'map-live')?.label).toBe('Live-Karte');
    expect(localizeNavigation(NAVIGATION_ITEMS, navigationText('en'))).toBe(NAVIGATION_ITEMS);
    const frenchWorld = localizeNavigation(NAVIGATION_ITEMS, navigationText('fr')).find((item) => item.id === 'world');
    expect(frenchWorld?.children?.[1].children?.find((item) => item.id === 'market')?.label).toBe('Marché');
  });
});

describe('formatting', () => {
  it('formats numbers, Solari, dates and relative times per language', () => {
    expect(formatNumberIn('de', 1234.56)).toBe('1.234,6');
    expect(formatNumberIn('en', 1234.56)).toBe('1,234.6');
    expect(formatNumberIn('fr', null)).toBe('—');
    expect(formatSolariIn('de', '12345678901234567890')).toBe('12.345.678.901.234.567.890 Solari');
    expect(formatSolariIn('en', 2500.9)).toBe('2,500 Solari');
    expect(formatSolariIn('fr', 'abc')).toBe('—');
    const at = Date.UTC(2026, 11, 1, 18, 30);
    expect(formatDateTimeIn('de', at, { dateStyle: 'short', timeZone: 'UTC' })).toBe('01.12.26');
    expect(formatDateTimeIn('fr', at, { dateStyle: 'long', timeZone: 'UTC' })).toBe('1 décembre 2026');
    expect(formatDateTimeIn('en', 'not a date')).toBe('—');
    expect(formatRelativeIn('de', at + 5 * 60_000, at)).toBe('in 5 Minuten');
    expect(formatRelativeIn('en', at - 2 * 3_600_000, at)).toBe('2 hours ago');
  });
});
