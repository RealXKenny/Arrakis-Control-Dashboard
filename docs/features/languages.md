# Languages

## Purpose

Lets members use the dashboard in 13 of Discord's languages: English, Chinese (Simplified and Traditional), French,
German, Italian, Japanese, Korean, Polish, Portuguese (Brazil), Russian, Spanish and Turkish. Roadmap item #34; every
language beyond English, German and French since 2.0.14. The rest of Discord's languages join as their catalogs are
finished.

## What is translated

The skip link, the site footer, the top navigation, its dropdowns and the mobile menu: every navigation label and
description, plus the menu, account, notification and sign-in controls. The page's `lang` attribute follows the language,
so screen readers pronounce it correctly.

Every page's header (its eyebrow, title and description), the home page, the sign-in page, the error and not-found
pages, shared states such as "Try again" or "Signal lost", and the text inside feature pages (tables, forms, cards)
are translated too. Place names and game titles (Hagga Basin, Arrakeen, The Spice Wheel, ...) stay as the game writes
them. Translations have not yet been reviewed by native speakers; corrections are welcome.

Staff pages (#140) are translated the same way: the moderator, administrator and owner dashboards and every page
under `/mod`, `/moderation`, `/admin` and `/owner` show their headings, panel and card titles, buttons, tabs, table
headers, form labels, status chips and accessible names in the reader's language. Longer explanations and sentences
built from live numbers on those pages (for example "3 open cases, 1 waiting for a moderator.") are still English.

## Choosing a language

The **Language** menu in the footer changes it at once. The dashboard decides in this order:

1. when signed in, the choice saved on your account. It is shared with the Discord bot: picking a language with the
   bot's `/language` (bot #115) changes it here too, and a language picked here is the one the bot answers in;
2. the choice saved in this browser (cookie `arrakis_locale`, one year), used while signed out;
3. your browser's preferred languages (`Accept-Language`). Regional variants map to the nearest language: any Spanish
   reads Spanish, any Portuguese reads Portuguese (Brazil), and Chinese for Taiwan,
   Hong Kong, Macau or the Traditional script reads Traditional Chinese, otherwise Simplified;
4. English.

## Numbers and dates

Numbers, Solari amounts, percentages and dates follow the chosen language everywhere (roadmap #178, 2.1.1). German
reads `1.234.567` and `17. Dez. 2026, 08:05`, French `1 234 567` and `17 déc. 2026`, Japanese `2026年12月17日`. Before this,
most pages printed American formats whatever language was chosen, and some followed the browser instead.

Absolute times are shown in your own time zone. The server cannot know it, so the first render prints a fixed UTC form
(`2026-12-17 08:05 UTC`) and the browser switches to your language and local time straight after; hovering a time
always shows both. The fixed form is used because browsers and the server carry different date patterns for several
languages (Firefox writes German hours as `08:05:09`, the server `8:05:09`), and any difference there makes the page
redraw. Text that leaves the
dashboard, such as Discord announcements, audit records and the English-only legal pages, keeps its fixed format.

`POST /api/v2/language` takes `{ "locale": "<code>" }` with a code from `LOCALES` (such as `en`, `ja` or `pt-BR`), sets the cookie and, when signed in, stores the choice
in Redis (`arrakis:locale:v1`, one field per account). It works signed out (cookie only), checks the request origin and
allows 20 changes a minute.

## The bot's `/language` (#115)

The Discord bot's `/language` command reads and changes the same account choice, keyed by the member's Discord id, so
a member does not need to have signed in to the dashboard first. Picking **Automatic** in Discord removes the account
choice: the bot follows the member's Discord language again, and the dashboard falls back to the browser cookie and
`Accept-Language`.

- `POST /api/v1/bot/language` (bot token) takes `{ "userId", "action": "status" | "set" | "clear", "locale"? }`, with
  `locale` only on `set`. It answers `{ "status": "ok", "locale": <code or null>, "url" }`, `{ "status": "unavailable" }`
  when Redis is missing or fails, or 429 `limited`. Limits: 120 requests a minute for the bot, 10 a minute per member.
  Each change is audited as `language.account_changed` with `source: "discord"` (no other personal data).
- `GET /api/v1/bot/languages` answers every stored choice as `{ "status": "ok", "complete", "locales": { "<discord id>": "<code>" } }`.
  The bot reads it every five minutes on every shard, because it has to pick a reply's language without waiting on a
  request. The list is read with `HSCAN` (1,000 fields a step) so a large hash never blocks Redis, and stops at 50,000
  entries (`complete: false`).

A signed-in page reads the account choice on every request, one `HGET`, so a change made in Discord shows on the next
page load. If saving from the footer picker fails while an older account choice exists, that older choice still wins
until the next successful save; the picker's response says `account: false` in that case.

## Suggest a better translation (#218)

Members who read the dashboard in another language can suggest better wording for any page text. The footer shows
**Suggest a better translation** on every page that is not in English; it opens `/translations` (signed-in members).

- **Members** pick a language, search for the English text or the translation they saw (two letters or more, 20
  results), and send better wording with an optional note for the reviewer. Their own suggestions are listed with
  their status: waiting for review, accepted or not used.
- **Administrators** (fresh administrator tier) see every suggestion on the same page. Accept, Do not use and Remove
  need the staff step-up and are audited as `translations.suggestion_<decision>`. **Download accepted suggestions**
  saves `translation-suggestions.json`, which holds only the accepted suggestions' language, English text, the
  translation the member saw and the new wording; no account ids or names.
- **Shipping** is a normal code change: run `npm run translations:apply -- translation-suggestions.json` (add
  `--dry-run` to see the outcome first), review the diff and commit it. German and French are written into their
  `[en, de, fr]` row in `src/lib/i18n/phrases.ts` or `page-phrases.ts` (then formatted with Prettier), other
  languages into `catalogs/<code>.json`. A suggestion is applied only while the catalog still holds the wording the
  member saw; otherwise it is reported as `stale` and left for a person to merge. Running the same file again changes
  nothing. Remove accepted suggestions on the review page once they are in a release. The running dashboard never
  rewrites its own catalog.

Rules kept by the server (`features/translations/`):

| Rule                           | Value                                                                                                           |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| English text                   | must be a phrase the catalog has; the "current" translation is read from the bundled catalog, never the request |
| Unchanged wording              | refused                                                                                                         |
| One pending suggestion         | per member, language and text                                                                                   |
| Pending suggestions per member | 20                                                                                                              |
| Suggestions kept in all        | 500                                                                                                             |
| Rejected suggestions kept      | 30 days after the decision                                                                                      |
| Suggestion / note length       | 600 / 300 characters                                                                                            |
| Requests per member per minute | 30 searches, 60 list reads, 10 new suggestions; reviewers 30                                                    |

Storage: one no-expiry Redis hash `arrakis:{translation-suggestions}:records` (id to JSON record). Every change is one
Lua script, so limits, duplicate checks and the reviewer's revision check hold across dashboard processes. Damaged
records are left out of the list. Suggester account ids stay on the server; views carry only the display name.

## For developers

- `src/lib/i18n/locales.ts`: supported languages and resolution.
- `src/lib/i18n/messages.ts`: shell strings. English defines every key and the type checker requires the German and
  French catalogs to translate each one.
- `src/lib/i18n/navigation.ts`: German and French navigation text by item id. A test fails if an id no longer exists in
  `nav-config.ts`.
- `src/lib/i18n/catalogs/<code>.json`: every other language, as `{ messages, navigation, phrases }` keyed by message
  key, navigation id and English text. `src/lib/i18n/catalog.ts` reads them on the server; the root layout hands only
  the reader's language to the browser through `LocaleProvider`, so other languages never ship to the client.
- `src/lib/i18n/format.ts`: `formatNumberIn`, `formatIntegerIn`, `formatDecimalIn`, `formatPercentIn`,
  `formatSolariIn`, `formatDateTimeIn` and `formatRelativeIn` format for the chosen language.
- Numbers and dates on pages (#178) go through one set of formatters (`src/lib/i18n/formatters.ts`):
  - client components: `const fmt = useFormat()` from `src/lib/i18n/use-format.ts`, then `fmt.integer(n)`,
    `fmt.solari(n)`, `fmt.percent(f)`, `fmt.dateTime(at)`, `fmt.date(at)`, `fmt.time(at)` or `fmt.relative(at)`.
    Times print the fixed `formatStableUtc` form (`2026-12-17 08:05 UTC`) on the server and the first render, then the reader's language and zone, so hydration always matches whatever date patterns the browser ships;
  - async server components: `const fmt = await serverFormat()` from `src/lib/i18n/server-format.ts` (cached per
    request). Synchronous server components that are also rendered in unit tests take a `locale` prop and call
    `formatters(locale)`;
  - a server component that needs a local time renders `<LocalTime>`; one that only needs a localized whole number
    can render `<FormattedInteger>` from `src/components/ui/formatted-number.tsx`;
  - module helpers that format take a `locale` (or `fmt`) argument instead of assuming English; the older
    `formatNumber`, `formatCount` and friends in `src/lib/format.ts` remain English for Discord text and logs.
- `tests/architecture/local-formats.test.ts` fails when a `.tsx` file calls `toLocaleString()` with no or an English
  locale, or builds an `Intl` formatter for `undefined` or `'en-US'`. `tests/browser/local-formats.spec.ts` opens every
  member page in German and fails on any hydration error.
- Client components read the language with `useLocale()`, strings with `useT()` and navigation text with
  `useNavigationText()` from `src/lib/i18n/context.tsx`; server components call `translate(locale, key)` from
  `catalog.ts`.
- `src/lib/i18n/phrases.ts`: page text keyed by its English wording, as `[en, de, fr]` rows. `PageHeader`, `Notice`
  and `StatePanel` translate through it automatically; other client code uses `usePhrase()` or `<Phrase>`, server
  code `translatePhrase(locale, text)`. Text without a row stays English. A test fails if a fixed `PageHeader` string
  or home page string has no row.
- Staff pages (#140): async server pages use `const trPhrase = await serverPhrase()` (`server-format.ts`, cached per
  request) for attributes such as `aria-label`; the synchronous dashboard views (`features/staff/components/*-dashboard.tsx`,
  `discord-feed.tsx`, `staff-activity-panel.tsx`) take the `locale` their page passes and use
  `translatePhrase(locale, text)`. `Panel` ids come from `panelId(title)`, which adds a hash for titles without ASCII
  letters so translated headings keep distinct ids. The test "keeps every staff page heading, button and label in the
  catalog" in `tests/unit/i18n/phrases.test.ts` walks every staff `page.tsx` and the feature components it imports and
  fails on untranslated heading, button, table header, label, option or link text, untranslated `title`, `label`,
  `tier`, `aria-label`, `placeholder` or `caption` attributes, `Notice`/`PageHeader` titles without a row, and
  `title`/`label` object values (tool cards, stat tiles, tabs) without a row.

New text needs a translation in every language: `tests/unit/i18n/catalogs.test.ts` fails when any language's
catalog misses a message, navigation item or page phrase, or keeps one that is gone. To add a language, add it to
`LOCALES` (`LOCALE_NAMES` and `INTL_TAGS` already name every Discord language), then add a complete
`catalogs/<code>.json` and list it in `catalogs/index.ts`.
