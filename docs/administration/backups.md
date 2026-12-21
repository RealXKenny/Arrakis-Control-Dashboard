# Backups and restore

Two independent systems hold data. Back up both.

| System                  | Holds                                                           | Backed up by                                                  |
| ----------------------- | --------------------------------------------------------------- | ------------------------------------------------------------- |
| Redis (dashboard)       | Sessions, accounts, guild data, marketplace, audit copy         | Scheduled dashboard backups and/or your Redis tooling (below) |
| RedBlink Dune Docker    | Game database, `.env`, `runtime/generated/`, `runtime/secrets/` | Upstream database and **system backups**                      |
| Dashboard configuration | `.env` / panel variables                                        | You: keep them in a secret store, not in Git                  |

The dashboard's own Redis backups are optional (below), and it does not drive the RedBlink backups beyond the Console operations
need a recent sign-in).

## Scheduled dashboard backups

Set `REDIS_BACKUP_DIR` (for example `backups/redis`; relative paths start in the app folder, which is `/home/container`
on Pterodactyl) and the dashboard writes a backup every `REDIS_BACKUP_INTERVAL_HOURS` hours (default 24), keeping the
newest `REDIS_BACKUP_RETENTION` (default 14). A leased background job checks every 15 minutes, so only one instance
backs up at a time; after a failure it retries at most hourly. Works on a single Redis and on a Cluster (every master is
scanned).

Each backup is `arrakis-redis-<UTC time>.ndjson.gz` (mode 600, directory 700) with a `.json` manifest holding its
SHA-256, size and key count. Every key is saved with Redis `DUMP` and its remaining time to live. Short-lived or
sensitive state is **not** saved: sessions, rate-limit counters, caches, worker leases, admin step-up and one-time-code
markers, locks and the avatar cache. Account records (including password hashes), guild data, recruitment
applications, seasons, the marketplace, casino wallets and the audit copy are saved, so treat the files as secrets:
copy them off the host and encrypt them there.

Administrators see the schedule, the last success or failure and the files on disk at `/admin/backups`. Each run is
also in the [health overview](monitoring.md#health-overview) as the `redis-backup` job and in the audit log as
`backup.redis_written` / `backup.redis_failed`.

### Restore check and the status card

Right after each scheduled backup is written, the job runs a **restore check** (#120) on it, which writes nothing:

1. The file's SHA-256 and size are compared with its manifest, as a restore does.
2. The header and every entry are read to the end, and the number of keys must match the manifest.
3. Each saved key's `DUMP` payload has its CRC-64 recomputed. This is the same check Redis's `RESTORE` makes before it loads a key, so a passed check means every key in the file is undamaged and would load.

The check does not load the keys into a Redis. It records the highest RDB version in the file: a Redis at least that new can load it. That is the same major version or newer, as for any restore. A failed check keeps the backup, logs a warning and writes `backup.redis_restore_check_failed` to the audit log; the next run writes a new backup and checks it again.

The Service status page (`/status`) shows a **Dashboard data backups** card to staff who can open `/admin/backups` (administrators by default; an owner can change that page's tier). It shows when the newest backup was written, its size and key count, the backup interval and the restore check result. It warns when:

- no backup has been written yet,
- the newest backup is older than `REDIS_BACKUP_INTERVAL_HOURS` plus one hour,
- the last attempt failed, or
- the newest backup's restore check failed.

Everyone else does not see the card at all.

### Manual backup, verify and restore

```bash
npm run redis:backup -- create                      # write one now (into REDIS_BACKUP_DIR, or name a directory)
npm run redis:backup -- list
npm run redis:backup -- verify backups/redis/arrakis-redis-20261201T030000Z.ndjson.gz
npm run redis:backup -- restore backups/redis/arrakis-redis-20261201T030000Z.ndjson.gz           # dry run
npm run redis:backup -- restore backups/redis/arrakis-redis-20261201T030000Z.ndjson.gz --apply   # add missing keys
npm run redis:backup -- restore <file> --apply --replace                                          # overwrite too
```

Restore always checks the checksum and size against the manifest first and refuses a changed file. The dry run reports
how many keys the backup holds and how many already exist. `--apply` writes only missing keys; add `--replace` to
overwrite existing ones (stop the dashboard first). Restoring never brings back sessions, so everyone signs in again.
`DUMP` payloads restore into the same or a newer Redis major version.

On Pterodactyl, open the server console's file manager or SFTP to copy files from `backups/redis`, and run the
commands from the panel's console with the server stopped (or a one-off shell in the container).

## Redis

- Enable persistence on the server (AOF and/or RDB) and copy snapshots off the host regularly. These are standard Redis procedures
  (`redis-cli --rdb`, copying the RDB/AOF files, or your platform's snapshot tool).
- On a Cluster, back up **every master**; the data is spread across shards.
- Before any release that changes data layout, before running `npm run redis:rekey` or `npm run marketplace:rekey`, and before
  changing secrets, take a fresh snapshot and keep it until the change is accepted.
- Encrypt backups and restrict access: they contain session records, account password hashes and guild data.

### Restore

1. Stop the dashboard.
2. Restore the snapshot into an empty Redis (or the same instance after stopping writes) with your platform's procedure.
3. Start the dashboard. Members created after the snapshot sign in again; guild applications and listings after it are lost.
4. Verify with the [post-deployment checks](../deployment/deployment-checklist.md#3-postdeployment).

## Marketplace re-key backup

`npm run marketplace:rekey -- --apply --backup <file>` writes the listing documents it is about to change **before** the first write.
Keep that file private (it holds listing data) and use `--rollback <file>` to undo ([migration](../deployment/migration.md)). It does not replace a Redis backup.

## RedBlink (upstream)

RedBlink documents database backups, **encrypted system backups** (database plus `.env`, `runtime/generated/`, `runtime/secrets/`; one
GPG AES-256 archive with no recovery without its passphrase) and base backups from the in-game pick-up mechanic. Restores to a different
Battlegroup ID require choosing _Adopt Backup ID_ or _Keep Current ID_. Follow the upstream guide
([database-backups](https://github.com/Red-Blink/dune-awakening-selfhost-docker/blob/main/docs/console/database-backups.md)). After restoring
a Console, re-create or re-check the API keys and adapter token the dashboard uses.

## Restore tests

Test restores on a separate Redis and a staging dashboard at least once before you depend on a backup.
