# Base backups

`/base-backups` (Base Info tab) turns a base download into a base backup that players place with the game's own base backup tool, as an alternative to a Solido blueprint.

## Files

- **Base download** (reconstruction): the Console's **Download base** file, `<owner>_base_<id>.json` (`GET /api/bases/:id/export`). It holds the totem position plus each building piece and placeable as a type and an offset.
- **Base backup**: the Console's `dune-base-backup` format (`GET /api/base-backups/:id/export`, `GET /api/bases/:id/export-backup`, `POST /api/base-backups/import`).

## How it works

`features/base-backups/converter/` is a pure converter adapted from Kenny's dune-base-recon-converter tool. A base download carries no actor classes, components, inventories or permissions, so each piece and placeable type is copied from a **template library** learned from real backups of this server. The seed library (`converter/templates.json`, 61 placeable and 57 piece types) ships with the dashboard; administrators extend it at `/admin/base-backups` from a live base (`export-backup`) or an uploaded backup. The learned library is one Redis key (`arrakis:base-backups:library:v1`); without Redis the seed is used.

- `POST /api/v2/base-backups/convert`: session, same origin, 10 per minute, 8 MiB body. Returns the backup for download.
- `POST /api/v2/base-backups/import`: converts again on the server (a converted file is never accepted from the browser), resolves the fresh linked character and sends the backup to the Console's base backup import with that pawn as `player_id`. Three per member per UTC day; a reused request id returns the earlier result. Never retried; an unconfirmed import tells the member to check the base backup tool first.
- `GET /api/v2/base-backups/templates`: which types the converter knows.
- `GET|POST /api/v2/admin/base-backups`: administrator role, step-up for learning.

Uploaded real backups are refused on the member page: they can hold items, and importing them would copy those items.

## Limits

A base download has no items, container names, damage, water or fuel, no totem facing and no original land-claim centre. The converter starts tanks empty, faces the totem like the first building piece and centres the claim on the totem. A type the library has not learned rejects the conversion and names the type.

The Console refuses a backup whose game version differs from the server (`version_mismatch`). The game version on converted files comes from the newest learned backup, so an administrator should learn from any live base after each game update.

The Console API key needs `bases:import-backup`, and `bases:export-backup` for learning from a live base.
