# Translated release notes

The Changelog page (`/changelog`) shows these notes in each reader's dashboard language, and the bot's **Translate** button on changelog posts reads them through `/api/v2/changelog?lang=<language>`.

- One folder per dashboard language except English (`de`, `es`, `fr`, `it`, `ja`, `ko`, `pl`, `pt-BR`, `ru`, `tr`, `zh-CN`, `zh-TW`), each with `bot.md` and `dashboard.md`.
- Same format as `docs/changelog/bot.md` and `dashboard.md`: `## [x.y.z] - date`, `### Section`, `- item`.
- A release's translation is only used while it has the same sections, with the same number of items each, as the English notes. Add or remove an English item and that release falls back to the bot's AI model (or English) until its translations are updated.
- Keep code, setting names, commands, URLs and product names as they are. German uses "du", French uses "vous".
- Every release must be translated before it ships (#112). `npm run changelog:translations:check` (also run by `npm test` and by the release workflow before it tags) fails while any language is missing the current dashboard version from `CHANGELOG.md` or the newest bot version in `docs/changelog/bot.md`, or has a different shape. Older releases without a translation stay in English.
- Dashboard releases: add the `## [x.y.z] - date` section to every `dashboard.md` in the same pull request that bumps `package.json`.
- Bot releases: the bot's Dashboard Changelog Sync pull request stays red until each `bot.md` has the new version. Push the translations to its `sync/bot-changelog-<version>` branch, then re-run that workflow to merge it. Dashboards read translated bot notes from `main` the same way as the English ones (`BOT_CHANGELOG_LIVE`), so they appear within about five minutes of the merge.
- Run `node scripts/maintenance/check-release-translations.mjs bot 2.1.0` (or `dashboard`) to check one version.
