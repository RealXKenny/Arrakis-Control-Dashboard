# Chat relay avatars

`src/assets/chat-avatars/001.png` to `120.png` are original artwork for this project: simple Dune-themed shapes (sandworm maw, crysknife, ornithopter, twin moons, sun over dunes, thumper, palm, hawk, desert mouse, water drop, spice bloom, sietch door, harvester, shield, eyes, storm spiral, compass star, mesa, crossed spears, feather) in six colour palettes. No game artwork, logos or third-party images are used. They are drawn by:

```sh
node scripts/maintenance/build-chat-avatars.mjs
```

The bot's game chat relay assigns each player one number and stores it, so keep the order of motifs and palettes stable and add new icons at the end (then raise `CHAT_AVATAR_COUNT` in the bot).
