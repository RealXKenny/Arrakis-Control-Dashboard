# Languages

## Purpose

Lets members use the dashboard in every language Discord offers (30 in all): English, Bulgarian, Chinese (Simplified
and Traditional), Croatian, Czech, Danish, Dutch, Finnish, French, German, Greek, Hindi, Hungarian, Indonesian, Italian,
Japanese, Korean, Lithuanian, Norwegian, Polish, Portuguese (Brazil), Romanian, Russian, Spanish, Swedish, Thai,
Turkish, Ukrainian and Vietnamese. Roadmap item #34; every language beyond English, German and French since 2.0.14.

## What is translated

The skip link, the site footer, the top navigation, its dropdowns and the mobile menu: every navigation label and
description, plus the menu, account, notification and sign-in controls. The page's `lang` attribute follows the language,
so screen readers pronounce it correctly.

Every page's header (its eyebrow, title and description), the home page, the sign-in page, the error and not-found
pages, shared states such as "Try again" or "Signal lost", and the text inside feature pages (tables, forms, cards)
are translated too. Place names and game titles (Hagga Basin, Arrakeen, The Spice Wheel, ...) stay as the game writes
them. Translations have not yet been reviewed by native speakers; corrections are welcome.

## Choosing a language

The **Language** menu in the footer changes it at once. The dashboard decides in this order:

1. the choice saved in this browser (cookie `arrakis_locale`, one year);
2. the choice saved on your account, so a new device starts in it after you sign in;
3. your browser's preferred languages (`Accept-Language`). Regional variants map to the nearest language: any Spanish
   reads Spanish, any Portuguese reads Portuguese (Brazil), Bokmål and Nynorsk read Norwegian, and Chinese for Taiwan,
   Hong Kong, Macau or the Traditional script reads Traditional Chinese, otherwise Simplified;
4. English.

`POST /api/v2/language` takes `{ "locale": "<code>" }` with a code from `LOCALES` (such as `en`, `ja` or `pt-BR`), sets the cookie and, when signed in, stores the choice
in Redis (`arrakis:locale:v1`, one field per account). It works signed out (cookie only), checks the request origin and
allows 20 changes a minute.

## For developers

- `src/lib/i18n/locales.ts`: supported languages and resolution.
- `src/lib/i18n/messages.ts`: shell strings. English defines every key and the type checker requires the German and
  French catalogs to translate each one.
- `src/lib/i18n/navigation.ts`: German and French navigation text by item id. A test fails if an id no longer exists in
  `nav-config.ts`.
- `src/lib/i18n/catalogs/<code>.json`: every other language, as `{ messages, navigation, phrases }` keyed by message
  key, navigation id and English text. `src/lib/i18n/catalog.ts` reads them on the server; the root layout hands only
  the reader's language to the browser through `LocaleProvider`, so other languages never ship to the client.
- `src/lib/i18n/format.ts`: `formatNumberIn`, `formatSolariIn`, `formatDateTimeIn` and `formatRelativeIn` format for
  the chosen language.
- Client components read the language with `useLocale()`, strings with `useT()` and navigation text with
  `useNavigationText()` from `src/lib/i18n/context.tsx`; server components call `translate(locale, key)` from
  `catalog.ts`.
- `src/lib/i18n/phrases.ts`: page text keyed by its English wording, as `[en, de, fr]` rows. `PageHeader`, `Notice`
  and `StatePanel` translate through it automatically; other client code uses `usePhrase()` or `<Phrase>`, server
  code `translatePhrase(locale, text)`. Text without a row stays English. A test fails if a fixed `PageHeader` string
  or home page string has no row.

New text needs a translation in every language: `tests/unit/i18n/catalogs.test.ts` fails when any language's
catalog misses a message, navigation item or page phrase, or keeps one that is gone. To add a language, add it to
`LOCALES`, `LOCALE_NAMES` and `INTL_TAGS`, then add `catalogs/<code>.json` and list it in `catalogs/index.ts`.
