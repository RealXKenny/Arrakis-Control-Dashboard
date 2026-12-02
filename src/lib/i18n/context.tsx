'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { DEFAULT_LOCALE, type Locale } from './locales';
import { translatorFor, type Translator } from './messages';
import { translatePhrase } from './phrases';

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** The root layout resolves the language once per request and hands it to client components through this. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

export function useT(): Translator {
  const locale = useLocale();
  return useMemo(() => translatorFor(locale), [locale]);
}

/** Page text in the reader's language (see `phrases.ts`); unlisted text stays as written. */
export function usePhrase(): (text: string) => string {
  const locale = useLocale();
  return useMemo(() => (text: string) => translatePhrase(locale, text), [locale]);
}

/** For server components: `<Phrase>English text</Phrase>` renders the text in the reader's language. */
export function Phrase({ children }: { children: string }) {
  return usePhrase()(children);
}
