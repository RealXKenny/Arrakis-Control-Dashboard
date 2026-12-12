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
- One account holds at most 200 lots (`MAX_LOTS`).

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
`game_applied` transfers, parks ones interrupted mid-send and resumes ones that never sent anything.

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
  audited as `bank.trade.created`, `answered`, `completed` and `cancelled`.

States: `offering`, `open`, `answering`, `answered`, `settling`, `completed`, `cancelling`, `cancelled`.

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

## API

| Route                          | Method   | What it does                                                                                                                    |
| ------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `/api/v2/bank`                 | GET      | The member's vault and last 25 transfers (60 per minute)                                                                        |
| `/api/v2/bank/readiness`       | GET      | Linked, offline, Solaris on the character and the backpack rows that could be deposited (20 per minute); never moves anything   |
| `/api/v2/bank/transfers`       | POST     | Start a deposit or withdrawal (10 per minute); same-origin, 1 KiB body, an idempotency key per transfer                         |
| `/api/v2/bank/trades`          | GET/POST | The member's trades; propose, look up a code (10 per minute), answer, accept or cancel (10 per minute); same-origin, 4 KiB body |
| `/api/v2/admin/bank-transfers` | GET/POST | Administrators: unfinished bank transfers, and settling one parked in `needs_reconciliation`                                    |
| `/api/v1/bot/bank`             | POST     | The bot's `/bank` (Bearer `BOT_API_TOKEN`): the member's bank, or a withdrawal for them; see below                              |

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

## Not yet verified against a live Console

- The replies to `DELETE` and `PATCH` of an inventory row are not documented in detail, so the bank never relies on
  them and confirms by reading the inventory again.
- Whether the player inventory rows report applied augments, and under which field name. The bank reads `augments`,
  `applied_augments` or `appliedAugments` (entries with a template id and a grade). If none is present, gear cannot be
  deposited; stackable items are unaffected.
- Try the bank on a test server before setting `BANK_ENABLED=true`.
