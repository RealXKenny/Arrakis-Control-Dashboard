# Terms of Service and Privacy Policy

The dashboard serves the Arrakis Control **Terms of Service** at `/terms` and **Privacy Policy** at `/privacy-policy`. One pair of documents covers both the dashboard and the Discord bot. Both pages are public (no sign-in), so the bot's Discord application listing and anyone the bot sends there can read them, and every page footer links to them. The sign-in page also links both right under the Discord button (same tab, translated), so they can be read before signing in.

## Where the text lives

- `src/features/legal/documents.ts` holds both documents as plain data (sections of paragraphs and bullet lists) and the `LEGAL_UPDATED` date shown on the pages. Only `**lead-in**` bold markup is rendered; text is never interpreted as HTML.
- `src/features/legal/components/legal-document.tsx` renders a document with a contents list and section anchors (`/privacy-policy#retention`, for example).
- `src/app/terms/page.tsx` and `src/app/privacy-policy/page.tsx` are thin page entries outside the signed-in workspace.

The page chrome (title, Contents, Last updated, footer links) is translated; the legal text itself is English only.

## Contact and governing law

`LEGAL_CONTACT_EMAIL` (`support@crimson-skies.org`) is the contact on both pages, rendered as a mail link, with a Discord support ticket as the alternative. The Terms are governed by the laws of West Virginia, USA (Kenny, 2026-12-14).

## Keeping it true

Every statement describes what the code actually does. When a change in either repository starts storing, keeping or sending personal data in a new way (a new Redis record or Postgres table with user data, a new third-party request, a different retention period, a new opt-out), update the matching section in `documents.ts`, bump `LEGAL_UPDATED`, and mention it in the release notes. `tests/unit/legal/documents.test.ts` checks structure and that the promised controls are still named; `tests/browser/legal.spec.ts` opens both pages signed out and runs axe.

## Discord application listing

In the Discord Developer Portal, open the bot's application and, under **General Information**, set **Terms of Service URL** to `<APP_URL>/terms` and **Privacy Policy URL** to `<APP_URL>/privacy-policy`. The bot's `/info` card also links both pages when the bot's `DASHBOARD_URL` is set.
