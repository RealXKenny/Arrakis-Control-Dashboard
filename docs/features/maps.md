# Maps

## Purpose

Interactive 2D/3D maps of **Hagga Basin** and **Deep Desert**, and a 2D map of **Polar Sink** (game update 1.6.0), with markers, your bases, vehicles and online players, plus an optional
realtime layer.

## Requirements

Sign-in and `DUNE_API_KEY` Read on maps and players. Realtime positions need the optional realtime agent on the Console side
(the Console serves `/api/realtime/objects`; see [RedBlink integration](../integrations/redblink-dune-docker.md)). Without it the
map still works and the realtime layer reports itself unavailable.

## Usage

Open the desired location from Maps in the navigation. Hagga Basin and Deep Desert have separate pages with filters, search and marker details. The legend shows layers observed in the current reading. Marker identity is consistent across
projections and searches. Deep Desert uses the Console's `coriolisLayout` (0 to 11) to choose terrain and shows a Coriolis
countdown when the Console reports the next cycle time. If WebGL2 or BC7 textures are unavailable the 2D image fallback is used.

The 2D Deep Desert terrain is drawn by a renderer adapted from RedBlink's Console (MIT): rock painted with the game's own
diffuse and authored normals, sealed cliff slits, the shield walls and sand past the map edge, and reduced triangle lists
for small pieces. **Elevation Lines (2D terrain)** in the legend bands height changes (off by default). The sector grid uses
the game's measured cells (about 269,650 x 269,217 uu, A at the bottom, I at the top), clipped to the Console's map rect.

Polar Sink asks the Console for `map=PolarCap` and is drawn only when the Console names that map, always with the
dashboard's own bounds (`DA_PolarCap_1_FullscreenMapData`, +/-203,200 uu). Its legend has **Regions** (Ice Cap, Polar
Tundra, Shakkad's Concession) and **Ice Shelf**. Bounds, regions and the image come from the 1.6.0 test client via the
upstream Console and still need a real 1.6.0 server to confirm. Realtime and 3D are not offered there.

### Find a player and follow them (#101)

**Find a player** in the live map sidebar (Hagga Basin, Deep Desert, Polar Sink) lists online players on that map by character name. Choosing one zooms in if needed and centres the map on them; the **Follow** switch keeps them centred on every reading (every five seconds) until it is switched off, another player is chosen, or they log out, leave the map or stop sharing, when the card says why. Zooming while following stays centred. Keyboard control of the map itself is described in the next section.

Who can be found (`features/map/server/player-finder.ts`):

- **Yourself**, always, once your character is linked.
- **Guild-mates who share their position.** **Share my position with my guild** stores your linked pawn ID in `arrakis:{guilds}:map-sharing:<guildId>` (a sorted set scored by end time) for 12 hours. A share only counts while that pawn is on the guild's fresh Console roster, so leaving the guild ends it at once and the next read forgets it. Disbanding deletes the key.
- **Everyone online on the map, for staff** (fresh moderator, administrator or owner tier; an owner lockdown counts as member).

Nothing is read until the card is opened, reads stop and positions are forgotten when it is closed (and nobody is followed) or the page is hidden. The server re-checks the linked character after the Console read, refuses other Discord servers and non-HTTPS Console connections, and returns only ID, name and x/y; account and platform IDs stay on the server. A guild check that fails answers 503 rather than silently showing fewer players. Positions are never stored.

### Keyboard control (#108)

The live map works without a mouse (`features/map/utils/map-keyboard.ts`, `components/map-window.tsx`). The map is one Tab stop; a short help line under it (read by screen readers through `aria-describedby`) lists the keys.

- **Arrow keys** pan a fifth of the view (with **Shift**, three fifths), like dragging.
- **+** and **-** zoom around the focused marker, or the middle of the view, like the mouse wheel. **F** fits the map.
- **Tab** and **Shift+Tab** step through the markers in view in reading order (top to bottom, then left to right). After the last marker in view, Tab leaves the map, so focus is never trapped; markers outside the view are skipped.
- **Enter** or **Space** open a marker's details, as a click does; focusing a marker shows its hover preview. **Escape** closes the details and returns focus to the marker, and Escape on a marker returns focus to the map.
- The map and the focused marker always show a visible focus ring.

Sandworm trails and markers drawn on the canvas layer are not Tab stops, since a busy map can have thousands of them.

### Share a pin with a note (#102)

The **Shared pin** card on Hagga Basin, the Deep Desert and the Polar Sink drops a pin and makes a link to it (`features/map/shared-pins.ts` browser-safe, `server/shared-pins.ts`, `components/shared-pin-card.tsx`).

- **Drop a pin** places a pin in the middle of the current view (so it works from the keyboard); clicking the map moves it. Add an optional note (140 characters) and press **Create link**.
- The link is `/map/<map>?share=<id>`. Opening it shows the same map, at the zoom the pin was shared at, centred on the pin, with its note in the status bar and on the card (who dropped it and when it expires). The zoom is stored relative to the fitted map (1 to 64 times), so it means the same on any screen size.
- Anyone signed in with the link can open the pin. Ids are 128 random bits, so pins cannot be listed or guessed.
- Pins expire after seven days. Only the author sees **Remove pin**, and the server checks it: the author's Discord id is stored with the pin but never returned.
- Each member can have 20 active pins and create 10 per hour.

Storage: one JSON document per pin, `arrakis:{map-pins}:pin:<id>`, with a seven-day expiry, and one sorted set per author, `arrakis:{map-pins}:author:<discord id>` (pin ids scored by expiry), for the cap and the author's own list. Both share the `{map-pins}` hash tag, and creating or removing a pin is one Lua script, so the two never disagree, also on Redis Cluster. Pins hold only what the author typed and where they clicked, never Console data. Audit events: `map.pin_shared`, `map.pin_removed`.

The older `?pin=x,y&label=` links (guild operation waypoints) still work and are never stored.

### Measure distance and plan a route (#124)

The **Measure distance** card on Hagga Basin, the Deep Desert and the Polar Sink measures a route across the map (`features/map/route.ts` browser-safe, `components/route-card.tsx`, `components/route-layer.tsx`).

- **Start measuring**, then click the map to add points; **Add point at centre** adds one in the middle of the view, so it works from the keyboard too. A dashed line with numbered dots joins the points. Up to 20 points. **Remove last point** and **Clear route** undo; **Stop measuring** keeps the route and gives clicks back to panning.
- The card shows each leg and the total. Distances are straight lines in world units (Unreal centimetres, so 100 units are 1 metre), the same scale as the Deep Desert's measured sector grid, where one sector is about 2.7 km across.
- Travel times are rough estimates at a steady speed: on foot 20 km/h, sandbike 85 km/h, ornithopter 150 km/h. The Console reports no movement speeds, so these are assumptions, not measurements: the vehicle figures come from a third-party vehicle stats guide that gives no unit and are read as km/h, and the on-foot figure has no source. Terrain, stamina, fuel, boosts and detours are not counted. The speeds are constants in `route.ts`, to be updated once real trips are timed.
- **Copy link** copies `/map/<map>?route=x,y~x,y~...` (whole world units). Opening it shows the same points on the same map. Nothing is sent to the server or stored; the route only lives in the link.

### Spice history per wipe (#123)

The Deep Desert's **Spice by sector** card has a **Wipe** picker. **Now (live)** is the default and shows the fields active right now, as before. **This cycle so far** and each **Cycle ending <date>** entry show every field that bloomed during that cycle, grouped by sector, richest first (most Large fields, then most fields), with the field count, the Large count and when the cycle was last recorded.

- A cycle runs from one Deep Desert wipe to the next. The Deep Desert is wiped by the Coriolis storm (the Console's `coriolisNextCycleAt`, or the weekly schedule while the Console reports none) and by the Tuesday 4:00 AM Eastern reboot, so a cycle ends at whichever comes first. Its id is that end time in milliseconds.
- The leased `spice-history` worker reads the shared Deep Desert world reading every five minutes (the same reading the map and the bot's spice pings use, so no extra Console load) and records each field id once per cycle with its sector, size and first-seen time (`features/map/server/spice-history.ts`, model in `features/map/spice-history.ts`).
- The live spice panel shows an **estimated** pace for new fields: the middle gap between readings that found one in this cycle, after at least three gaps. The game publishes no next spawn time, and readings are five minutes apart.
- The running cycle and the eight before it are kept: `arrakis:{spice-history}:cycles` (sorted set of cycle ids) and one hash per cycle, `arrakis:{spice-history}:cycle:<id>`, written by one Lua script (same Cluster slot), at most 3,000 fields per cycle, ten-week expiry as a safety net. Older cycles are deleted when they leave the kept nine.
- If the cycle end moves by less than three hours while the cycle runs (the Console's storm time shifting, or the Console stopping and the schedule taking over), the worker keeps recording into the same cycle.
- A field that bloomed and was harvested between two five-minute readings is not seen. A Console outage leaves a gap; "last recorded" shows when the cycle was last read. Nothing about players is recorded.

### Resource heatmap (#122)

The Layers list on Hagga Basin, the Deep Desert and the Polar Sink has five heatmap switches, all off by default: **Spice field heatmap**, **Flour sand heatmap**, **Ores & metals heatmap**, **Scrap & wrecks heatmap** and **Plants & fibers heatmap**. Each shades the 500 m cells where that resource type was seen over the last four weeks, darker where it was seen in more of the recorded readings (relative to that type's busiest cell, so a rare resource still shows). A visually hidden summary gives screen readers each type's number of areas and how often its busiest area held it.

- The leased `resource-heatmap` worker takes one reading of each live map every ten minutes from the same shared Console marker reading the map pages use (`readSharedMapRows` in `features/map/server/load-map.ts`), so it adds no Console load beyond one map view. Only the Console's own `spice_active`, `flour_sand`, `ore`, `scrap` and `flora` markers are used; possible spice locations, players, bases and vehicles are ignored, and nothing about players is recorded.
- Per map and UTC day, `arrakis:resource-heatmap:v1:<map>:<day>` counts the readings (`@samples`) and, per `<type>|<cell>`, the readings in which that type was on that cell (each type once per cell per reading). One Lua script writes both; days expire after 29 days; at most 20,000 fields per day. Cells are fixed in world units (`features/map/heatmap.ts`), so map image or bounds changes do not move them.
- A failed reading, or an older Console answering Polar Sink with another map, records nothing, not even its sample, so outages do not water the shares down.
- `GET /api/v2/map/heatmap?map=<live map>` serves every type at once (session, 20 reads per account per minute); each server process keeps a five-minute copy. The map reads it once when the first heatmap switch is turned on.
- The Deep Desert's layout changes at every wipe, so its heatmap blends several layouts: it shows tendencies, not where things are now. Resources gathered between two readings are not seen.

### Named places (#202)

Staff mark trading posts, event spots, meeting places and landmarks on Hagga Basin, the Deep Desert and the Polar Sink (`features/map/named-places.ts` browser-safe, `server/named-places.ts`, `hooks/use-named-places.ts`, `components/named-places-card.tsx`).

- Places are markers under the **Named places** switch in Layers (one sub-switch per kind), so they show up in the map search, the keyboard order and the marker popup (with the note, and "Staff only" on staff places). The **Named places** card lists the map's places with **Show**, which moves the view to the place.
- Staff (moderator tier and up, checked fresh) also see **Add a place**: a draft appears in the middle of the view, a click on the map moves it, then the place gets a name (one line, 60 characters), a kind, who it is shown to (**Everyone** or **Staff only**) and an optional note (200 characters). **Edit** opens the same form at the place, so a place can be renamed, moved or hidden; **Remove** deletes it. Adding a place, measuring a route and dropping a shared pin each use map clicks, so starting one ends the others.
- Every create, edit and removal is written to the audit log (`map.place_created`, `map.place_updated`, `map.place_removed`, with the place's id, map, name and visibility).
- Staff-only places are sent only to readers who are moderator or higher at that moment; if the staff check fails, the reader gets the member view. Members see the card only when the map has places.
- Storage: one no-expiry hash `arrakis:{map-places}:records` (place id to JSON record), at most 300 places across the maps. Each change is one Lua script; edits and removals carry the revision the editor started from, so two staff members never overwrite each other (the second gets "Someone else changed this place").
- Places are dashboard notes only: they are never sent to the game, and the hub maps (Arrakeen, Harko Village) do not have them.

## API

`GET /api/v2/map?map=HaggaBasin|DeepDesert|PolarSink|Arrakeen|HarkoVillage`, `GET /api/v2/map/realtime?map=…`, and the player finder's `GET /api/v2/map/players?map=…` and `POST /api/v2/map/players/sharing`, the resource heatmap's `GET /api/v2/map/heatmap?map=<live map>` (20 reads per account per minute), the spice history's `GET /api/v2/map/spice-history[?cycle=<id>]` (kept cycles, and one cycle by sector; 30 reads per account per minute), and the shared pins' `GET /api/v2/map/pins?id=<id>` (one pin; without `id`, the member's own active pins), `POST /api/v2/map/pins` `{ map, x, y, zoom, note }` and `DELETE /api/v2/map/pins?id=<id>` (author only; writes same origin, 60 reads, 10 creations per hour and 20 removals per minute per account), and the named places' `GET /api/v2/map/places?map=<live map>` (session, 30 reads per account per minute) and `POST /api/v2/map/places` `{ action: create | update | remove, ... }` (moderators and up, same origin, 30 per minute, audited) ([API: server and maps](../api/server.md#maps)). Realtime objects remain limited to Hagga Basin and Deep Desert.
Unknown map names return 400.

## Limitations

Terrain bundles and models ship with the application (`src/assets`); terrain paths are allowlisted. Large worlds are rendered
near the camera only. Data freshness follows Console polling.

Arrakeen and Harko Village show user-supplied game map images and read the signed-in member's linked character position from the Console's player endpoint every 30 seconds while visible. The server verifies the linked character before and after the read and returns no other players. Arrakeen shows an approximate marker throughout the image for testing; a courtyard reading disagreed with the projection, so accuracy can vary. The marker stays visible during a refresh and is cleared when a read fails or the page is hidden.

Arrakeen also offers 49 user-supplied Map Genie location, service and contract markers, grouped by layer with a keyboard-accessible list. Twenty-one of them use positions read from the matching icons on the in-game Arrakeen map; the rest use Map Genie positions corrected with an affine fit against those icons. All were checked against three agent-measured standing positions (within about 3 m; residual about 4 m), so they stay approximate; quest markers may be offset to separate overlapping locations. They are independent of the Console and do not represent live activity.

Category-specific Arrakeen marker icons use the user-supplied atlas and metadata.

### Sandworm trails

Sandworms come from the same realtime layer as storms and NPCs (the Console's `/api/realtime/objects`, read every two seconds; `features/map/utils/realtime.ts`). The feed reports only where each worm is now, so the browser builds the trail itself (`utils/worm-tracks.ts`, `hooks/use-worm-tracks.ts`): every reading of a worm extends its trail, kept for five minutes and at most 150 points per worm and 64 worms, in session storage per map so leaving and returning keeps it. A move over 500 metres or a change of instance starts a new trail. A worm that leaves the feed (dives) keeps a dashed trail until it ages out. Between readings each worm glides in a straight line at constant speed from where it is drawn to its latest reading, over about one polling interval (`hooks/use-gliding-worms.ts`); first sightings, jumps and reduced motion show in place. The popup adds the worm's speed over the last ten seconds and the length and time span of its tracked path. `components/sandworm-layer.tsx` draws the trails (under the markers) and the worm markers; the Sandworms layer switch hides both. No worm history is stored on the server.

The dashboard checks the Console's read-only realtime snapshot for the linked character every three seconds while a match is available, and backs off when it is unavailable. Because agent player objects have no canonical identity, the server only offers an **inferred** position when a fresh ready source and the Console both show exactly one online player in that partition, the linked character matches by pawn ID, and the positions are within 300 metres. A changed link, ambiguous match, unavailable agent, missing player scope, or stale snapshot falls back to the existing Console position. No other player positions or raw agent objects are returned. The matching approach is informed by [MapViewer3D](https://github.com/dev-prophet-code/MapViewer3D/blob/main/docs/Agent-EN.md), with stricter ambiguity handling. Agent player collection and `players:read` plus `realtime:read` scopes are required. With `CONSOLE_REALTIME_STREAM=true` the map follows the character from the Console's realtime stream instead, about five times a second; see [Live map stream](live-map-stream.md). The Overland map was removed (2026-11-17): the Console has no points of interest for it, the realtime agent cannot read its Overmap process, and the Console roster position of an Overland player stayed at the moment of entry for over eight minutes of travel, so any position there would be stale. Restore it only if the Console reports live Overland positions.

Your marker glides between readings: the browser animates it at 10 frames a second over about one polling interval and always ends exactly on the last reading, and it jumps instead when you teleport (more than 500 m), change partition or prefer reduced motion. The positions themselves still come from periodic snapshots, not the Console's 10 Hz SSE stream, so the smoothing does not show detail between readings. A partition with multiple online players deliberately remains on the Console fallback because proximity alone cannot reliably establish identity.

### Sandworm warnings near you (#166)

When a sandworm is moving toward your character, a warning above the map says so with its distance ("Sandworm moving
toward you: 420 m"). `utils/worm-warning.ts` decides it in the browser from the worm trails above and your own
character's position: the live (inferred) position when the map has one, otherwise your character's Console marker.

- It appears only while the map reports your character online (the marker's `online` flag, or a live position).
- A worm counts when it is still reported, its last reading is under 15 seconds old, it is within 600 metres and it has
  come at least 10 metres closer over the last 10 seconds of its trail. With a live position, only worms in the same
  instance (partition) count. The nearest such worm is shown.
- It clears on the next reading once no worm qualifies: the worm turned away, dived, moved out of range or went quiet,
  or your character went offline.
- Nothing is stored or sent: other players' positions are never used, and the warning is a `role="status"` message so
  screen readers announce it without interrupting.

### Where are my vehicles (#165)

The **Where are my vehicles** card in the map sidebar shows your own deployed vehicles on the map you are viewing,
each as a vehicle marker labelled "You" with its fuel and the time its position was seen. Selecting a vehicle in the
list centres the map on it.

- The positions come from the verified fleet read (`GET /api/v2/vehicles/fleet`, the same read as the Vehicles page).
  Every vehicle there was checked against its own permission roster for your linked character, and the card keeps only
  the ones you **own** (roster rank owner). Co-owned and shared vehicles are left out, so only the owner sees them here.
  `features/map/my-vehicles.ts` (pure) filters the report; `hooks/use-my-vehicles.ts` reads it;
  `components/my-vehicles.tsx` draws the card.
- The fleet is read once when you open the card and again only when you press **Refresh**. There is no polling, and the
  result is cleared when you close the card or the page is hidden. Fleet and cargo reads share one budget of 6 per
  minute per member, so a refresh can answer "Fleet check limit reached".
- "Seen" is the time the dashboard read the Console. The Console reports no per-vehicle position time, so every marker
  from one read shows the same time.
- Owned vehicles deployed on another map are counted as "elsewhere", and stored or in-transit vehicles (no position) are
  counted without a marker. When the fleet read could not check every vehicle, the card says the list may be incomplete.
- Nothing is stored. The static vehicle marker for the same vehicle is hidden while the card shows it, so it is not
  drawn twice.

### Guild territory (#164)

Switch on **Guild territory** in the map's layer list (Hagga Basin and Deep Desert) to see which guild holds which
part of the map. Each area a guild holds is washed in that guild's colour with the guild's name on it. An area where
two or more guilds tie is grey with a dashed edge and says "Contested". The layer is off by default and the browser
reads nothing until it is switched on; switching it off forgets the reading.

- **Areas.** Deep Desert areas are whole sectors of the 9×9 grid (C4); Hagga Basin areas are the game's named regions
  (the Regions overlay). An area belongs to the guild whose members own the most live bases in it.
- **Source.** The Console reports no guild on a base, so `features/map/server/territory.ts` joins three reads: the
  guild directory (`GET /api/guilds`, paged), each guild's roster (`GET /api/guilds/{id}/members`) and each member's
  owned bases (`GET /api/players/{id}/bases?access=owner`, permission rank 1, so a co-owned base counts once, for its
  owner's guild). A player listed by two guilds counts for the first.
- **Cost.** That is one request per guild plus one per member (8 at a time, 10 s each), so one reading is shared by
  every viewer through the Redis shared cache: fresh for 30 minutes, kept for 7 days as the last good reading, one
  crawl at a time. If more than a quarter of the rosters or members cannot be read, the crawl is rejected and the last
  good reading stays. Limits: 10 pages of 100 guilds, 500 members per guild, 3,000 members in all.
- **Privacy.** Only the per-area summary is stored and returned: the area, the holding guild's id and name, or
  contested. No base positions, base names, base counts, player ids or character names leave the server, so the layer
  shows who holds a region or sector without pointing at any base.
- **Status.** When some guilds or members could not be read (or a limit was reached), a note above the map says the
  territory may be incomplete; when the reading fails, a note says it could not be read.
- The pure model (areas, ties, colours) is `features/map/territory.ts`; the layer is
  `components/territory-layer.tsx`, read by `hooks/use-territory.ts`. A visually hidden list gives screen readers the
  same "region: guild" facts as the drawing.

## Troubleshooting

Blank map: Console unreachable or no marker scope. 3D is slow: software rendering without a GPU; use the 2D view.

## Related

[Dashboard](dashboard.md) · [Vehicles](vehicles.md)

Harko Village shows the Console's static points of interest (`GET /api/map/poi?map=HarkoVillage`: vendors, CHOAM Exchange, Bank, Imperial Consulate and house representatives) through `/api/v2/map/poi`. The server keeps only subtype and world x/y, never player, base or storage rows, and caches one read for five minutes. Points are projected with a fit made from 12 points matched to the in-game map (about 3 px residual); the same fit places the linked character and the live agent position, which was not yet verified live in Harko Village.

The image-based hub maps (Arrakeen and Harko Village) support drag-to-pan and wheel or button zoom from 100% to 400%, zooming around the cursor like Hagga Basin. Dragging does not start from a marker.

Operational note: the Console's realtime agent only discovers player objects when it scans a map process (at agent start and occasional rescans). A player who joins after the last scan has no agent object, so the dashboard keeps the Console position until the agent rescans. Restarting the agent while a player is online makes that player appear. Verified on 2026-11-17 against a real server: after a restart the agent reported the linked player in `SH_Arrakeen`, its position updated within a second of movement while the Console roster position lagged, and `matchLivePlayer` matched on live data.

## Saved layer sets (#144)

On Hagga Basin, the Deep Desert and Polar Sink, the **Saved layer sets** card above **Layers** saves the current layer
switches under a name (for example "Spice and worms") and switches back to them in one click. Applying a set turns
every layer the map lists on except the ones the set turned off; layers a map no longer has are ignored. **Update**
overwrites a set with the current switches, **Delete** removes it. A member can keep up to five sets across all live
maps; each map lists only its own.

- Sets are stored on the server per account, so they follow the member to every device: one JSON document
  `arrakis:{map-layer-sets}:<discord id>` (`{ revision, sets }`), replaced whole under a UUID revision
  compare-and-set (409 `LAYER_SETS_CONFLICT` when another tab saved first), expiring after 90 days without a read or
  save. Each set keeps only the switched-off layer keys (at most 300, names up to 40 characters), never positions or
  other game data. A damaged document answers 503 instead of reading as empty.
- `GET /api/v2/map/layer-sets` (session, 60/min) returns the member's sets; `POST` (same origin, 16 KiB, 20/min)
  takes `{ action: 'save', revision, id?, name, map, disabled }` or `{ action: 'delete', revision, id }`. Changes are
  audited as `map.layer_sets_updated` (action and count only).
- The per-browser legend memory (`localStorage`) still remembers the last switches on each device; a saved set is
  the cross-device copy.

## Lighter map images (#136)

Map images are sent in the smallest format the browser can show, and browsers keep them between visits.

- **Formats.** `scripts/maintenance/build-map-image-variants.mjs` (uses the existing `sharp` dependency) makes AVIF
  copies of large WebP map images and WebP copies of large PNGs under `src/assets/maps` (images of 32 KB or more),
  keeps a copy only when it is at least 20% smaller than its source (and, for PNGs, an AVIF only when it is smaller
  than the WebP copy), and records each source's SHA-256 and the kept copies in `src/assets/maps/variants.json`.
  The copies are committed: a 4096 px AVIF takes about 40 seconds to encode, far too slow for a request.
- **Results of the current build.** Deep Desert quadrants: 5.4-6.3 MB WebP to 0.39-0.50 MB AVIF (about 92% less, so
  the full-detail Deep Desert map drops from 23.5 MB to 1.8 MB). Arrakeen hub image: 281 KB PNG to 98 KB WebP; Harko
  Village: 135 KB to 34 KB. Hagga Basin's quadrants, both previews and the Polar Sink images gained less than 20% as
  AVIF, so they keep only their WebP originals.
- **Negotiation.** The asset route (`src/pages/api/assets/[...path].ts`) reads the request's `Accept` header and sends
  the smallest listed copy whose type the browser names explicitly (`image/avif`, `image/webp`; wildcards such as
  `*/*` do not count, and `q=0` refuses a type). Otherwise the original is sent. Every response for an image that has
  copies carries `Vary: Accept`, and a copy's ETag ends in its format, so a cache never mixes them up. Only copies
  listed in `variants.json` are served in place of a source. URLs do not change.
- **Caching.** The map asset hash (`NEXT_PUBLIC_MAP_ASSET_REV`, `mapAssetRevision()` in `next.config.ts`) now covers
  everything under `src/assets/maps`, and any `/maps/*` request carrying the current hash (`?v=`, from
  `revisionedMapAsset()` in `features/map/asset-url.ts`) is cached for a year as immutable. The tiles, previews,
  Arrakeen and Harko Village images, the Arrakeen marker atlas and the Polar Sink images use those URLs, so repeat
  visits load them from the browser cache without a request; a release that changes any map image changes the hash.
  Requests without the hash keep the one-hour cache with ETag revalidation.
- **Keeping copies current.** Run `node scripts/maintenance/build-map-image-variants.mjs` (or with
  `--only deep-desert/0-0.webp,arrakeen.png`) after adding or replacing a map image. `tests/api/map-image-variants.test.ts`
  fails when a source no longer matches its recorded hash, a copy is missing or not smaller, or a copy on disk is not
  listed.
- **Not covered.** Item icons (`/items/*`, 2,727 PNGs) are unchanged: converting them saves about 15% as WebP and
  would need their URLs or a runtime encoder, which this change does not add.

## Bot `/whereami` (#113)

`GET /api/v1/bot/whereami?userId=&guildId=&username=&roles=` (Bearer `BOT_API_TOKEN`, 60 a minute overall and 4 a minute per member) answers the bot's `/whereami` for the member who ran it. Code: `features/bot/server/whereami.ts`, place names in `features/map/place.ts`.

- **Own character only.** The character comes from a fresh Discord adapter link check, never from the bot, and the link is checked again after the Console reads; a relink in between answers `unavailable`.
- **Online or just logged out.** The Console directory row (`GET /api/players?q=<actor id>&status=all`) must report the game status `Online`, or a `last_seen` at most 15 minutes old. An older or missing `last_seen` answers `offline` with `lastSeenAt` and no position. `last_seen` without a time zone is read as UTC.
- **Same rule as the live map for positions.** Only for `DISCORD_GUILD_ID` and only over an encrypted Console connection (HTTPS, or HTTP on this machine); otherwise `disabled`, before any read.
- **Position.** `GET /api/players/<actor id>/position` is the game's stored transform, which the game rewrites about once a minute while the character is in the world and keeps after logout, so it can be up to a minute behind. Coordinates are rounded to whole world units.
- **Named place.** Hagga Basin and Polar Sink use the game's named regions; a spot outside every region is "near" the region with the closest edge. The Deep Desert uses the sector (`E5`) and whether its row is PvP. Arrakeen and Harko Village are named after the hub. A map the dashboard does not draw (a dungeon or instance) answers `map: null` and `place: null`.
- **Link.** `url` opens that map's live map page (`/map` when the map is not drawn), where a signed-in member sees their own position while online.

Statuses: `ok`, `offline`, `unlinked`, `unavailable` (link check or Console read failed, or no stored position), `disabled` and `limited` (429). Nothing is stored. Shared examples: `tests/fixtures/bot-api/whereami.json`.

## Coriolis storm overlay (#201)

While the storm is building or at its peak (the same timing as the bot's storm panel), the Deep Desert live map is tinted and shows the stage and a countdown to the wipe. The game reports no storm outline, so the whole map is covered.

## Game database pages

PvP hot spots are covered in [PvP hot spots and explorers](game-records.md).

## Players in town

The Service status page shows how many players are in Arrakeen and Harko Village. Counts only, never names; the card is hidden when the console cannot say.
