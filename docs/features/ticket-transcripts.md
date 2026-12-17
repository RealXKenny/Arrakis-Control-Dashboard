# Ticket transcripts

When a Discord support ticket closes, the bot sends its transcript to the dashboard, and the ticket's archive post in the staff transcript channel links to it with a **View transcript** button instead of attaching a text file (#78).

## Who can open a transcript

- The page is `/tickets/<id>/transcript` and needs a dashboard sign-in.
- The member who opened the ticket can read it.
- Moderators, administrators and owners can read every transcript. Each time staff open a ticket they did not open themselves, a `tickets.transcript_view` audit event records who read which ticket.
- Anyone else, a ticket id that never arrived and a transcript past its retention all get the same not-found page, so the page never tells whether a ticket exists.

## Retention

Transcripts follow the data retention setting `TICKET_TRANSCRIPT_RETENTION_DAYS` (1 to 3650, default 365; Pterodactyl: **Ticket Transcript Retention Days**). Each transcript is one Redis key (`arrakis:{ticket-transcripts}:v1:<ticket id>`) that expires that many days after the dashboard received it, so nothing has to clean up. The page shows the date it will be removed. Changing the setting applies to transcripts received after the change.

The bot keeps its own copy of the transcript in its PostgreSQL ticket table, as before, for staff who need an older ticket.

## How it arrives

- `POST /api/v1/bot/ticket-transcripts` (Bearer `BOT_API_TOKEN`) takes the ticket id, opener, category, subject, open and close times, who closed and claimed it, the message count and the plain-text transcript (at most 7,000,000 bytes). It answers the page link (`APP_URL` plus the path) and the removal date. Sending the same ticket again replaces it.
- Without Redis the route answers 503 and the bot attaches the text file to the archive post as before. Bots and dashboards older than 2.1.1 keep attaching the file.
- The examples are in `tests/fixtures/bot-api/ticket-transcripts.json`.
