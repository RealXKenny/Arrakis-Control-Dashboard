import { EXTRA_CATALOGS } from './catalogs';
import { DEFAULT_LOCALE, type Locale } from './locales';
import { fillMessage, MESSAGES_DE, MESSAGES_EN, MESSAGES_FR, type MessageKey } from './messages';
import { NAVIGATION_DE, NAVIGATION_FR, type NavigationText } from './navigation';

/**
 * One language's text for everything the dashboard translates (#34): shell messages by key, navigation by item id
 * and page phrases by their English wording. Anything left out shows in English.
 */
export interface LanguageCatalog {
  readonly messages: Readonly<Partial<Record<string, string>>>;
  readonly navigation: Readonly<Record<string, { readonly label?: string; readonly description?: string }>>;
  readonly phrases: Readonly<Record<string, string>>;
}

export type ExtraLocale = keyof typeof EXTRA_CATALOGS;
const EXTRA: Readonly<Record<ExtraLocale, LanguageCatalog>> = EXTRA_CATALOGS;

export function isExtraLocale(locale: Locale): locale is ExtraLocale {
  return Object.hasOwn(EXTRA, locale);
}

/** The languages that live in `catalogs/<code>.json`. */
export function extraLocales(): ExtraLocale[] {
  return Object.keys(EXTRA) as ExtraLocale[];
}

/** One extra language's catalog, for the tests that keep it complete and in step with English. */
export function extraCatalog(locale: ExtraLocale): LanguageCatalog {
  return EXTRA[locale];
}

/** Shell messages in the given language, for the browser. English sends nothing. */
export function messageCatalog(locale: Locale): Readonly<Partial<Record<MessageKey, string>>> {
  if (locale === DEFAULT_LOCALE) return {};
  if (locale === 'de') return MESSAGES_DE;
  if (locale === 'fr') return MESSAGES_FR;
  const own = EXTRA[locale].messages;
  const result: Partial<Record<MessageKey, string>> = {};
  for (const key of Object.keys(MESSAGES_EN) as MessageKey[]) {
    const value = Object.hasOwn(own, key) ? own[key] : undefined;
    if (value?.trim()) result[key] = value;
  }
  return result;
}

/** Navigation labels and descriptions in the given language, for the browser. English sends nothing. */
export function navigationText(locale: Locale): NavigationText {
  if (locale === DEFAULT_LOCALE) return {};
  if (locale === 'de') return NAVIGATION_DE;
  if (locale === 'fr') return NAVIGATION_FR;
  return EXTRA[locale].navigation;
}

/** A shell string in the given language, with `{name}` placeholders filled. */
export function translate(locale: Locale, key: MessageKey, values: Readonly<Record<string, string>> = {}): string {
  const catalog = messageCatalog(locale);
  return fillMessage((Object.hasOwn(catalog, key) ? catalog[key] : undefined) ?? MESSAGES_EN[key], values);
}
