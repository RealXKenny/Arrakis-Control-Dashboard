# Base backups

`/base-backups` (Base Info tab) turns a base download into a base backup that players place with the game's own base backup tool, as an alternative to a Solido blueprint.

## Files

- **Base download** (reconstruction): the Console's **Download base** file, `<owner>_base_<id>.json` (`GET /api/bases/:id/export`). It holds the totem position plus each building piece and placeable as a type and an offset.
- **Base backup**: the Console's `dune-base-backup` format (`GET /api/base-backups/:id/export`, `GET /api/bases/:id/export-backup`, `POST /api/base-backups/import`).

## How it works

`features/base-backups/converter/` is a pure converter adapted from Kenny's dune-base-recon-converter tool. A base download carries no actor classes, components, inventories or permissions, so each piece and placeable type is copied from a **template library** learned from real backups of this server. The seed library (`converter/templates.json`, 61 placeable and 57 piece types) ships with the dashboard; the learned library is one Redis key (`arrakis:base-backups:library:v1`); without Redis the seed is used.

Members can also upload a real base backup (`…_base-backup_….json`). It is never imported as it is: `converter/from-backup.ts` reads only its layout (piece and placeable types, positions, rotations, the totem's facing and type, the land claim centre) and the base is rebuilt from the templates like a download, so storage boxes, cisterns and every other container are placed again **empty** and no item can be copied. The page strips the file to that layout in the browser before uploading (`backupLayout`), and the server reads it through the same strict reconstruction check.

## Automatic learning

`server/auto-learn.ts` keeps the library current without an administrator:

- **Schedule**: the leased `base-backups-learn` worker ticks every 2 minutes. Every `BASE_BACKUP_AUTO_LEARN_MINUTES` (30; `0` turns it off) a full run lists live bases (`GET /api/bases`, `base_id`) and picked-up bases (`GET /api/base-backups`) and exports (`GET /api/bases/:id/export-backup`, `GET /api/base-backups/:id/export`), 3.5 s apart, **every base never learned** (never tried first), then **every base learned more than 6 hours ago** (oldest first), so every base on the server is downloaded and learned from again every 6 hours. Each base is learned in its own library update as soon as its export arrives, so a run cut short keeps what it learned. Each export may take 5 minutes (the Console allows each of its ~20 export statements `ADMIN_BASE_BACKUP_STATEMENT_TIMEOUT_MS`, 120 s by default) and be up to 256 MiB; no new export starts after 6 minutes of a run. Due bases that a run had no time for are kept as `pending`, and the next tick carries on with them instead of waiting for the next full run. Between full runs each tick reads the newest 50 live bases (one `GET /api/bases`, `base_id` descending) and, when one was never learned or tried (a base just placed), exports the bases never learned. A base counts as learned only once the library saved it. Progress lives in `arrakis:base-backups:auto-learn:v2`.
- **Failures**: a base the Console would not export is recorded with its reason (missing scope, invalid key, no owner, not found, unsupported, rate limited, timeout, too large, unreachable, not a backup) and tried again after 6 hours (24 hours when it has no owner), so it never blocks the others. A missing scope or invalid key stops the run, since every other base would fail the same way. `/admin/base-backups` lists failures by reason, and **What the Console answered** shows the newest five with the Console's HTTP status, code and `error` text (also logged as `Base backup export failed for live:<id>: … (Console: HTTP 500: …)`). Check there first when a key with the right scopes still cannot export.
- **Unknown pieces**: a conversion that meets types the library lacks exports the base the file names (its `base_id`, at most once per base per ten minutes) and always tries once more against the freshly stored library, since an earlier try or the schedule may already have learned the pieces. When pieces are still unknown, the member is told whether the converter read their base and the pieces are not in it (the download is from another base, or the base changed since) or could not read it right now.
- **Game updates**: an import the Console refuses with `version_mismatch` learns from a live base (the member's own first) and, when that moved the game version, sends the import once more. The Console checks the version before writing anything, so this cannot import twice.

Only Console exports are learned from, never a member's upload. Only live exports move the game version forward; picked-up bases may be older builds and only add types. Every learner (schedule, conversion, administrator) writes under one Redis lock (`arrakis:base-backups:learn-lock:v1`) and reads the stored library fresh, so none drops another's new types. Administrators can still learn from one base or an uploaded backup at `/admin/base-backups`, which also shows the automatic learning progress.

- `POST /api/v2/base-backups/convert`: session, same origin, 10 per minute, 64 MiB body (a download or a backup layout; up to 50,000 pieces and 10,000 placeables). Returns the backup for download.
- `POST /api/v2/base-backups/import`: converts again on the server (a converted file is never accepted from the browser), resolves the fresh linked character and sends the backup to the Console's base backup import with that pawn as `player_id`. Three per member per UTC day; a reused request id returns the earlier result. Never retried, except once after a `version_mismatch` refusal once the new game version was learned; an unconfirmed import tells the member to check the base backup tool first. A rebuilt backup over 31 MiB is refused (the Console reads at most 32 MiB) and can still be downloaded.
- `POST /api/v1/bot/base-backups`: the bot's **Import Base** panel in Discord (Bearer `BOT_API_TOKEN`, 60 per minute for the bot). The bot names the member who used the panel (Discord user ID, the configured `DISCORD_GUILD_ID`, roles) and passes their uploaded download or backup with a request id; the dashboard runs exactly the import above for that member's own linked character (fresh link check, restricted members refused). The website and Discord share one set of limits per member: 5 attempts a minute, 3 imports per UTC day, and the same request id answers with the earlier result. The bot route turns Next's body parser off and reads the upload (64 MiB at most) only after the token passed. Contract: `tests/fixtures/bot-api/base-backups.json`.
- `GET /api/v2/base-backups/templates`: which types the converter knows.
- `GET|POST /api/v2/admin/base-backups`: administrator role, step-up for learning.

## Limits

A base download has no items, container names, damage, water or fuel, no totem facing and no original land-claim centre. The converter starts tanks empty, faces the totem like the first building piece and centres the claim on the totem. A type the library has not learned rejects the conversion and names the type.

The Console refuses a backup whose game version differs from the server (`version_mismatch`). The game version on converted files comes from the newest learned live export, which the schedule and the import retry above keep current.

## Console API key

Every Console call base backups make, and the action the Console checks for it:

| Call                               | Used for                                                        | Action                |
| ---------------------------------- | --------------------------------------------------------------- | --------------------- |
| `GET /api/bases`                   | live bases to learn from, game version refresh                  | `bases:read`          |
| `GET /api/base-backups`            | picked-up bases to learn from                                   | `bases:read`          |
| `GET /api/bases/:id/export-backup` | learning from a live base (schedule, member's base, admin page) | `bases:export-backup` |
| `GET /api/base-backups/:id/export` | learning from a picked-up base                                  | `bases:export-backup` |
| `POST /api/base-backups/import`    | sending a converted base to a member                            | `bases:import-backup` |

(`GET /api/health` before an import needs no key.) So the key needs exactly **`bases:read`, `bases:export-backup` and `bases:import-backup`**.

In the Console under **Settings › API keys**, edit the dashboard's key, set **Bases** to **Custom** and tick `bases:read`, `bases:export-backup` and `bases:import-backup` (keep anything else that is ticked). **Read+write is not enough**: no level ever includes the base-backup actions, so a key on Read or Read+write is refused with `403` on every export and import. A Custom list has no implicit floor either, so ticking only the two backup actions drops `bases:read` and the base lists (and the rest of the dashboard's base pages) stop working. Switching Read+write to Custom starts with every Read+write action ticked except the backup ones.

**Check the key** on `/admin/base-backups` (`GET /api/v2/admin/base-backups?check=key`) asks the Console about each action without exporting or importing anything: `bases:read` with a one-row base list, `bases:export-backup` with an export of backup id 0 and `bases:import-backup` with an import for `player_id` 0, both of which the Console refuses with `400` after it has accepted the key. A key-scope `403` ("This API key is not permitted to use this endpoint.") shows as missing; the Console's other `403` ("Your account does not have permission…") means it has no action for that route, i.e. the Console is too old.

The Console's `403` does not name the missing action, so the dashboard names it from the route (the table above); a `403` reply that does name one (`action`, `requiredAction`, `missing` or an action in the text) is shown as given. Failed exports on the admin page and in the log read `HTTP 403 (missing bases:export-backup): …`; a refused import is logged with the same setup sentence while the member only sees that imports are not allowed yet.
