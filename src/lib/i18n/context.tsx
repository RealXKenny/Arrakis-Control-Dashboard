'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { DEFAULT_LOCALE, type Locale } from './locales';
import { translatorFor, type Translator } from './messages';

type LocaleState = { locale: Locale; phrases: Readonly<Record<string, string>> };
const LocaleContext = createContext<LocaleState>({ locale: DEFAULT_LOCALE, phrases: {} });

/**
 * The root layout resolves the language once per request and hands it, with that language's phrase catalog, to
 * client components through this. Only the reader's language is sent; English sends no catalog.
 */
export function LocaleProvider({
  locale,
  phrases = {},
  children,
}: {
  locale: Locale;
  phrases?: Readonly<Record<string, string>>;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ locale, phrases }), [locale, phrases]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext).locale;
}

export function useT(): Translator {
  const locale = useLocale();
  return useMemo(() => translatorFor(locale), [locale]);
}

/** Page text in the reader's language (see `phrases.ts`); unlisted text stays as written. */
export function usePhrase(): (text: string) => string {
  const { phrases } = useContext(LocaleContext);
  return useMemo(() => (text: string) => (Object.hasOwn(phrases, text) ? phrases[text] : text), [phrases]);
}

/** For server components: `<Phrase>English text</Phrase>` renders the text in the reader's language. */
export function Phrase({ children }: { children: string }) {
  return usePhrase()(children);
}
