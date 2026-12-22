# Bounty board

The PvP leaderboard has a **Bounties** tab next to **All time** and **This week**. Members put Solaris on another player's character; whoever kills that character in PvP collects the Solaris into their own [player bank](bank.md). The Discord bot offers the same board with `/bounty board`, `/bounty post`, `/bounty cancel` and `/bounty collect` (bot 2.0.28).

## How a bounty works

1. **Posting.** The poster names a character and an amount (at least 1,000 Solaris). The amount is reserved in the poster's own bank as the hold `bounty:<id>` before the bounty shows on the board, so it cannot be withdrawn, traded or offered twice. A member may have five bounties running at once.
2. **The kill.** The leased `bounties` worker reads the Console's recorded combat history every minute (`GET /api/players/combat?leaderboardLimit=all&killsLimit=50`). The first PvP kill of the target after the bounty went up marks it **Kill recorded**, naming the killer. Storms, sandworms and falls are never in that history. A kill by the target or by the poster's own character never counts.
3. **Collecting.** The killer presses **Collect bounty** on the tab (or runs `/bounty collect`). Their freshly checked linked character must be the one that made the kill (by Console character id when the history reports it, else by name). The Solaris are credited to the killer's bank and the poster's hold is spent, as two idempotent bank steps, so nothing moves twice.
4. **Ending.** A bounty that nobody kills runs out after 7 days and goes back to the poster's bank. A recorded kill that is not collected within 24 hours goes back on the board for someone else. The poster can take an open bounty down (refunded) but not once a kill is recorded. Administrators can remove any bounty that has not paid yet (with the admin step-up). The poster gets a Discord DM when their bounty is collected, runs out or is taken down (`bounty` items in the bot reminders feed).

## Expiry and history (#127)

- Every bounty on the board says when it ends, both as time left and as a date and time.
- Bounties that nobody collects go back to the poster's bank automatically: the leased `bounties` worker refunds them after 7 days (no action from the poster).
- **Your bounties** lists only the poster's running bounties. **Bounty history** lists the finished ones (collected, ran out, taken down) in one list, newest first, with a filter for each and a count. Each row says when the bounty was posted and what happened: who collected it and when, or when the Solaris were refunded to the poster's bank. A bounty whose refund is still being made shows "Refund on its way to your bank" and sorts first.
- Why a bounty ended (ran out, taken down by you, removed by staff, ended by the dashboard) is shown only to the poster and staff. The board answers each poster with up to 50 of their own bounties.
- `PublicBounty.endedAt` is the claim time for a collected bounty and the time of the final refund write (`updatedAt`) otherwise; `endReason` comes from the stored `endedBy`. The bot's `/api/v1/bot/bounties` answers leave both fields out, except `mine`, which only its poster receives.

## Anti-abuse rules (Kenny, 2026-12-12: strict automatic rules)

- Nobody collects their own bounty, and the target cannot collect a bounty on themselves.
- Nobody in the target's guild collects a bounty on them (shared roster index, `guildIdOfCharacter`). If guilds cannot be checked, the claim is refused for now and the kill keeps counting.
- Each hunter collects at most one kill of the same target per 24 hours. Several bounties on one target are all paid by the same kill.
- A refused claim puts the bounty back on the board and that kill is never matched again.
- Only characters with recorded PvP history can carry a bounty, and a name two such characters share cannot be targeted.
- Bounties are anonymous on the board; only the poster and administrators see who posted one.

These rules cannot detect alternate accounts in different guilds. Administrators can remove a suspicious bounty before it is collected.

## Storage and API

Every key shares the `{bounties}` hash tag: bounty records (revision compare-and-set, kept 90 days after they finish), the active set, each poster's list, recently collected bounties, the targets index the worker refreshes, hunters' cooldowns and poster notices. Console character ids stay on the server; pages and the bot see names only.

- `GET /api/v2/bounties` (board, the member's own bounties, recent payouts) and `GET /api/v2/bounties?q=<name>` (up to 10 target names), 60 per account per minute.
- `POST /api/v2/bounties` with `{ "action": "post", "targetName", "amount", "idempotencyKey" }`, `{ "action": "cancel", "id" }`, `{ "action": "claim", "id" }` (same origin, 10 per account per minute) or `{ "action": "remove", "id" }` (administrators, step-up).
- `POST /api/v1/bot/bounties` (bot token, `DISCORD_GUILD_ID` only, restricted members refused) with `view`, `mine`, `targets`, `post`, `cancel` or `collect` for the Discord member who ran the command. `mine` (3.0.1, `/bounty mine`) answers the member's own newest 15 bounties with `endedAt` and `endReason`, and how many there are in all.
- `GET /api/v1/bot/bounty-claims` (bot token, 30 per minute, no parameters) lists the bounties paid out in the last 24 hours, oldest first, for the bot's public "bounty claimed" posts (#73): `{ id, targetName, hunterName, amount, claimedAt }` per bounty, plus the board's `url`. It reads the same recently-collected list as the board (the newest 25), sends character names only and never the poster, and answers 503 `unavailable` without Redis. The bot posts each `id` once in its `BOUNTY_CLAIMS_CHANNEL_ID`.

Posting and collecting need the bank open (`BANK_ENABLED=true`); reading works while it is closed. Audit events: `bank.bounty.posted`, `bank.bounty.claimed`, `bank.bounty.claim_refused`, `bank.bounty.expired`, `bank.bounty.cancelled`.

Unverified against a live Console: whether `recentKills` rows carry `killerId`/`victimId`; without them kills are matched by character name.
