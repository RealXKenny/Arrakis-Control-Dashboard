# Economy overview

The **Economy** page (`/admin/economy`, #148) shows administrators how much Solari characters hold in game, how much the dashboard added to and removed from the economy over the last 30 days, and where it came from and went. It is an administration page: the administrator tier by default, re-tierable by an owner like the other `/admin` pages ([staff](../administration/staff.md)). It is read-only and refreshes once a minute while open.

## What it shows

- **In circulation (in game)**: the sum of every character's balance on the [Solaris leaderboard](solaris-leaderboard.md) (banked Solari Credit, Solaris coins carried, and coins stored at owned bases), with the number of characters counted and when the board was read. Solari in bank vaults and casino wallets is not included; it shows up as movements below.
- **Added**, **Removed** and **Net change** over the last 30 days.
- **Last 30 days by kind**: how many movements and how much Solari for each kind below.
- **Daily totals (UTC)**: one row per UTC day, newest first, with the Solari added and removed, the net change and that day's latest circulation reading.

| Group    | Kind                              | Counted when                                                                                                               |
| -------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Source   | Weekly Solaris and dungeon prizes | A weekly prize is confirmed paid in game, or an administrator settles an unconfirmed one as paid (on the day it was sent). |
| Source   | Weekly race prizes                | The PvP or playtime race prize is credited to the winner's bank.                                                           |
| Source   | Login streak rewards              | A streak day's reward is credited to the bank.                                                                             |
| Source   | Achievement rewards               | An achievement reward is credited to the bank.                                                                             |
| Source   | Event attendance rewards          | An event attendance reward is credited to the bank.                                                                        |
| Source   | Casino payouts                    | A casino round settles with a payout (what the round credited).                                                            |
| Source   | Casino weekly jackpots            | A week's casino jackpot is credited to the winner's bank (#126).                                                           |
| Sink     | Casino stakes                     | A casino round settles (the stake it held, win or lose).                                                                   |
| Movement | Bank deposits and withdrawals     | A Solari bank transfer completes.                                                                                          |
| Movement | Casino deposits and withdrawals   | Solari arrives in a casino wallet, or a casino withdrawal is finished.                                                     |
| Movement | Bounties paid to hunters          | A hunter collects a bounty (Solari from the poster's bank to the hunter's).                                                |

Sources minus sinks is the net change. Movements only change where Solari is (game, bank, casino, another player) and are never counted as added or removed. Casino stakes and payouts are listed separately rather than netted per round, so both can be checked against the casino ledger entry by entry; a round that paid nothing counts its stake only.

Ko-fi payments are real money and never give Solari, so they are not part of these figures; see [Ko-fi donations](kofi-donations.md). There are no fees in the dashboard's economy today.

## How the figures are kept

Each movement is counted where the dashboard's own record says it happened for the first time, so the figures match the bank and casino records and are never counted twice:

- Bank credits carry their kind (`flow`) and are counted by the vault store only when the vault step is applied now. A step that was already applied answers `SEEN` from the vault script and is not counted again.
- Casino movements are counted from each ledger entry the wallet script writes; a replayed operation is not counted.
- Bank transfers and bounties are counted from the same completion events as the bot's weekly recap, which are written once, after the transfer's compare-and-set to completed.
- Weekly prizes are counted when the prize is marked claimed, which happens once per prize.

Counts live in one Redis hash per UTC day, `arrakis:economy:v1:day:<YYYY-MM-DD>` (`<kind>:n` and `<kind>:sum` fields, plus `circulation`, `circulationPlayers` and `circulationAt`), kept 40 days. Counting never throws: if Redis cannot be written, the payment still goes through and the overview reads low for that movement. A dashboard process that stops between a payment and its count also loses that one count. The overview can therefore under-count, never over-count.

The leased `economy-circulation` [background worker](../architecture/background-workers.md) runs every ten minutes and records the Solaris board total from the reading the Solaris crawl already stored. It never starts a crawl and never contacts the Console. An older reading never replaces a newer one on the same day.

## Limits

- History starts when this release is deployed; earlier days show zeros.
- Days are UTC days.
- The page answers "could not be read" instead of zeros when Redis is unavailable.
