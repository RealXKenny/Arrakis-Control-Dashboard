# Languages

## Purpose

Lets members use the dashboard's shell in English, German (Deutsch) or French (Français). Roadmap item #34.

## What is translated

The skip link, the site footer, the top navigation, its dropdowns and the mobile menu: every navigation label and
description, plus the menu, account, notification and sign-in controls. The page's `lang` attribute follows the language,
so screen readers pronounce it correctly.

Every page's header (its eyebrow, title and description), the home page, the sign-in page, the error and not-found
pages, and shared states such as "Try again" or "Signal lost" are translated too. The body text inside feature pages
(tables, forms, cards) is still English. Place names and game titles (Hagga Basin, Arrakeen, The Spice Wheel,
...) stay as the game writes them. Translations were written for this release and have not yet been reviewed by native
speakers; corrections are welcome.

## Choosing a language

The **Language** menu in the footer changes it at once. The dashboard decides in this order:

1. the choice saved in this browser (cookie `arrakis_locale`, one year);
2. the choice saved on your account, so a new device starts in it after you sign in;
3. your browser's preferred languages (`Accept-Language`);
4. English.

`POST /api/v2/language` takes `{ "locale": "en" | "de" | "fr" }`, sets the cookie and, when signed in, stores the choice
in Redis (`arrakis:locale:v1`, one field per account). It works signed out (cookie only), checks the request origin and
allows 20 changes a minute.

## For developers

- `src/lib/i18n/locales.ts`: supported languages and resolution.
- `src/lib/i18n/messages.ts`: shell strings. English defines every key and the type checker requires every other catalog
  to translate each one.
- `src/lib/i18n/navigation.ts`: navigation text by item id. A missing id keeps its English text, and a test fails if an
  id no longer exists in `nav-config.ts`.
- `src/lib/i18n/format.ts`: `formatNumberIn`, `formatSolariIn`, `formatDateTimeIn` and `formatRelativeIn` format for
  the chosen language.
- Client components read the language with `useLocale()` and strings with `useT()` from `src/lib/i18n/context.tsx`;
  server components call `translate(locale, key)`.
- `src/lib/i18n/phrases.ts`: page text keyed by its English wording, as `[en, de, fr]` rows. `PageHeader`, `Notice`
  and `StatePanel` translate through it automatically; other client code uses `usePhrase()` or `<Phrase>`, server
  code `translatePhrase(locale, text)`. Text without a row stays English. A test fails if a fixed `PageHeader` string
  or home page string has no row.

To add a language, add it to `LOCALES`, `LOCALE_NAMES` and `INTL_TAGS`, add a full catalog in `messages.ts` and,
optionally, navigation text.
