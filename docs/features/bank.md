# Player bank

Members store Solaris and items from their own game character in a private vault on the dashboard, and take them back
later. The page is **Assets → Bank** (`/bank`). The bank is **closed by default**: the server refuses every deposit and
withdrawal unless `BANK_ENABLED=true`. Reading the bank always works, so nothing already stored is ever hidden.

## What can be stored

- **Solaris** (Solari Credit, currency `0`). This is the same currency the Solaris Exchange moves, but the bank keeps its
  own balance: Solaris in the bank is not in the casino wallet, and the other way round.
- **Items from the backpack** (inventory type `0`). Worn gear, the loadout and schematics stay where they are; unequip
  gear first.
  - Stackable items (no wear, no augments) of the same template and grade share one lot, and part of a stack can be
    deposited or withdrawn.
  - Gear (anything with durability or augments) is kept piece by piece, with its grade, current and maximum
    durability and augments as the Console reported them at deposit.
  - Gear is refused when its inventory row does not say which augments it carries, or when its augments have
    different grades, because the Console's grant gives every augment one grade and the bank could not give it back
    exactly.
- One account holds at most 200 lots (`MAX_LOTS`). An item deposit that would need a new lot in a full bank is refused
  before anything is taken from the character.
- A gear lot id (`g:<hash>`) is derived from the owner and the transfer, so it is unique across every vault: gear keeps
  its lot id when it moves in a trade or through the guild bank, and the vault script refuses (`LOT_TAKEN`) to merge a
  second piece into an existing gear lot.

## How a transfer works

Everything comes from the verified session and a fresh linked-character check; the request names only an amount, an
inventory row or a bank lot. What an item **is** is read from the Console at deposit time, never from the request.

The character must be **offline**. The Console writes Solaris and items to the database, and the game loads them when
the player next joins; a live session could overwrite the change and destroy or duplicate it. Anything other than a
clear `Offline` counts as online.

| Step                | Console call                                                                                                  | Counts as done when                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deposit Solaris     | `POST /api/players/{id}/add-currency` with `-amount`                                                          | the reply shows the player offline and exactly the expected balance (the Solaris Exchange's checks)                                                 |
| Withdraw Solaris    | `POST /api/players/{id}/add-currency` with `+amount`                                                          | the same                                                                                                                                            |
| Deposit a whole row | `DELETE /api/players/{id}/inventory/{row}`                                                                    | a fresh inventory read no longer has the row                                                                                                        |
| Deposit part        | `PATCH /api/players/{id}/inventory/{row}` with `values.stack_size`                                            | a fresh read shows exactly the units left                                                                                                           |
| Withdraw an item    | `POST /api/players/{id}/give-item-id` with template, grade and augments; then `PATCH` of `current_durability` | the grant receipt proves it (the advent and season checks), or a fresh read shows the units of that template and grade grew by exactly the quantity |

Rules, the same as Solaris Exchange transfers:

1. Each transfer is one Redis record. Its state is advanced with compare-and-set **before** the Console is called, so
   concurrent requests cannot both send it.
2. Only an explicit Console refusal (HTTP 400, 401, 403, 404, 409, 422) with nothing changed counts as "nothing
   happened". Timeouts, network errors, 5xx and replies that do not prove the change are **uncertain**: the transfer
   waits for an administrator and is **never resent**.
3. A withdrawal's Solaris or items stay reserved in the vault until it completes or provably fails.
4. After a confirmed grant, gear gets its stored durability back. If that edit cannot be confirmed, or the game gave the
   new piece a different maximum durability, the withdrawal still completes and the transfer keeps a note
   (`restoreNote`) that the member and administrators can see.

States are `created`, `debit_sent` (deposit sent), `credit_sent` (withdrawal sent), `game_applied`,
`needs_reconciliation`, `completed` and `failed`. A sweep (at most once a minute, started by page reads) finishes
`game_applied` transfers, parks ones interrupted mid-send and resumes ones that never sent anything, but only after the
Console says that character is `Offline` again (`GET /api/players/{id}`); otherwise it waits for a later sweep.

## Resolving stuck transfers

Administrators settle bank transfers on **/admin/transfers**, under the Solaris Exchange transfers, after checking the
character in the Console: **Mark completed** when the character's Solaris or items did change (a deposit is credited to
the bank; a withdrawal's reservation is spent), **Mark failed** when nothing changed (a withdrawal's reservation returns
to the bank). A reason and an administrator step-up are required, nothing is sent to the Console, and the change is
compare-and-set from the state that was reviewed. Resolutions are audited as `bank.<kind>.resolved`.

## Trades between players

Two members can swap Solaris and items that are **already in their banks** (`/bank`, **Trade with another player**).
A trade never calls the Console: it moves things between the two vaults in Redis, so nobody has to log out, and there is
no uncertain game reply to reconcile. Getting things into and out of the bank is still an ordinary deposit or
withdrawal, with all the offline and never-resend rules above.

1. **Propose.** The proposer picks Solaris and up to 10 lots from their own bank (gear one whole piece at a time). What
   each item is comes from the proposer's vault record, never the request. The side is **reserved** in the proposer's
   vault (the same holds as withdrawals) and the trade gets a one-time eight-character code. A member may have at most
   10 unfinished trades.
2. **Answer.** The other member enters the code, sees exactly what the proposer gives (it cannot change once open), and
   picks what they give back from their own bank. Their side is reserved in their vault. Answering is their
   confirmation. Only one member can answer a trade.
3. **Accept.** The proposer sees both sides and accepts the revision they reviewed; any change in between is refused.
   Then both sides move: each line is credited to the receiver and the giver's reservation is spent, every step keyed
   `t:<trade>:<side>:<step>:<line>` and applied once.

Either member can back out until the proposer accepts (the proposer while the trade is open or answered, the partner
once they have answered), and everything reserved goes back. Open and answered trades expire after 24 hours and are
cancelled the same way. A code works only while the trade is open, is never the member's own, and lookups are limited
to 10 a minute.

### Large trades: a second confirmation (#168)

Administrators can set a **large-trade amount** on `/admin/site` (**Large trades**, off by default). When the Solaris
on both sides together reaches it, the trade needs a second, deliberate confirmation from both players before anything
moves:

1. The partner answers as usual. The amount in force at that moment is stored on the trade (`large.threshold`), so a
   later change of the setting never changes a trade that is already answered.
2. The partner opens the trade again and presses **Confirm large trade**. The page shows the Solaris changing hands,
   both sides' lists and a box they must tick ("I checked both sides..."). The confirmation names the revision they
   reviewed and is audited as `bank.trade.large_confirmed` with role `partner`. Repeating it is harmless.
3. Only then can the proposer accept. **Accept** opens the same summary instead of sending, and the request carries
   `confirmLarge: true` only after the box is ticked. Without it the server refuses with `TRADE_CONFIRM_REQUIRED`;
   before the partner confirmed, with `TRADE_AWAITING_CONFIRMATION`. The proposer's confirmation is audited with role
   `proposer`.

Items are not counted towards the amount because they have no fixed price. Backing out works as before at every step,
and a reopened trade (an abandoned answer) loses its large-trade mark until it is answered again.

The bot's `/trade` cannot give either second confirmation: for a large trade, its `accept` is refused with the two
codes above, and both members confirm on the website. The bot API's trade shape (`publicTrade`) is unchanged; only the
website's trade list carries the `large` summary and `canConfirm`.

### Trades from Discord (#68)

The bot's `/trade` uses the same trades through `POST /api/v1/bot/bank-trades` (bot token; actions `list`, `preview`,
`propose`, `answer`, `accept`, `cancel`). The vault is keyed by the Discord user ID, so a trade proposed in Discord can be
answered on the website and the other way round, and every trade shows in both members' trade list on the bank page.
The route calls the same trade service (`listTradesAs`, `previewTradeAs`, `proposeTradeAs`, `answerTradeAs`,
`acceptTradeAs`, `cancelTradeAs` in `features/bank/server/trade-service.ts`; the website's session functions wrap
them), so escrow, revisions, limits and expiry are unchanged. It only serves `DISCORD_GUILD_ID`, refuses members
restricted from the dashboard, takes the name the other side sees from the member's Discord display name, and audits
each change as `bank.discord_trade`. Answers to `answer`, `accept` and `cancel` carry `notify`, the Discord ID of the
other member when the step is news for them, so the bot can DM them; it is only sent to the bot. Examples:
`tests/fixtures/bot-api/bank-trades.json`.

Safety:

- Every change of a trade is a compare-and-set on its revision, so a slow request can never act on a version that has
  moved on. A partner's reservations are tagged with their answer attempt, so an abandoned answer never collides with
  the next one.
- Reservation and step names contain a colon, which a bank transfer id can never contain, so a deposit or withdrawal can
  never name a trade's reservation.
- Settlement and cancellation are made only of idempotent vault steps. The sweep (at most once a minute, started by page
  reads) repeats `settling` and `cancelling` trades until they finish, cancels a proposal left half-reserved by a
  request that died (after two minutes), reopens a trade whose answer was abandoned, and expires old trades.
- A receiving bank may go up to 20 lots past its 200-lot limit so an accepted trade does not stall on a nearly full
  bank. If it is fuller than that (or would pass the Solaris limit), the trade waits in `settling`, shown to both
  members, and completes once there is room. Nothing is lost or moved twice meanwhile.
- Trades follow `BANK_ENABLED`; cancelling works even while the bank is closed, since it only gives things back.
- Members see the other side only by their Discord display name; account ids never reach the browser. Trades are
  audited as `bank.trade.created`, `answered`, `large_confirmed` (#168), `completed` and `cancelled`.

States: `offering`, `open`, `answering`, `answered`, `settling`, `completed`, `cancelling`, `cancelled`.

## Auction house (#147)

The **Auction house** on the bank page sells items from one member's bank to the highest bidder. Like trades, nothing
goes through the game: the item and the Solaris only move between bank vaults (`features/bank/auctions/`,
`server/auction-*.ts`, `/api/v2/bank/auctions`).

- **Listing:** a member picks one lot from their bank (gear one piece at a time, stackable items any number they have),
  a minimum bid of at least 1 Solaris and a duration from 1 hour to 7 days. The units are reserved in their bank at
  once (hold `a:<auction>:item`), so they cannot be withdrawn, traded or listed twice. A member can have 5 auctions
  running. What the item is comes from the seller's own vault record, never the request.
- **Bidding:** the first bid must be at least the minimum; after that a bid must beat the current one by 5% (at least
  1 Solaris). The bid's Solaris is reserved in the bidder's bank before the bid counts (hold
  `a:<auction>:b<n>:<random>`, unique per attempt). The bid is then recorded by compare-and-set on the auction's
  revision, so two bids on the same revision can never both count: the slower one gets its reservation straight back
  and is asked to look again. A beaten bid's Solaris goes back to its bidder at once (and again from the worker if that
  failed). Raising your own winning bid reserves the new amount in full and gives the old one back right after. Sellers
  cannot bid on their own auctions. An auction takes at most 100 bids.
- **Ending:** the `bank-auctions` worker checks every minute. When the time is up it settles: the winning bid's
  reservation is spent and credited to the seller, then the item's reservation is spent and credited to the winner, and
  every beaten bid is given back. It always takes before it gives, and every step is an idempotent vault step keyed by
  the auction, so a repeat after a crash finishes the sale without moving anything twice. If the winner's bank is full
  (more than 20 lots past the limit) or the seller would pass the Solaris limit, the auction waits in `settling`, shown
  on the page, and completes once there is room. With no bids, the item goes back to the seller.
- **Withdrawing:** the seller can withdraw an auction until the first bid; after that it runs to the end.
- **History:** every auction a member listed or bid on stays on their **Your auctions** list (newest 100, kept 90 days
  after it ends), so a sale shows for both the seller (sold for, to whom) and the winner.
- Listing and bidding follow `BANK_ENABLED`; withdrawing and ending work while the bank is closed, since they only finish
  what members already agreed to. Members see each other only by Discord display name. Audited as
  `bank.auction.listed`, `bid`, `sold`, `closed` and `recovery_failed`.

States: `listing`, `open`, `settling`, `sold`, `closing`, `closed`.

## Recurring transfers (#167)

A member can pay the same amount of Solaris from their bank **every week or every month**, either into a guild bank
(guild dues) or into another member's bank (shared costs). Like trades, nothing goes through the game
(`features/bank/recurring/`, `server/recurring-*.ts`, `/api/v2/bank/recurring`).

- **Into a guild bank:** set up on the guild's **Bank** tab (**Pay into the guild bank regularly**). The server checks
  fresh roster membership when it is set up and stores the member's roster id and the guild's name. Each payment is an
  ordinary guild bank deposit (`guild/moves.ts`, note "Recurring transfer"), so it appears in the guild's log.
- **To another member:** set up on the bank page (**Pay another member regularly**). It starts `pending` with an
  eight-character share code, valid for 7 days. The payer shares the code; the other member enters it under **Receive a
  recurring transfer**. The code names nobody, so the payer never needs the recipient's account, and nobody receives
  payments they did not accept. A member cannot accept their own code. Unused codes are cancelled by the worker.
- **Schedule:** the first payment is due as soon as the transfer is active (set up for a guild, or accepted). After
  that, weekly payments follow every 7 days and monthly payments on the same day of the month at the same UTC time,
  using the last day of shorter months (a transfer started on the 31st pays on 28 February and on 31 March).
- **Payments:** made only by the `bank-recurring` worker (every minute, up to 25 due transfers per pass), never by a
  page request. Before anything moves, the transfer records the payment number it is making (`current`) by
  compare-and-set. A payment to a member is reserve at the payer, credit the recipient, spend the reservation, with vault
  keys `r:<id>:<n>:<step>`; a guild payment uses the guild move id `gb-rt-<id>-<n>`. An interrupted payment is finished
  with the same keys, so nothing is ever paid twice.
- **Skipped payments:** a payment that cannot be made is skipped (not retried later in that period) and recorded with a
  reason: not enough Solaris in the payer's bank, the receiving bank at its Solaris limit (the reservation is given
  back), the payer no longer on the guild roster (the transfer is also paused, because every later payment would fail),
  or the roster could not be read for six hours after the due time (until then the payment waits). The payer sees the
  last result on the bank page, and every skipped payment of the last 7 days is an Assets alert in their
  [inbox](actionable-inbox.md).
- **Pause, resume, cancel:** the payer can pause and resume; either side can cancel, after a second click. Resuming
  continues from the next scheduled date after now: dates missed while paused are not paid. A payment already under
  way finishes before a cancel is accepted.
- **Limits:** 5 open recurring transfers paid per member, 20 received, 1 to 1,000,000,000,000 Solaris each, a note of
  up to 120 characters. Setting up, accepting and resuming need `BANK_ENABLED`; pausing and cancelling always work.
  While the bank is closed the worker pays nothing, and dates missed then are not paid later.
- Members see each other only by Discord display name; account ids never reach the browser. Audited as
  `bank.recurring.created`, `accepted`, `paid`, `skipped`, `paused`, `resumed` and `cancelled`.

States: `pending`, `active`, `paused`, `cancelled` (kept 90 days).

## Storage

All keys share the `{bank:<owner>}` hash tag, so every change is one Lua script on standalone Redis and single-slot on
Cluster:

- `arrakis:{bank:<owner>}:vault`: `sol`, `lots`, and per lot `lot:<lot>` (the item), `qty:<lot>`, `held:<lot>`, plus
  `hold:<transfer>` reservations;
- `arrakis:{bank:<owner>}:steps`: markers of applied vault steps, so a retried step never moves anything twice;
- `arrakis:{bank:<owner>}:transfer:<id>` and `:transfers` (the newest 200 ids);
- `arrakis:{bank-admin}:transfers-open`: unfinished transfers for the sweep and administrators.
- `arrakis:{bank-trades}:trade:<id>` (revision, state, JSON; kept 90 days once finished), `:codes` (code to id while
  unfinished), `:owner:<owner>` (the newest 100 trades a member proposed or answered) and `:open` (unfinished trades
  for the sweep). All trade keys share the `{bank-trades}` hash tag; a trade's vault steps run in each member's own
  `{bank:<owner>}` slot.
- `arrakis:{bank-auctions}:auction:<id>` (revision, state, JSON; kept 90 days once finished), `:owner:<owner>` (the
  newest 100 auctions a member listed or bid on) and `:open` (unfinished auctions by end time, for the board and the
  worker). An auction's vault steps run in each member's own `{bank:<owner>}` slot.
- `arrakis:{bank-recurring}:order:<id>` (revision, state, JSON; kept 90 days once cancelled), `:codes` (share code to
  id while pending), `:owner:<owner>` (the newest 50 recurring transfers a member pays or receives) and `:due` (what the
  worker must look at: next payment, code expiry, or a payment under way). Payment steps run in each member's own
  `{bank:<owner>}` slot, or as a guild bank move.

## API

| Route                          | Method   | What it does                                                                                                                                               |
| ------------------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/v2/bank`                 | GET      | The member's vault and last 25 transfers (60 per minute)                                                                                                   |
| `/api/v2/bank/readiness`       | GET      | Linked, offline, Solaris on the character and the backpack rows that could be deposited (20 per minute); never moves anything                              |
| `/api/v2/bank/transfers`       | POST     | Start a deposit or withdrawal (10 per minute); same-origin, 1 KiB body, an idempotency key per transfer                                                    |
| `/api/v2/bank/trades`          | GET/POST | The member's trades; propose, look up a code (10 per minute), answer, accept or cancel (10 per minute); same-origin, 4 KiB body                            |
| `/api/v2/bank/auctions`        | GET/POST | The auction board and the member's auctions; list an item, bid or withdraw (10 per minute); same-origin, 2 KiB body                                        |
| `/api/v2/bank/recurring`       | GET/POST | The member's recurring transfers (paying and receiving); set one up, accept a share code, pause, resume or cancel (20 per minute); same-origin, 4 KiB body |
| `/api/v2/bank/history`         | GET      | `?from=&to=` (epoch ms, at most 366 days): the member's transfers and trades in that range as a CSV download (#103, 6 per minute)                          |
| `/api/v2/admin/bank-transfers` | GET/POST | Administrators: unfinished bank transfers, and settling one parked in `needs_reconciliation`                                                               |
| `/api/v1/bot/bank`             | POST     | The bot's `/bank` (Bearer `BOT_API_TOKEN`): the member's bank, or a withdrawal for them; see below                                                         |

## Downloading your history (#103)

The **Download history** card at the bottom of the Bank page saves every transfer and trade between two days as a
CSV file. The member picks the days in their own time zone (the last 30 days to start with); the browser sends the
range as epoch milliseconds and the server builds the file from the same records the page lists, read from the
member's own indexes (the newest 200 transfers and 100 trades), filtered to the range and newest first. Transfers and
trades are dated by their last change, as on the page.

Columns: `when_utc`, `activity` (`deposit`, `withdrawal` or `trade`), `solaris_in`, `solaris_out`, `items_in`,
`items_out` (from the bank's side, so a deposit is "in"), `other_member` (trades), `status` (the page's words),
`details` (why a transfer moved nothing, a restore note, who cancelled a trade) and `reference` (the transfer or trade
id). The file holds display names only, never account, player or Discord ids. Cells that a spreadsheet would run as a
formula (`=`, `+`, `-`, `@`, tab, carriage return) get a leading apostrophe, since names and notes are member-written;
the file is UTF-8 with a byte-order mark and CRLF line ends so Excel opens it correctly. Reading works while the bank
is closed.

The guild bank has the same card for its log (see [The log](#the-log)).

## From Discord

The bot's `/bank balance` and `/bank withdraw solaris|item` reach the bank through `POST /api/v1/bot/bank`
(`features/bot/server/bank.ts`). The bot sends the Discord user ID, server ID, username and role IDs of the member who
ran the command, plus `action: "view"` or `action: "withdraw"` with an amount or a bank lot and quantity, and an
idempotency key (`discord-<interaction id>`). The vault is keyed by the same Discord user ID as the dashboard session,
so a member has one bank in both places.

- Withdrawals go through the same `startBankTransfer` path as the page, with the same per-member limits, offline check,
  fresh link check and compare-and-set states. There is no queue: a member who is still in game is told to log out.
  Deposits stay on the page, where the member picks the backpack row.
- The route refuses a server other than `DISCORD_GUILD_ID`, members with a dashboard timeout or ban, and any field it
  does not know. Errors that the bank shows members pass through with their code; anything else is a generic 503.
- `view` returns the vault and the newest 5 transfers. Withdrawals are audited as `bank.discord_withdrawal`.
- Examples live in `tests/fixtures/bot-api/bank.json`, byte-identical in the bot.

### History (3.0.1)

`/bank history [page]` sends the `history` action with a page number. The route answers `history` with ten transfers, the page, the page count and the total, from the newest 200 the transfer index keeps. A page past the end answers the last one. Payments between members and trades are not part of it. It shares the 60 reads a minute of the bank page.

### Paying another member (#120)

`/bank pay` sends the `pay` action of `POST /api/v1/bot/bank`: Solaris moves from the payer's bank to the bank of a member with a linked character. From the large-trade amount (#168), or 100,000 Solaris when none is set, the first call answers `confirm` and nothing moves until the bot repeats it with `confirmed`. Each payment is recorded before anything moves and keyed by the Discord interaction, so repeating it never pays twice; the `bank-recurring` worker finishes interrupted ones. Records are kept 90 days.

## Duels (#122, 3.0.1)

The bot's `/duel` lets two members play a coin flip or a dice throw for equal stakes. The bot posts the challenge and, once the opponent accepts, sends `POST /api/v1/bot/duel` (Bearer `BOT_API_TOKEN`) with both members, the game, the stake and a key for the challenge. The dashboard draws the result, holds both stakes in the players' banks, pays the winner the loser's stake and returns their own. There is no house cut. Tied dice are thrown again.

Duels are casino play with bank money. They need `BANK_ENABLED`, `CASINO_SOLARIS_ENABLED` and both feature switches on, the stake is capped by `CASINO_MAX_WAGER`, it counts against both players' daily casino limit, and a player on a casino break or restricted from the dashboard cannot take part. Both need a linked character; neither has to log out, because only bank balances move. A duel is recorded with its result before anything moves and keyed by the challenge, so repeating the request never pays twice, and the `bank-recurring` worker finishes interrupted ones. Records are kept 90 days.

## Event attendance rewards

Community events can pay a fixed Solaris reward to each attendee staff confirm, straight into the attendee's bank (vault step `event:<event id>`, never through the Console, so the character can be online). See [community events](community-events.md#attendance-rewards).

## Achievement rewards

Achievements (PvP and playtime milestones, and the bot's Discord achievements) pay a one-time Solaris reward per tier (`ACHIEVEMENT_TIER_REWARDS`) into the member's bank as the vault step `achievement:<scope>`, never through the Console. See [achievements](achievements.md).

## Guild bank

Every guild has a shared vault beside its members' own banks, on **My Guild → Bank** (`/guild?tab=bank`). It never
talks to the game: Solaris and items reach it only from a member's own bank and leave it only into one, so a character
gets them through the member's bank with all of its offline checks. It opens and closes with `BANK_ENABLED`.

Who can do what is read from the guild roster on the Console on every request (fresh membership, never a cached rank):

| Who                                   | Can                                                                                                                                                                                      |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Any current member                    | See the guild vault, the log and their own requests; deposit Solaris or items from their own bank; ask for a withdrawal (3 open per member, 50 per guild); cancel their own open request |
| Leader, and ranks with **Guild bank** | Everything above, plus withdraw into their own bank, see every request, approve (paid into the requester's bank at once) or deny with a reason                                           |

The Leader always controls the vault. Other ranks control it when the leader gives them the **Guild bank** permission on
**My guild → Settings → Rank permissions** ([guilds](guilds.md#rank-permissions-116)); by default that is Officers, as Kenny chose on
2026-12-12. An approval re-checks that the requester is still on the roster.

### Daily withdrawal limits and officer approval (#104)

The Leader can set, on **My Guild → Bank → Daily withdrawal limits**, how much Solaris and how many item units each
member may withdraw per day (New York time, resetting at 12:00 AM New York time). Empty boxes mean no limit, which is how every guild starts.

- Limits hold every member who can withdraw directly (ranks with **Guild bank**) except the Leader, who sets them.
  Members without that permission still only ask, and every ask still needs approval.
- A withdrawal that would take a manager past a limit is not refused: it becomes a pending request marked **Over daily
  limit**, and nothing moves. Another manager (any rank with **Guild bank**, or the Leader) approves or declines it.
  Nobody can decide their own request, over-limit or not.
- An approved over-limit withdrawal is paid into the requester's bank like any request, and the log names who approved
  it ("Over daily limit, approved by …"). The API also returns `approvedByName` on every move that paid a request.
- Withdrawals are counted from the start of the day even before a limit exists, so a limit set at noon includes the
  morning. A withdrawal that moved nothing (the guild bank could not cover it) gives its share back. The limit check and
  the count run in one Lua script, so two withdrawals at the same time can never both fit under a limit meant for one.
- Managers see what they have used today on the same card. If the stored limits cannot be read, withdrawals by limited
  managers fail (503) instead of going through unlimited.

### Savings goal (#129)

The Leader and ranks with **Guild bank** can name one savings goal on **My Guild → Bank → Savings goal**, such as "New
base" at 5,000,000 Solaris, with an optional deadline. Every member of the guild sees it with a progress bar.

- Progress is the guild's Solaris (the balance on the same page, without Solaris reserved for pending withdrawals)
  against the target, worked out every time the bank is read. It is never stored, so it moves as soon as a deposit or
  withdrawal lands and can never disagree with the balance. It stops at 100% and shows "Goal reached." once the guild
  has the full amount.
- The name is 1 to 60 characters (spaces tidied, control characters refused). The target is a whole number of Solaris
  from 1 to 1,000,000,000,000. The deadline is optional, a calendar day (UTC) from today up to three years ahead; the
  card shows the days left, "Deadline is today", or "Deadline passed" once it has gone by.
- One goal per guild: saving again replaces it, **Remove goal** deletes it. Both are recorded in the audit log as
  `guild_bank.goal_updated`.
- A goal only informs. It never holds, reserves or blocks Solaris, so managers can set it even while the bank is
  switched off (`BANK_ENABLED` unset); deposits and withdrawals stay refused then.
- A stored goal that cannot be read makes the guild bank answer 503 (`GUILD_BANK_GOAL_UNAVAILABLE`) instead of showing
  no goal, so nobody overwrites it without knowing.

### How a guild move works

A move is one record and three idempotent vault steps, keyed `<move>.<step>`:

1. **Reserve** the Solaris or units in the source vault (the member's bank for a deposit, the guild's for a withdrawal).
   Not enough there: the move fails and nothing moved. Then the record goes `created` → `reserved`.
2. **Credit** the destination vault under the same lot (stackable items share `s:<template>:<grade>`; gear keeps its
   own lot, with grade, wear and augments). If the destination is full, the reservation is released and the move fails.
3. **Finalize** the reservation, then the record goes `reserved` → `completed`.

Each step is applied once per key, a per-move lock keeps two callers from driving one move together, and a sweep
(at most once a minute, started by page reads) finishes any move a crash left half done. Because there is no game call,
no move is ever uncertain and none needs an administrator.

### The log

The moves are the log: newest first, the last 1,000 per guild (older finished moves are deleted as new ones arrive),
with who moved what, whose bank it came from or went to, the optional note, and whether it paid a request. Views show
character names only, never account or player ids. Requests keep the newest 200 per guild.

**Download history** (#103) saves the log between two days as a CSV file, for any current member (the same fresh
roster check and read limit as opening the guild bank; every member can already page through the whole log).
Columns: `when_utc`, `activity`, `solaris`, `items`, `member` (whose bank it came from or went to), `made_by`,
`approved_by` (over-limit approvals, #104), `from_request`, `over_limit`, `status`, `note`, `details` and `reference`.
The server pages the log 200 entries at a time and stops at the first page that reaches before the start of the range,
so a file covers at most the 1,000 moves the log keeps. Formula-looking names and notes are defused as above.

### Disbanding

Disbanding a guild from the dashboard is refused while its vault holds any Solaris, items or reservations, because
disbanding wipes the guild's saved data and the vault holds members' property. Withdraw everything first.

### Storage

All keys share the `{guildbank:<guild>}` hash tag: `:vault` and `:steps` (same layout as a member vault),
`:move:<id>`, `:log`, `:requests`, `:lock:<id>`, `:limits` (#104, no expiry), `:goal` (#129, one JSON document
`{ name, amount, deadline, updatedAt, updatedByName }`, no expiry) and `:usage:<YYYY-MM-DD>` (#104, per-day
counts and idempotency markers, expiring two days after first use); unfinished moves are in
`arrakis:{guildbank-admin}:moves-open`. Over-limit requests use ids starting `ol-`. Disbanding refuses a non-empty vault
but leaves `:limits` and `:goal` in place; a guild re-created with the same ID keeps its old limits and goal until its
managers change them.

### API

| Route                                   | Method | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/v2/guilds/[guildId]/bank`         | GET    | The guild vault, the member's own bank, requests and the newest 50 log entries (`?offset=` for older); 60 per minute                                                                                                                                                                                                                                                                                                                                        |
| `/api/v2/guilds/[guildId]/bank/history` | GET    | `?from=&to=` (epoch ms, at most 366 days): the guild log in that range as a CSV download (#103); members only, 60 per minute shared with the guild bank read                                                                                                                                                                                                                                                                                                |
| `/api/v2/guilds/[guildId]/bank`         | POST   | `deposit`, `withdraw` (Leader/Officer; idempotency key; past a daily limit answers `overLimit: true` with a request), `request`, `approve`, `deny` (never your own request), `cancel`, `limits` (Leader; `solarisPerDay` string or null, `itemsPerDay` number or null), `goal` (Leader and **Guild bank**; `name`, `amount` string, `deadline` `YYYY-MM-DD` or null, or `clear: true`; works while the bank is off); 20 per minute, same-origin, 1 KiB body |

## Not yet verified against a live Console

- The replies to `DELETE` and `PATCH` of an inventory row are not documented in detail, so the bank never relies on
  them and confirms by reading the inventory again.
- Whether the player inventory rows report applied augments, and under which field name. The bank reads `augments`,
  `applied_augments` or `appliedAugments` (entries with a template id and a grade). If none is present, gear cannot be
  deposited; stackable items are unaffected.
- Try the bank on a test server before setting `BANK_ENABLED=true` on a new server: follow the [player bank go-live checklist](../deployment/bank-go-live.md). The live server's bank opened on 2026-12-15 (see the go-live record there).

## Bounties

The [bounty board](bounties.md) also holds Solaris in a member's bank: a posted bounty reserves its amount as the hold `bounty:<id>` until a recorded PvP kill pays it to the killer's bank, or it runs out or is taken down and goes back.

## Weekly totals for Discord

From 2.0.43 the dashboard counts every completed deposit and withdrawal and every paid bounty per race week (Monday 12:00 AM New York time), from the same success events it writes to the audit log (`src/features/bank/server/weekly-economy.ts`, Redis hash `arrakis:{bank-weekly}:<week>`, kept 60 days). Only counts, Solari totals and the largest single Solari amount are kept, never who moved them; item transfers are counted without an amount. The bot's weekly results post shows last week's figures, rounded, under **Bank and bounties** (bot 2.0.32). Nothing is served while `BANK_ENABLED` is off, and totals start from the day this version runs.

## Savings goal

On the Bank page you can name one goal of your own, with a target in Solaris and an optional deadline. The bar follows your bank Solaris. A goal never holds or blocks Solaris, and **Remove goal** deletes it.
