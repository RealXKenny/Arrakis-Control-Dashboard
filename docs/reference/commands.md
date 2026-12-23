# Commands

## npm scripts (`package.json`)

| Command                                   | Purpose                                                                                                                                                                                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                                  | Install exactly the locked dependencies                                                                                                                                                                                               |
| `npm run demo`                            | [Demo Mode](../development/demo-mode.md): the dashboard with sample data and no real services                                                                                                                                         |
| `npm run dev`                             | Development server (`node scripts/server-launcher.mjs dev`)                                                                                                                                                                           |
| `npm run build`                           | Production build (`next build`)                                                                                                                                                                                                       |
| `npm start`                               | Production server (`node scripts/server-launcher.mjs start`)                                                                                                                                                                          |
| `npm run chat:bridge`                     | Standalone diagnostic consumer; never run beside the automatic worker                                                                                                                                                                 |
| `npm run chat:survey`                     | Guild and party chat survey: message shapes from `chat.intercept`, never text (`--minutes=`, `--out=`)                                                                                                                                |
| `npm run lint`                            | ESLint, zero warnings allowed                                                                                                                                                                                                         |
| `npm run typecheck`                       | `tsc --noEmit`                                                                                                                                                                                                                        |
| `npm test`                                | Vitest unit/API/architecture/deployment tests                                                                                                                                                                                         |
| `npm run test:watch`                      | Vitest watch mode                                                                                                                                                                                                                     |
| `npm run test:coverage`                   | Vitest with V8 coverage                                                                                                                                                                                                               |
| `npm run test:integration`                | Real-Redis suites (`TEST_REDIS_URL` or `TEST_REDIS_CLUSTER_NODES`)                                                                                                                                                                    |
| `npm run test:production`                 | Production smoke test (after build)                                                                                                                                                                                                   |
| `npm run test:browser`                    | Playwright (Chromium)                                                                                                                                                                                                                 |
| `npm run test:visual`                     | Visual checks (#118): the ten main pages on desktop and phone against `tests/browser/visual.spec.ts-snapshots/`; references are only comparable from the Visual Checks workflow, see [Visual checks](../development/visual-checks.md) |
| `npm run format` / `npm run format:check` | Prettier write / check on `src tests scripts`                                                                                                                                                                                         |
| `npm run docs:format:check`               | Check Prettier formatting for changed files under `docs/`                                                                                                                                                                             |
| `npm run ai:check`                        | Validate the shared `AGENTS.md` and repository structure                                                                                                                                                                              |
| `npm run env:migrate`                     | Migrate an existing `.env` to current variable names (also runs on dev/start)                                                                                                                                                         |
| `npm run docs:check`                      | Validate Markdown links and anchors                                                                                                                                                                                                   |
| `npm run docs:screenshots`                | Recapture the documentation screenshots from the production build into `docs/assets/screenshots/<version>/`                                                                                                                           |
| `npm run workflows:check`                 | Validate workflow and Dependabot YAML, pins, and the required CI gate                                                                                                                                                                 |
| `npm run changelog:bot:check`             | Check that `docs/changelog/bot.md` matches the bot's latest published GitHub release                                                                                                                                                  |
| `npm run changelog:translations:check`    | Check that the current dashboard release and newest bot release notes are translated into all twelve languages (#112)                                                                                                                 |
| `npm run updater:sync:check`              | Check that `scripts/deployment/updater/` and `tests/fixtures/bot-api/` are identical to the bot's `scripts/updater/` and `tests/fixtures/bot-api/` on `main` (or pass a bot checkout path after `--`)                                 |
| `npm run redis:rekey`                     | Rename legacy keys to hash-tagged names (`--apply` to write)                                                                                                                                                                          |
| `npm run marketplace:rekey`               | Marketplace owner-key migration (`--apply --backup <file>`, `--rollback <file>`)                                                                                                                                                      |
| `npm run redis:backup`                    | Redis backups: `create`, `list`, `verify <file>`, `restore <file>` (dry run; `--apply`, `--replace`)                                                                                                                                  |
| `npm run push:keys`                       | Prints a new VAPID key pair for device notifications (`WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY`)                                                                                                                                  |
| `npm run translations:apply`              | Writes accepted translation suggestions from the `/translations` download into the phrase catalog (`<file> [--dry-run]`, #218)                                                                                                        |
| `npm run translations:coverage`           | List page text that no language can translate yet                                                                                                                                                                                     |
| `npm run seasons:import`                  | Validate/import a season draft (dry run; `--apply --target <target>` to write)                                                                                                                                                        |

## Scripts that are not npm scripts

| Command                                                   | Purpose                                                          |
| --------------------------------------------------------- | ---------------------------------------------------------------- |
| `node scripts/deployment/build-pterodactyl-egg.mjs [out]` | Generate the Pterodactyl egg JSON (used by the release workflow) |
| `node scripts/maintenance/validate-ai-config.mjs`         | Validate the coding-agent configuration files                    |

## Useful checks

| Platform   | Command                                                                  | Expect                |
| ---------- | ------------------------------------------------------------------------ | --------------------- |
| bash       | `curl -sS -o /dev/null -w "%{http_code}\n" http://127.0.0.1:2008/`       | `200`                 |
| bash       | `redis-cli -u "$REDIS_URL" ping`                                         | `PONG`                |
| bash       | `sha256sum --check arrakis-control-dashboard-<version>.tar.gz.sha256`    | `OK`                  |
| PowerShell | `(Invoke-WebRequest http://127.0.0.1:2008/ -UseBasicParsing).StatusCode` | `200`                 |
| PowerShell | `(Get-FileHash <archive> -Algorithm SHA256).Hash`                        | matches the `.sha256` |

## RedBlink `dune` CLI (upstream, not part of this repository)

Documented in RedBlink's system overview: `dune status`, `dune ps`, `dune servers`, `dune ports`, `dune update` (`check`, `install`, `install-assets`, `fix-steamcmd`,
`auto enable|disable|status`), `dune self-update` (`check`, `list`, `install [latest|<tag>]`), `dune console reload`, `dune db backup-system` / `restore-system`.
Use upstream's documentation for flags and behaviour ([RedBlink integration](../integrations/redblink-dune-docker.md)).
