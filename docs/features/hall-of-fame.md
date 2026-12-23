# Hall of fame

`/hall-of-fame` (a tab next to the leaderboards, under **Leaderboards → Rankings**) keeps the winners of the last eight closed weeks of the two weekly
races that pay prizes: the [Solaris race](solaris-leaderboard.md#weekly-leaderboard-and-prizes) and the
[dungeon runs race](dungeon-leaderboard.md).

- **Weekly podiums:** first, second and third place of each closed week, newest first, with the prize and the Solaris
  gained or the runs completed. Weeks with no winner in either race are left out.
- **Champions:** the five characters with the most weekly wins in each race, then the most podium places. Wins are
  counted by player, so a renamed character keeps them and shows its newest name.

Only character names are shown, never player ids. Everything is read from the week records the two leaderboards
already store (`src/features/hall-of-fame/server/hall-of-fame.ts`), so the page never reaches the Console; when Redis
can't be read it shows its unavailable state.

The bot's `/leaderboard halloffame` reads the same data through `GET /api/v1/bot/hall-of-fame` (see
[Server API](../api/server.md)), and public [player cards](player-cards.md) can show a character's wins.

The page also shows the records among those weeks: the biggest Solaris gain and the most dungeon runs in a single week. With `ANNIVERSARY_DATE` set, the portal marks each anniversary for two weeks.
