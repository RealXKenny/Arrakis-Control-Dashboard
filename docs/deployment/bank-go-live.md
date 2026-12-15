# Player bank go-live

The player bank, trades, the guild bank and everything paid into the bank (bounties, weekly race prizes, achievements,
login streaks, event attendance) stay closed until `BANK_ENABLED=true`. Every deposit takes real Solaris or items out of
the game, so go through this list on a test server first and keep a copy of it, ticked, with the date and who did it.
Switching the bank on for the live server is the owner's decision.

## Go-live record

| Date       | Step                                   | Who   |
| ---------- | -------------------------------------- | ----- |
| 2026-12-15 | Owner confirmed the bank works on live | Kenny |

The live server runs with `BANK_ENABLED=true`. New installs still start with the bank closed (`BANK_ENABLED` defaults
to `false`); use the list below for any new server, and after a game update that changes inventories or the Console API.
Add a row here each time the list is run.

How each step works is in [Player bank](../features/bank.md); what is still unverified against a live Console is listed
under [Not yet verified](../features/bank.md#not-yet-verified-against-a-live-console).

## 1. Test server

Run a test dashboard against a test game server with `BANK_ENABLED=true`, the same release as live, and a Discord bot
pointed at it. Use two test characters (A and B) in the same guild, and one in no guild (C).

- [ ] **Solaris deposit:** A logs out, deposits Solaris on `/bank`. The Console shows the balance lower by exactly the
      amount and the bank higher by exactly the amount.
- [ ] **Solaris withdrawal:** A withdraws part of it while offline; it arrives in the game on the next login.
- [ ] **Online refusal:** with A logged in, a deposit and a withdrawal are refused and nothing changes.
- [ ] **Stackable items:** A deposits part of a stack and a whole stack, then withdraws them; the quantities match.
- [ ] **Gear:** A deposits a worn weapon with augments and withdraws it; grade, augments and durability come back as
      they were (or the transfer shows a `restoreNote`). Note here whether the Console reports augments on inventory
      rows; if not, gear deposits are refused and only stackable items can be banked.
- [ ] **Uncertain transfer:** stop the Console (or block it) during a withdrawal. The transfer waits on
      `/admin/transfers` and is not resent; settle it there with **Mark completed** or **Mark failed** after checking
      the character.
- [ ] **Trade:** A offers Solaris and an item to B with a one-time code, B accepts, both vaults change once. A cancelled
      trade returns everything.
- [ ] **Guild bank:** A moves Solaris into the guild bank; a Leader or Officer withdraws it to their own bank; a member
      asks for a withdrawal and an officer decides it. C cannot see the guild bank.
- [ ] **Discord:** `/bank balance` and `/bank withdraw` work for A from Discord; the withdrawal follows the same rules.
- [ ] **Bounties:** B posts a bounty on C, C is killed by A in PvP, A collects it into their bank. An expired bounty is
      refunded to B.
- [ ] **Prizes and rewards:** collect a weekly PvP or playtime prize, an achievement reward and a login streak reward
      into the bank; each is paid once.
- [ ] **Audit log:** every step above shows as a `bank.*` event on the audit log, and nothing failed silently.

## 2. Live switch

- [ ] Take a Redis backup (see [Rollback](rollback.md)).
- [ ] Check the weekly race prizes, `ACHIEVEMENT_TIER_REWARDS` and `LOGIN_STREAK_REWARDS` are the amounts you want paid
      from day one: they start paying as soon as the bank opens.
- [ ] Set `BANK_ENABLED=true` on the live dashboard and restart it.
- [ ] Deposit and withdraw a small amount with a staff character and check it in the Console.
- [ ] Watch `/admin/transfers` and the audit log for the first day.
- [ ] Send the announcement below from **Admin > Discord bot > Announcements**.

To close the bank again, set `BANK_ENABLED=false` and restart. Members still see their balances and nothing stored is
lost; deposits, withdrawals, trades and payouts wait until it opens again.

## 3. Announcement

A suggested text for the announcement channel. Add a link button to the bank page (`https://<dashboard>/bank`) in the
announcement form.

> **The player bank is open** 🏦
>
> You can now keep Solaris and items from your backpack safe on the dashboard, and take them back whenever you like.
>
> - Open **Assets > Bank** on the dashboard, or use `/bank` here in Discord.
> - Log out of the game first: the bank only moves things while your character is offline.
> - Trade Solaris and items with other players using a one-time code, and share with your guild through the guild bank.
> - Bounties, weekly race prizes, achievement rewards and daily login streak rewards are now paid into your bank.
>
> If a transfer looks stuck, open a ticket and staff will check it.
