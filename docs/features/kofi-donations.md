# Ko-fi donations

Since 2.0.40 the dashboard receives Ko-fi's payment webhook, and the Discord bot (2.0.31 and later) thanks each supporter in a channel. The floating **Support me** button (`KOFI_WIDGET`, 2.0.39) is separate and keeps working without it.

## Setting it up

1. On Ko-fi open **More > API > Webhooks**.
2. Set **Webhook URL** to `https://<your dashboard>/api/v2/support/kofi` and press **Update**.
3. Copy the **Verification token** into the dashboard's `KOFI_VERIFICATION_TOKEN` and restart the dashboard.
4. On the bot, set `DONATION_ANNOUNCE_CHANNEL_ID` (the channel for thank-you posts; it falls back to `DONATION_PANEL_CHANNEL_ID`). The bot also needs `DASHBOARD_URL` and `DASHBOARD_API_TOKEN`, as for its other dashboard features.
5. Press **Send test** on Ko-fi. The bot posts the test within about a minute, marked as a test.

If Ko-fi ever shows the token as compromised, press **Regenerate verification token** and update `KOFI_VERIFICATION_TOKEN`.

The webhook takes 20 requests per address per minute, and an address that sends five refused requests (for example a wrong token) within ten minutes is blocked for 15 minutes, with one staff alert per incident (#119). See [incoming webhook limits](../security/webhook-limits.md).

## What happens to a payment

- Ko-fi posts the payment as a form with a `data` field. The dashboard checks `verification_token` in constant time (Ko-fi does not sign its webhooks, so this token is the only proof), then keeps the payment once per `message_id`. Ko-fi retries until it gets a 200, and a retry is answered 200 without keeping it again.
- Tips (`Donation` or `Tip`), memberships (`Subscription`), commissions and shop orders are kept. Other types are answered 200 and ignored.
- Kept for 400 days in Redis (`arrakis:kofi:donations`, sorted by time; `arrakis:kofi:seen:<message_id>` for 30 days): type, amount, currency, membership tier and whether it is a new membership. For a **public** payment also the supporter's name, message (one line, up to 300 characters) and Discord account when they connected Discord on Ko-fi.
- Never kept: the supporter's email, shipping address, Ko-fi transaction id, Ko-fi URL or shop item codes. For a **private** payment (`is_public` false) the name, message and Discord account are dropped too, as Ko-fi requires; the amount still counts toward the month's totals.
- Ko-fi's **Send test** payments are kept marked `test`, announced as a test and never counted.

## The bot feed

`GET /api/v1/bot/donations` (Bearer `BOT_API_TOKEN`) gives the bot the payments of the last two days and this month's totals per currency. The bot posts one thank-you per payment, claimed in its PostgreSQL first so it is never posted twice, and mentions the supporter's Discord account without pinging them. See [server API](../api/server.md).

## Supporter badge and role

- **Player card badge** (dashboard 2.0.43): a member can tick **Ko-fi supporter badge** in their player card settings on the Privacy page. Their public card then shows a **Ko-fi supporter** badge when a real public payment in the kept 400 days named their Discord account. It is off until they tick it. The card never shows an amount, a count or a date, and private or test payments never count. The list of supporters is read at most every five minutes (`kofiSupporterIds` in `src/features/support/server/kofi-donations.ts`).
- **Discord role** (bot 2.0.32): with the bot's `KOFI_SUPPORTER_ROLE_ID` set, the bot gives that role from the same feed and DMs the member a button to take it off for good. See the bot's guide.
