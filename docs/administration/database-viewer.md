# Database viewer

Owners get a read-only **Database** page under Owner (`/owner/database`) with two tabs: the dashboard's own Redis and
the Discord bot's PostgreSQL. Nothing on the page writes, renames or deletes data.

## Who can use it

- Owners only (`OWNER_DISCORD_USER_IDS` or an `OWNER_DISCORD_ROLE_IDS` role, checked fresh with Discord on every
  request). Administrators, moderators and grants never see it.
- Listing keys and tables needs only the owner tier. Opening a Redis value or a page of PostgreSQL rows also needs the
  admin step-up (an authenticator code, or a sign-in within the last 15 minutes), like every other sensitive staff
  action.
- Each opened value is written to the audit log as `owner.database_redis_key` (the key name) and each page of rows as
  `owner.database_postgres_rows` (the table name and whether a filter was used). The data itself is never logged.

## Downloading as CSV

**Download CSV** saves what is on screen as a `.csv` file: the open Redis value (one row per entry, or the string), or
the page of PostgreSQL rows shown (the same rows, columns and order, not the whole table). The download asks for the
same admin step-up as viewing, checked again when you press it, and is written to the audit log as
`owner.database_redis_csv` (the key name) or `owner.database_postgres_csv` (the table name, row count and offset).
Hidden values stay `[hidden]` in the file, and a hidden PostgreSQL column is written as `[hidden]` even if a cell held
something else. NULL is an empty cell. Cells that a spreadsheet would run as a formula (starting with `=`, `+`, `-`,
`@`) get a leading apostrophe. A PostgreSQL download reads the answer the bot already sent, so it works for the ten
minutes that answer is kept; after that, show the rows again.

## Redis (dashboard)

- The summary shows the key count (every master on a Cluster), memory in use, Redis version and uptime.
- **Memory** (#158) shows the last minute's reading against the limit (Redis' `maxmemory`, or the machine's memory when
  Redis has no limit) and a warning while the 80% memory alert is on. **Growth this week** names the five key groups
  that grew the most since the snapshot seven days earlier (a key group is the key with its ids replaced by `*`, for
  example `arrakis:bank:*:vault`), with their size now, a week ago and their key counts. The first report appears seven
  days after the first daily snapshot. See [service monitoring](../features/service-monitoring.md#redis-memory-alerts-158).
- Search keys with a glob pattern (`*` matches anything, for example `arrakis:{staff}:*`). The list uses `SCAN`, never
  `KEYS`, so it is safe on a busy server; **Load more** continues the scan.
- Pick a key to see its type, expiry and value: strings up to 64 KB (JSON is pretty-printed), and the first 200 entries
  of a hash, list, set, sorted set or stream.
- Secrets stay hidden. Sessions, two-step and step-up state, poker sign-in tokens, push subscriptions and cached avatar
  images show no value at all, and any JSON or hash field whose name looks like a credential (password, secret, token,
  hash, TOTP, recovery, refresh, private, API key, owner key) reads `[hidden]`.

## PostgreSQL (bot)

The dashboard never connects to the bot's database and the bot has no HTTP listener. Instead:

1. The page queues the request in Redis (`arrakis:database:v1:*`, kept ten minutes, at most 20 waiting).
2. One shard of the bot asks `POST /api/v1/bot/database` for waiting requests every 15 seconds, and every 2 seconds
   while an owner has the PostgreSQL tab open.
3. The bot runs the request against its own database inside a read-only transaction with a 5-second statement timeout
   and posts the answer back on its next check. Only the owner who asked can read the answer.

What you can do:

- See every table with its estimated row count and columns.
- Page through a table 25, 50 or 100 rows at a time, sorted by any column, optionally filtered to rows where one column
  contains some text.
- Columns whose name looks like a credential (password, secret, token, API key, private key, credential) read
  `[hidden]`. Long text is cut at 4,000 characters and binary values show their size only.

There is no free-form SQL. Table and column names must be plain identifiers and are checked against the bot's own
catalog before a query runs.

If the badge says **Bot not answering**, the bot is offline, older than 2.0.31, has no `DATABASE_URL`, or is missing
`DASHBOARD_URL` or `DASHBOARD_API_TOKEN`. The bot's side is described in its `guides/database-viewer.md`.
