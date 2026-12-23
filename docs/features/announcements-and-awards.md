# Announcements and community awards

Both pages are under **Community** and need a signed-in member.

## Announcements

`/announcements` lists community news, newest first. Administrators post and remove entries. The board keeps the 30 newest.

## Community awards

`/awards` lets members vote. An administrator opens an award such as "Best builder", members type who should win, and each member has one vote they can change until voting closes. Results (the top five names) are shown after the administrator closes voting; administrators see them early. Spellings that differ only in capital letters or spacing are counted together. There can be up to 10 awards at a time.

Votes are stored in Redis and are never sent to other members.

## Spotlight and rivalries

The announcements page also shows member spotlights (the 20 newest) and up to 10 friendly rivalries with their score. Administrators add them and change scores. The bot posts its own thank-you with `/spotlight`; the two are not synced.

Members can also vote from Discord with `/award list` and `/award vote`.
