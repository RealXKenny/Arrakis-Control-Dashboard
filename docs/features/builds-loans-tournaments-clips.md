# Builds, loans, tournaments and clips

Four shared lists under **Community**, each also reachable from Discord.

## Builds

`/builds` saves gear, skill and vehicle builds as one item per line. A build is private unless you tick **Share with other members**. Tick **Compare** on two builds to see them side by side; the five previous versions of each build are kept. In Discord, `/build list` and `/build show` read them.

## Member loans

`/loans` records Solari lent between members. **No Solari is moved**: the two members trade in game. The lender offers a loan to a Discord user ID, the borrower accepts or declines, and only the lender records repayments or forgives the rest. An accepted loan past its due date shows as **Overdue**; the dashboard takes no action beyond that. In Discord use `/loan`.

## Tournaments

Administrators open signups on `/tournaments`, members join, and **Start** draws a single-elimination bracket. An odd player out goes through without playing. Administrators record each winner. In Discord, `/tournament` does the same, with staff actions for configured staff roles.

## Clips

`/clips` lists video links from YouTube, Twitch, Medal and Streamable. Each member has one vote per clip and can take it back. In Discord use `/clip`.

## Your week

`/week` shows your own tasks finished in the past seven days and due in the next seven, published events this week, jobs you are part of and loans still open.

## Event gallery

`/gallery` shows the staff-approved pictures members submitted to the newest 30 published events. Submissions are kept for 90 days, so older pictures leave the gallery.

## Base ratings

A shared base's page shows its average rating. Any member who can open the listing gives it one to five stars and can change it later; owners cannot rate their own base.

## Streaming now

`/streaming` shows the community's Twitch channels that are live with Dune: Awakening and everyone else streaming Dune: Awakening (12 to a page), each with a preview picture, title, channel description, viewer count, time live and tags. It is refreshed at most once a minute. The owner sets `TWITCH_CLIENT_ID` and `TWITCH_CLIENT_SECRET` (without them the page says it is not set up) and lists the community's channels in `TWITCH_CHANNELS`. Pictures are fetched by the dashboard, so opening the page does not connect a member's browser to Twitch.

## Season recap

Once a season has ended, **Community Season** (`/seasons`) opens with your final level, points and rewards for it.
