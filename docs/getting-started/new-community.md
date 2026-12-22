# Setting up a new community

The order to set up Arrakis Control from nothing: the game server first, then the dashboard, then the bot, then the
connection between the two. Each step links to the full guide; finish and check a step before the next one.

## Before you start

- A Linux host with a [RedBlink Dune Docker](../integrations/redblink-dune-docker.md) game server and its Console.
- A Discord server you own, and a Discord application for sign-in and the bot.
- A domain name with HTTPS for the dashboard, Redis for the dashboard and PostgreSQL for the bot.
- The rest is in [requirements](requirements.md).

## 1. Game server and Console

Install and start the game server, then create the Console API key the dashboard uses:
[end-to-end setup](end-to-end-redblink-setup.md), steps 1 to 3.

**Check:** `dune status` shows the stack healthy and the Console answers from the dashboard host.

## 2. Dashboard

[Install it](../installation/README.md), fill in the [configuration](../configuration/README.md) and put it behind a
[reverse proxy](../installation/reverse-proxy.md) with HTTPS.

**Check:** follow [first run](first-run.md), sign in with Discord and make yourself an
[administrator](../administration/administrators.md).

## 3. Bot

Install the bot from the [bot documentation](https://github.com/RealXKenny/Arrakis-Control-Bot#readme), invite it to
your server and set its channel IDs.

**Check:** `/ping` answers and `/help` lists the commands.

## 4. Connect the two

1. Create one long random secret.
2. Set it as `BOT_API_TOKEN` on the dashboard and `DASHBOARD_API_TOKEN` on the bot, and set `DASHBOARD_URL` on the bot.
3. Restart both.

**Check:** the Bot page in the dashboard shows the bot online.

## 5. Before you invite members

- [Back up](../administration/backups.md) Redis, PostgreSQL and both environment files, and restore once to prove it works.
- Work through [production hardening](../security/README.md) and the [deployment checklist](../deployment/deployment-checklist.md).
- Then read the [owner guide](../administration/owner-guide.md).
