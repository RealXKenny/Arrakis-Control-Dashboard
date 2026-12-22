# PvP hot spots and explorers

Two pages read the game server's own database, because the Console API does not offer this data:

- **PvP → Hot spots**: the places where players have defeated each other most. No names or exact positions are shown.
- **Playtime → Explorers**: characters ranked by the map areas they have discovered.

Both are off until `GAME_DATABASE_URL` is set, and refresh every five minutes.

## Set up the read-only login

On the game server, as the database administrator:

```sql
CREATE ROLE arrakis_readonly LOGIN;
\password arrakis_readonly
ALTER ROLE arrakis_readonly SET default_transaction_read_only = on;
GRANT USAGE ON SCHEMA dune TO arrakis_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA dune TO arrakis_readonly;
```

The dashboard must reach the database over a private network or an SSH tunnel. Never open the database port to the
internet.
