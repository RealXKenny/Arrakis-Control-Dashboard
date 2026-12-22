# Achievements

The **Achievements** page (`/achievements`, Personal → Profile) lists two kinds of milestones. Each one pays a one-time Solaris reward into the member's [player bank](bank.md), never to the game, so it can be collected while the character is online.

## Suggested goals

The page shows the next PvP and playtime milestone you are closest to, when a character is linked.

## Game milestones

| Id               | Name                      | Earned at       | Tier |
| ---------------- | ------------------------- | --------------- | ---- |
| `pvp-kills-1`    | First Blood               | 1 PvP kill      | 1    |
| `pvp-kills-10`   | Sand Hunter               | 10 PvP kills    | 2    |
| `pvp-kills-100`  | Desert Warlord            | 100 PvP kills   | 3    |
| `pvp-kills-1000` | Legend of the Deep Desert | 1,000 PvP kills | 4    |
| `playtime-10h`   | Settler                   | 10 hours        | 1    |
| `playtime-100h`  | Dune Walker               | 100 hours       | 2    |
| `playtime-500h`  | Sietch Elder              | 500 hours       | 3    |
| `playtime-1000h` | Child of Arrakis          | 1,000 hours     | 4    |

Progress comes from the running totals the `weekly-races` worker already records every five minutes (all-time PvP kills per controller id, total seconds played per actor id; see [weekly races](weekly-races.md)). Achievements read the newest recorded week and make no Console calls of their own. The member's linked character is checked freshly on every read and collect; ids never leave the server. Characters that already passed a milestone before this release can collect it straight away.

## Discord community achievements

The bot's existing leveling achievements (King of Spam, Voice of the Sietch, Path of the Kwisatz; Bronze, Silver and Gold are tiers 1, 2 and 3) are reported by the bot through `POST /api/v1/bot/achievements` whenever it unlocks one, with every achievement the member has unlocked so far. The dashboard records them under the member's Discord user id (the same id as their bank) and credits each unpaid reward straight away. A reward that cannot be paid then (bank closed, bank full) waits on the Achievements page. Ids the dashboard does not know are ignored; the id list in `features/achievements/model.ts` must match the bot's `modules/community/leveling/achievements.ts`. Only `DISCORD_GUILD_ID` is accepted and restricted members are refused, as for the bot's `/bank`.

## Rewards

`ACHIEVEMENT_TIER_REWARDS` (Pterodactyl: **Achievement Rewards**) holds the Solaris for tiers 1 to 4, default `10000,50000,250000,1000000`. `0` turns one tier off; empty turns every reward off while achievements still unlock. Collecting needs `BANK_ENABLED=true`.

- One claim marker per reward (`arrakis:achievements:claim:game:<id>:<character id>` or `…:discord:<id>:<user id>`, `SET NX`, never expires) binds it to the first account that collects it and locks the amount at that moment, so later changes to the setting never change a reward already started.
- The credit is the idempotent bank step `achievement:<scope>`: collecting again after an interruption never pays twice.
- A bank that would go over its Solaris limit refuses the credit and the reward stays collectable.
- Discord unlocks are kept in `arrakis:achievements:discord:<user id>`.
- Audit events: `bank.achievement_reward_paid`, `bank.achievement_reward_refused`, `bank.discord_achievements`.

## API

`GET /api/v2/achievements` (members, 20 per account per minute) and `POST /api/v2/achievements` with `{ "action": "claim", "id": "pvp-kills-1" }` (same origin, 10 per account per minute). The bot route answers `{ ok, apiVersion: "1", rewards: [{ id, state: "paid" | "waiting" | "none", amount }], url }`; see `tests/fixtures/bot-api/achievements.json`.
