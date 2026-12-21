'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { DEFAULT_LOCALE, type Locale } from './locales';
import { translatorFrom, type MessageKey, type Translator } from './messages';
import type { NavigationText } from './navigation';

type Messages = Readonly<Partial<Record<MessageKey, string>>>;
type LocaleState = {
  locale: Locale;
  phrases: Readonly<Record<string, string>>;
  messages: Messages;
  navigation: NavigationText;
};
const EMPTY = Object.freeze({});
const LocaleContext = createContext<LocaleState>({ locale: DEFAULT_LOCALE, phrases: {}, messages: {}, navigation: {} });

/**
 * The root layout resolves the language once per request and hands it, with that language's phrase catalog, to
 * client components through this. Only the reader's language is sent; English sends no catalog.
 */
export function LocaleProvider({
  locale,
  phrases = EMPTY,
  messages = EMPTY,
  navigation = EMPTY,
  children,
}: {
  locale: Locale;
  phrases?: Readonly<Record<string, string>>;
  messages?: Messages;
  navigation?: NavigationText;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ locale, phrases, messages, navigation }), [locale, phrases, messages, navigation]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext).locale;
}

export function useT(): Translator {
  const { messages } = useContext(LocaleContext);
  return useMemo(() => translatorFrom(messages), [messages]);
}

/** Navigation labels and descriptions in the reader's language, for `localizeNavigation`. */
export function useNavigationText(): NavigationText {
  return useContext(LocaleContext).navigation;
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
