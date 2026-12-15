# Rule book

Since 2.0.43 administrators edit the community rules on **Admin → Rule book** (`/admin/rules`), and the Discord bot (2.0.32 and later) rebuilds its rules post from every saved version (#279, bot #196).

## Editing

- The rule book holds the introduction, the numbered sections (emoji, heading, an optional line under the heading and the rules), the enforcement steps, the list of offences that go straight to a permanent ban, the days until a warning stops counting, and the closing words. The bot keeps the layout, banner, footer and legal links.
- Until the first save the bot posts its own built-in rules, and the editor starts from a copy of them (`features/rule-book/default-book.ts`, taken from bot 2.0.31 `rulesCatalog.ts`). Nothing in Discord changes until an administrator saves.
- Text is Discord markdown: `**bold**`, `-# small text`, `<#channel id>` links. The bot posts with mentions turned off, so nobody is pinged.
- Staff cite rules by number ("rule 8.2" is the second rule of section 8). Add new rules at the end of a section and new sections at the end. The editor shows what changes in rule-number terms before saving, and asks for confirmation when a rule or section is removed or moved, because warnings that cite the old numbers would then point at different rules.
- Limits (`RULE_BOOK_LIMITS` in `features/rule-book/model.ts`): 20 sections of up to 25 rules, 800 characters a rule and 3,000 a section (so each section fits one Discord message), 8 enforcement steps, 12 zero-tolerance lines.

## Saving, history and change notices

- Saving needs the administrator step-up, checks the revision so two administrators can never overwrite each other (409 `RULE_BOOK_CONFLICT`), and is audited as `admin.rule_book_saved`.
- Every save keeps a version in the history (newest 30): who saved it, when, the rule numbers that changed and the full text. **Load into the editor** brings an older version back; saving it makes a new version.
- **Post a change notice in the Discord rules channel** attaches a short summary to the version. The bot posts it once under the rules post with the changed rule numbers and removes its previous notice. A save without it leaves the last notice as it was.
- After a save the dashboard queues a **rules panel** refresh for the bot when the bot reported that panel (`/admin/bot`), so the post changes within about 15 seconds; otherwise the bot's five-minute check picks it up.

Storage: `arrakis:{rule-book}:v1:current` (current version, JSON) and `arrakis:{rule-book}:v1:history` (list, newest first), written together by one Lua script. An unreadable saved record is reported as an error and never replaced by the built-in rules.

## The bot feed

`GET /api/v1/bot/rules` (Bearer `BOT_API_TOKEN`, 30 per minute, no parameters) answers `{ ok, apiVersion: "1", ruleBook, notice }`. `ruleBook` is `null` until the first save, otherwise `{ revision, updatedAt, introduction, sections, enforcement, closing }`. `notice` is `null` or `{ revision, summary, changes, createdAt }`. Who saved it never leaves the dashboard. Examples: `tests/fixtures/bot-api/rules.json`.
