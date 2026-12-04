# Translated release notes

The bot's **Translate** button on changelog posts reads these files through `/api/v2/changelog?lang=<language>`.

- One folder per dashboard language except English (`de`, `es`, `fr`, `it`, `ja`, `ko`, `pl`, `pt-BR`, `ru`, `tr`, `zh-CN`, `zh-TW`), each with `bot.md` and `dashboard.md`.
- Same format as `docs/changelog/bot.md` and `dashboard.md`: `## [x.y.z] - date`, `### Section`, `- item`.
- A release's translation is only used while it has the same sections, with the same number of items each, as the English notes. Add or remove an English item and that release falls back to the bot's AI model (or English) until its translations are updated.
- Keep code, setting names, commands, URLs and product names as they are. German uses "du", French uses "vous".
- Releases without a translation are fine; translate new releases once their notes are final.
