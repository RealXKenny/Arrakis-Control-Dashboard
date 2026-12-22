# Dashboard: portal, status and market

## Purpose

The signed-in landing area and the community-wide views of the world.

## Pages

| Page      | Route        | Shows                                                                                                                 |
| --------- | ------------ | --------------------------------------------------------------------------------------------------------------------- |
| Landing   | `/`          | Public product introduction, feature overview and the way in ([below](#landing-page))                                 |
| Portal    | `/`          | World briefing (map markers, exchange stats, Landsraad), population and population history chart, your guild          |
| Market    | `/market`    | CHOAM exchange items, aggregated by item, with prices (full precision), listings and "my listings" for your character |
| Changelog | `/changelog` | Public release notes parsed from `CHANGELOG.md`                                                                       |

## Requirements and permissions

The portal supports [customizable widgets](portal-widgets.md): private order/visibility settings, comfortable or compact density, and personal/full presets. With no saved layout, a character without a reported guild receives the compact personal briefing. Guild members retain the full overview by default. All eight existing panels remain available in either preset editor.

Public pages keep the topbar minimal when signed out: branding and Sign in, including mobile. Signed-in visitors retain the workspace navigation, which now starts with Home, and see Open dashboard actions on the landing page instead of Discord sign-in prompts. The login page redirects an existing valid session to the dashboard.

Sign-in plus the member role. Data comes from the Console with `DUNE_API_KEY` (Read on players, exchange, maps, landsraad;
see [Dune Console](../configuration/dune-console.md#suggested-key-scopes)). **My listings only ever shows orders that belong to
the linked character**, and seller player IDs from the Console never reach the browser.

## How it works

The portal reads through a snapshot/data provider that caches Console responses in Redis (`arrakis:dashboard:snapshot`,
`arrakis:read:v1:*`) so many members do not multiply Console load. Population is sampled in the background and stored for the
history chart. Reads are budgeted (120/min per client, `API_GLOBAL_READ_LIMIT` globally; [rate limiting](../configuration/rate-limiting.md)).

## Landing page

`/` is public and server-rendered. It is built from `src/features/landing/`:

| File                           | Role                                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `content.ts`                   | Every word and link on the page: hero, overview, featured capabilities, capability grid, operator notes |
| `components/landing-page.tsx`  | The page: hero, overview, features, more capabilities, operators, final call to action                  |
| `components/illustrations.tsx` | Three labelled layout illustrations (dashboard, map, guild roster)                                      |
| `src/app/page.tsx`             | Route entry plus page metadata (title, description, Open Graph and Twitter preview)                     |

**Discord link card.** When a dashboard link is posted in Discord, Discord shows a Components V2 card instead of the plain Open Graph preview: title and logo, a short description, three feature lines, a small footer and link buttons to sign in, the map and the changelog. `src/features/landing/discord-embed.ts` builds it and the root layout puts it in `<head>` as `<script id="discord:component-embed" type="application/json">` ([Discord's component embeds](https://docs.discord.com/developers/link-previews/component-embeds)). Every page shares the one card; the Discord Activity page has none. It needs `APP_URL` because every URL in it must be absolute; without it, and for any client that can't show component embeds, the Open Graph tags are the fallback. Discord rejects the whole card if it breaks a rule (one top-level container, at most 40 components, link buttons only, 3,000 bytes), so `tests/unit/landing/discord-embed.test.ts` checks those, and the same truthfulness rules as `content.ts` apply to its words. Discord caches a preview for about 30 minutes; check changes with the [Embed Debugger](https://discord.com/developers/embeds).

**Call to action.** Signed-out visitors get "Sign in with Discord" (`/login`, the existing sign-in flow); signed-in members get "Open dashboard" (`/`, the Portal). The only thing the page learns about a visitor is whether a session exists. A failing session lookup counts as signed out, so a storage problem cannot take the public page down.

**Keeping the content true.** Edit `content.ts`, not the markup. Say only what the running product does, check each claim against `docs/features/` and the code behind its route, and leave out anything unfinished (Community Events and Service Status are not on the page until released). No statistics, counts or testimonials: the illustrations show layout, never data. Feature links go to signed-in routes on purpose, so a signed-out visitor is sent to sign in first; labels describe the feature and never promise to open it directly. `tests/unit/landing/landing-page.test.ts` checks every link against the routes in `src/app/`, rejects known obsolete phrases and invented figures, and confirms nothing about the signed-in member reaches the page.

**The casino is described as it is:** real in-game Solaris, closed by default until a server administrator switches it on. There is no demonstration mode.

**Illustrations, not screenshots.** The fixture world that the browser tests run against is mostly empty (no spice conditions, no markers), so screenshots of it would misrepresent the product. The illustrations are drawn from the dashboard's own design primitives, are hidden from assistive technology, and carry the caption "Illustration of the layout. It shows no real data." If real screenshots are added later, capture them from a populated test server with a sanitised account, serve them through the asset route (add the directory to its allowlist in `src/pages/api/assets/[...path].ts`, with a strict filename pattern and a test), and give them real alt text.

**Accessibility.** One `h1`; every section is a landmark named by its heading; decorative illustrations are `aria-hidden` and captioned; links keep their accessible names (a stretched-link pattern makes whole capability cards clickable while the link name stays the title); animation is a single gentle entrance that the global reduced-motion rule switches off; body text is sand on obsidian well above AA contrast. `tests/browser/landing.spec.ts` runs axe (WCAG 2 A and AA) on the page signed in and out at desktop and phone widths, walks the keyboard order, and checks that every width from 320px to ultrawide scrolls only vertically.

**Screenshots.** `tests/browser/landing.spec.ts` writes screenshots (desktop, mobile, 320px, hero, features, topbar with Home, Home after navigating from a nested route) to `test-results/landing/` on every run. That folder is ignored by Git and cleared at the start of each Playwright run, so look at them straight after running `npx playwright test tests/browser/landing.spec.ts`.

### Home in the topbar

Home is the first entry of the shared navigation inventory (`src/components/navigation/nav-config.ts`, `href: '/'`, `exact: true`), so the desktop bar, the active-state logic and the tests all use one source. It is shown to signed-in members only: the signed-out topbar stays branding plus Sign in, as before.

- **Desktop (from 1280px):** an icon and "Home" first in the primary navigation. It is the current page (`aria-current="page"`) only on `/`, never on dashboard routes.
- **Below 1280px:** the primary navigation is hidden, so a compact Home control sits beside notifications and the menu: icon only on phones, icon and label from 768px, always a 44px touch target with a visible focus ring. The mobile menu does not repeat it.
- **Under 360px** the header shows only the logo mark so the three controls keep full-size targets; the link still has the accessible name "Arrakis Control home". Between 360px and 400px the wordmark is tighter.
- Navigation uses the normal client-side link (a full document load only where a route has its own document policy, today `/status`). It works identically from every dashboard section; `tests/browser/landing.spec.ts` clicks it from the portal, character, holdings, vehicles, market, guilds, map, Live Chat, the casino and the base pages.

### Phone tab bar (#132)

Below 768px signed-in members get a tab bar fixed to the bottom of the screen (`src/components/navigation/phone-tab-bar.tsx`, a navigation landmark named "Most used pages") with one tap to the **Portal**, the **Map** (the live map), the **Bank**, the **Inbox** and **Menu**, which opens the same navigation drawer as the header's menu button and returns focus to the tab when it closes.

- The tabs come from the same navigation inventory as the header and sidebar (no second route list), so a destination that the inventory hides behind a feature flag is left out of the bar too. The bank tab is always there, like the bank's menu entry; while `BANK_ENABLED` is off the Bank page itself says so. The current page's tab is marked `aria-current="page"`.
- From 768px the bar is hidden (`display: none`) and the header navigation takes over. Signed-out visitors never get it.
- **Safe areas.** The bar pads its bottom by `env(safe-area-inset-bottom)` (and its sides by the left and right insets), so on phones with a gesture bar or home indicator the tabs sit above it. Where the browser reports no inset the padding is zero. The page reserves the same height (`--phone-tab-bar-space` on `body`), so the bar never covers the end of a page or the footer, and the sound notice in the bottom corner is lifted above it.
- `tests/browser/phone-tab-bar.spec.ts` checks the tabs, the current-page marking, that the footer ends above the bar, the Menu tab and focus return, axe (WCAG 2 A and AA) at 375px and that the bar is hidden at 1024px and for signed-out visitors.

### Dropdown menus

Every desktop navigation category (Assets, Bases, Guilds, Casino and More) uses the same wide panel with an amber introduction card and link columns. Casino games sit beside the wallet and account destinations rather than forming one long narrow list. Panels stay within the viewport; More includes lower-priority destinations below 1920px, while the mobile drawer retains its collapsible sections. Notifications and account controls keep their compact utility menus.

### Colour variables

Plain CSS (`globals.css`, the map and casino stylesheets) reads the palette as `var(--color-spice-400)` and so on. Tailwind v4 does not turn JS-config colours into CSS variables on its own, so `src/styles/tokens.css` defines them, mirroring `tailwind.config.ts`. Without them the declarations are invalid and silently lost: no focus ring, unstyled primary buttons, uncoloured eyebrows. `tests/unit/styles/tokens.test.ts` fails if the tokens drift from the config or if any stylesheet reads a variable that is not defined.

## Status API

`GET /api/server/status` returns real counts to anonymous visitors and nothing else ([API](../api/server.md#server-status)).

## Limitations

Values are only as fresh as the Console reports and the cache allows. Features the Console does not support (an unreachable
exchange, no realtime agent) are reported as unavailable instead of failing the page.

## Troubleshooting

Empty portal or market: [Console connection](../troubleshooting/console-connection.md). Slow pages: [performance](../troubleshooting/common-issues.md#performance).

## Related

[Maps](maps.md) · [Player pages](player-management.md) · [API](../api/server.md)

## Service status

Signed-in members open **Service status** (`/status`) to see a live board of everything Arrakis Control can check itself. The `status-checks` background worker runs once a minute and records:

| Row                                                                                                               | How it is checked                                                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Game server, Map servers, Game database, RabbitMQ, Game chat router, Director, Server gateway, Funcom server list | One read of the Console's `/api/server/status`: the overall state, each map server's state, the Docker containers (`dune-postgres`, `dune-rmq-game`, `dune-rmq-admin`, `dune-text-router`, `dune-director`, `dune-server-gateway`) and their listeners, and the Funcom/FLS summary          |
| Console API                                                                                                       | Whether that read answered, and how fast                                                                                                                                                                                                                                                    |
| Live map feed                                                                                                     | `/api/realtime/objects`: at least one ready source and a snapshot under two minutes old                                                                                                                                                                                                     |
| Dashboard, Redis                                                                                                  | The worker itself, and a Redis `PING`                                                                                                                                                                                                                                                       |
| Discord bot, Bot database, Discord chat bridge, Music player                                                      | The bot's check-in, `POST /api/v1/bot/heartbeat` (Bearer `BOT_API_TOKEN`) once a minute: Discord gateway state and ping, PostgreSQL health, whether the chat bridge is connected to RabbitMQ and whether a Lavalink node is available. No check-in for three minutes shows the bot as down. |

Each row is operational, degraded, down, unknown or not set up (left out of the overall state and uptime). Every minute counts toward a per-day Redis hash (`arrakis:status:v1:day:<date>`, kept 92 days), so the page shows a bar per day for the last 90 days (30 on phones) and uptime weighted by minutes; degraded minutes count as up. State changes go to a sorted set of the last 200 changes within 30 days. The page reads `/api/v2/status` (session, 30 reads per account per minute) and refreshes every minute while visible. A board older than five minutes says it may be out of date.

Below the board, **Discord bot, last 24 hours** (#95) charts the bot's commands and errors per hour, average gateway ping and peak memory per hour from the same check-ins (bot 2.1.1 or later reports command counts). Operators can scrape the same numbers from `/api/metrics`; see [monitoring](../administration/monitoring.md).

When staff pause a Discord bot module on **Admin > Discord bot**, the board lists it under **Paused bot features** with the time it was paused (each module keeps its own pause time in the switches record; switches saved before 2.0.43 show the time of their last change). The list never says who paused it, and a module drops off as soon as it is resumed (within the board's 30-second cache).

The same worker also records the health observation for the health and restart timeline, so the Console status is read once per minute, not twice. No third-party frame or script is involved; the old HetrixTools report and its `iframe-resizer` helper were removed in 2.0.23.

## Christmas

`HOLIDAY_THEME` controls the seasonal looks (`auto` by default). With the Christmas look on:

- A banner counts down from December 1 to 12:00 AM Eastern Time on December 25. On December 25 it offers a gift to unwrap: a thank-you message and a keepsake card, with no in-game reward. It is gone from December 26 and returns the next December. The dates are in `src/features/holiday/event.ts`.
- Santa's sleigh flies across now and then. It never blocks clicks, and it stays away when motion is reduced.
- The corner pines (wider screens only) flicker light by light.

To preview another moment while developing, set `HOLIDAY_CLOCK`, for example `2026-12-25T12:00:00-05:00`. It is ignored in production.

## New Year countdown

From December 26 to midnight New York time on January 1, a strip under the top bar counts down to the New Year.
