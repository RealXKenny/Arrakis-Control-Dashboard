/**
 * Languages the dashboard speaks (#34), using Discord's locale codes. Browser-safe. The names and regions below cover
 * every language Discord offers; a language joins `LOCALES` once its catalog is complete. English is the source; every
 * other catalog may leave strings out, which then fall back to English, so a feature can ship before its translation
 * does. Spanish (Spain) and Spanish (Latin America) share one catalog.
 */
export const LOCALES = ['en', 'de', 'es', 'fr', 'it', 'ja', 'ko', 'pl', 'pt-BR', 'ru', 'tr', 'zh-CN', 'zh-TW'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
/** Set by the language picker; it wins over the browser's languages, and the account choice wins over it (#115). */
export const LOCALE_COOKIE = 'arrakis_locale';
/** Each language by its own name, as the picker shows it. */
export const LOCALE_NAMES: Readonly<Record<Locale, string>> & Readonly<Record<string, string>> = {
  en: 'English',
  bg: 'Български',
  cs: 'Čeština',
  da: 'Dansk',
  de: 'Deutsch',
  el: 'Ελληνικά',
  es: 'Español',
  fi: 'Suomi',
  fr: 'Français',
  hi: 'हिन्दी',
  hr: 'Hrvatski',
  hu: 'Magyar',
  id: 'Bahasa Indonesia',
  it: 'Italiano',
  ja: '日本語',
  ko: '한국어',
  lt: 'Lietuvių',
  nl: 'Nederlands',
  no: 'Norsk',
  pl: 'Polski',
  'pt-BR': 'Português (Brasil)',
  ro: 'Română',
  ru: 'Русский',
  sv: 'Svenska',
  th: 'ไทย',
  tr: 'Türkçe',
  uk: 'Українська',
  vi: 'Tiếng Việt',
  'zh-CN': '中文（简体）',
  'zh-TW': '中文（繁體）',
};
/** The region used for dates and numbers in each language. */
export const INTL_TAGS: Readonly<Record<Locale, string>> & Readonly<Record<string, string>> = {
  en: 'en-US',
  bg: 'bg-BG',
  cs: 'cs-CZ',
  da: 'da-DK',
  de: 'de-DE',
  el: 'el-GR',
  es: 'es-ES',
  fi: 'fi-FI',
  fr: 'fr-FR',
  hi: 'hi-IN',
  hr: 'hr-HR',
  hu: 'hu-HU',
  id: 'id-ID',
  it: 'it-IT',
  ja: 'ja-JP',
  ko: 'ko-KR',
  lt: 'lt-LT',
  nl: 'nl-NL',
  no: 'nb-NO',
  pl: 'pl-PL',
  'pt-BR': 'pt-BR',
  ro: 'ro-RO',
  ru: 'ru-RU',
  sv: 'sv-SE',
  th: 'th-TH',
  tr: 'tr-TR',
  uk: 'uk-UA',
  vi: 'vi-VN',
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-TW',
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

const BY_LOWER: ReadonlyMap<string, Locale> = new Map(LOCALES.map((locale) => [locale.toLowerCase(), locale]));

/**
 * The supported language for one language tag (`pt-PT`, `zh-Hant-HK`, `nb`, `es-419`, ...), or null. Portuguese
 * reads Brazilian Portuguese, Norwegian Bokmål and Nynorsk read Norwegian, and Chinese picks Traditional for Taiwan,
 * Hong Kong, Macau and the Hant script, Simplified otherwise.
 */
export function matchLocale(tag: string | null | undefined): Locale | null {
  const lower = tag?.trim().toLowerCase().replace(/_/g, '-');
  if (!lower) return null;
  const exact = BY_LOWER.get(lower);
  if (exact) return exact;
  const [language, ...rest] = lower.split('-');
  let target = language;
  if (language === 'zh')
    target = rest.some((part) => part === 'hant' || part === 'tw' || part === 'hk' || part === 'mo')
      ? 'zh-tw'
      : 'zh-cn';
  else if (language === 'pt') target = 'pt-br';
  else if (language === 'nb' || language === 'nn') target = 'no';
  return BY_LOWER.get(target) ?? null;
}

/** The best supported language in an `Accept-Language` header, or null when none is supported. */
export function negotiateLocale(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const ranked = header
    .slice(0, 512)
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((param) => param.trim()).find((param) => param.startsWith('q='));
      const weight = q ? Number(q.slice(2)) : 1;
      return { tag: tag.trim(), weight: Number.isFinite(weight) ? weight : 0, index };
    })
    .filter((entry) => entry.tag && entry.tag !== '*' && entry.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  for (const entry of ranked) {
    const locale = matchLocale(entry.tag);
    if (locale) return locale;
  }
  return null;
}

/** Cookie first, then the signed-in account's choice, then the browser's languages, then English. */
export function resolveLocale(sources: {
  cookie?: string | null;
  account?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(sources.cookie)) return sources.cookie;
  if (isLocale(sources.account)) return sources.account;
  return negotiateLocale(sources.acceptLanguage) ?? DEFAULT_LOCALE;
}
