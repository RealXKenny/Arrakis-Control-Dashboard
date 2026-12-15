# Server config

`/server-config` (under **Server**) shows the game server's settings as members may see them, read live from the
Console's settings editor: the same values its Settings page shows.

- **Server** (`UserEngine.ini`, the whole battlegroup: sandworms, storms, multipliers) and **Gameplay**
  (`UserGame.ini`: building, durability, guilds, Coriolis). Each setting shows its value, the default, and a mark
  when it was changed from the default. Settings are grouped into category cards, each counting its changed settings.
- **Client files:** what players put in their own `Game.ini` and `Engine.ini` to match the server, as the Console
  generates them.

Secrets never leave the server: passwords, tokens, keys, webhooks, addresses and ports are dropped by name before
anything is cached or shown (`isSecretSetting` in `src/features/server-config/model.ts`). The reading holds no player
data, so it is shared by every viewer and refreshed every two minutes. When one Console read fails, that part shows as
unavailable while the rest still shows.
