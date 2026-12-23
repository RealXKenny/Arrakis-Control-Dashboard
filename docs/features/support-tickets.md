# Tickets on the dashboard

Staff can handle support tickets under **Moderation → Tickets** (`/mod/tickets`) without switching to Discord.

## What staff can do

- See open tickets and those closed in the last 30 days, and search them.
- Read a ticket as a Discord-style conversation, with avatars, staff, bot and system labels, cards and attached pictures. Open tickets refresh every few seconds.
- Reply. The bot posts the message in the ticket channel under the staff member's name, marked "via the dashboard". Enter sends; Shift+Enter starts a new line.
- Claim and release a ticket, close it, and reopen a closed one.

Closing works as it does in Discord: the transcript is saved, the member is sent it, and the channel is deleted. Reopening creates a new channel for the member and keeps the earlier conversation in the next transcript. It needs the member to still be in the server with no other open ticket.

## Who can see what

- The page needs the moderator tier or higher, as the owner sets it for staff pages.
- Administrators and owners see every ticket. Anyone else sees a ticket only with a Discord role that can see its channel (the bot's staff roles and the category's role).
- The bot checks the roles of the person acting again before it sends or changes anything.
- Each action is written to the audit log. Message text is not.

## Set up

1. Set `DASHBOARD_URL` and `DASHBOARD_API_TOKEN` on the bot, and `BOT_API_TOKEN` on the dashboard. Tickets also need the bot's `DATABASE_URL` and the dashboard's Redis.
2. Set `DISCORD_BOT_TOKEN` and `DISCORD_GUILD_ID` on the dashboard, using the same Discord application as the bot. It reads open ticket channels with them.
3. Keep the Message Content intent enabled for that application.

The desk is on by default. Set `TICKET_DESK=false` on the bot to turn it off.

## Limits

- A reply or action takes a few seconds, because the bot collects it. If the bot is offline, the page says so and nothing is sent.
- The dashboard shows the newest 300 messages of an open ticket. The rest are in Discord and in the transcript.
- Attachments are links to Discord's files. Discord can remove them after a ticket's channel is deleted.
- Tickets closed before 3.0.2 have their conversation rebuilt from the text transcript, without avatars. The plain text is still there under the conversation.
- You cannot upload files from the dashboard.
