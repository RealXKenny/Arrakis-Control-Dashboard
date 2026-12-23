import '../lib/assert-server';
import { z } from 'zod';
import { KOFI_DEFAULT_PAGE, KOFI_WIDGET_PATTERN } from '../features/support/kofi';

/**
 * Canonical server environment contract for the dashboard.
 *
 * This module is the single source of truth for environment validation
 * for both App Router and legacy Pages Router modules. It may only be imported from
 * server-side code — `assert-server` throws at module load otherwise — so
 * secrets (DUNE_API_URL, DUNE_API_KEY, DUNE_ADAPTER_TOKEN, Redis credentials)
 * can never reach a client bundle.
 *
 * Posture: parsing is strict about *shape* (malformed values fail loudly
 * without echoing their values) but permissive about *presence*, because
 * builds and tests must run without deployment secrets. `validateProductionEnv()`
 * closes the gap at runtime: in NODE_ENV=production it requires the full
 * secret set before the server accepts traffic (invoked from
 * src/instrumentation.ts during startup).
 */

/** Default community Discord invite; override with DISCORD_INVITE_URL. */
export const DEFAULT_DISCORD_INVITE_URL = 'https://discord.gg/crimsonskies';

const redisUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return (
      ['redis:', 'rediss:'].includes(url.protocol) &&
      Boolean(url.hostname) &&
      !url.hash &&
      !url.search &&
      /^\/(\d+)?$|^$/.test(url.pathname)
    );
  });

const serverEnvSchema = z.object({
  LOG_LEVEL: z.enum(['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL']).default('INFO'),
  // Read straight from process.env by the logger, so a bad value never blocks logging; listed here for validation.
  LOG_COLOR: z.enum(['auto', 'always', 'never']).default('auto'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  SERVER_HOSTNAME: z
    .string()
    .trim()
    .min(1)
    .refine((value) => !/[\s\u0000-\u001f\u007f]/u.test(value))
    .default('127.0.0.1'),
  SERVER_PORT: z.coerce.number().int().min(1).max(65_535).default(2008),
  API_MAX_CONCURRENCY: z.coerce.number().int().min(1).max(10_000).default(100),
  /** Reverse proxies in front of the app. Rate limits trust only the X-Forwarded-For entry the last of them appended. */
  TRUSTED_PROXY_COUNT: z.coerce.number().int().min(0).max(5).default(1),
  /**
   * New sign-in alerts (#139): the request header in which the reverse proxy reports the visitor's two-letter country,
   * shown as the rough location (for example `cf-ipcountry` behind Cloudflare). Unset shows no location. Only set it
   * when the proxy always writes this header itself, or visitors could choose the country their alert shows.
   */
  SIGN_IN_COUNTRY_HEADER: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z][a-z0-9-]{0,63}$/)
    .optional(),
  API_GLOBAL_READ_LIMIT: z.coerce.number().int().min(1).max(100_000_000).default(2400),
  /** Server-only HMAC secret for marketplace owner keys. Optional: derived from AUTH_SECRET when absent. */
  OWNER_KEY_SECRET: z.string().min(32).max(256).optional(),
  /** Security audit trail: readable entries on stdout and structured records in a bounded Redis sorted set. */
  AUDIT_LOG_STDOUT: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
  AUDIT_LOG_REDIS: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
  AUDIT_LOG_RETENTION_DAYS: z.coerce.number().int().min(1).max(3650).default(90),
  /** Days a closed ticket's transcript stays on the dashboard (#78); the Redis key expires after that. */
  TICKET_TRANSCRIPT_RETENTION_DAYS: z.coerce.number().int().min(1).max(3650).default(365),
  AUDIT_LOG_MAX_ENTRIES: z.coerce.number().int().min(100).max(1_000_000).default(10_000),
  BOT_API_TOKEN: z.string().min(32).max(256).optional(),
  /** Dune Console base URL. Privileged operations and season delivery additionally require HTTPS or loopback HTTP. */
  DUNE_API_URL: z.string().url().optional(),
  /** The server-only Console credential for reads and season delivery. */
  DUNE_API_KEY: z.string().min(1).optional(),
  /** Bearer token for the Console's Discord adapter. The adapter accepts only its own token, never DUNE_API_KEY. */
  DUNE_ADAPTER_TOKEN: z.string().min(1).optional(),
  /** Default Console read timeout in milliseconds. Writes keep their own longer limit; probes keep their shorter one. */
  DUNE_API_TIMEOUT_MS: z.coerce.number().int().min(1_000).max(120_000).optional(),
  /** How long a shared dungeon leaderboard reading counts as fresh before one background refresh is allowed. */
  DUNGEON_LEADERBOARD_REFRESH_SECONDS: z.coerce.number().int().min(60).max(3_600).default(300),
  /**
   * Weekly Solaris leaderboard prizes, one whole amount per place ("500000,250000,100000"). Empty turns prizes off; the
   * weekly ranking still runs. Prizes are paid automatically once the winner is offline; winners can also collect from the Solaris leaderboard page.
   */
  SOLARIS_WEEKLY_PRIZES: z
    .string()
    .trim()
    .regex(/^(?:[1-9]\d{0,9}(?:\s*,\s*[1-9]\d{0,9}){0,9})?$/, 'Up to ten whole amounts, comma separated')
    .default(''),
  /**
   * How often (seconds) the Solaris balances of characters online right now are read again for the Solaris leaderboard
   * and its weekly race, between the full crawls. 0 turns it off. Only online characters are read, so the cost grows
   * with the number of players in the game, not the size of the roster.
   */
  SOLARIS_LIVE_SECONDS: z.coerce.number().int().min(0).max(600).default(30),
  /**
   * The portal finds a member's guild in one shared index of every guild roster, re-read every 10 minutes. When a member
   * is missing from it and it is older than this many seconds, it is re-read at once (one shared rebuild), so a new
   * recruit sees their guild quickly. 0 re-reads on every miss.
   */
  GUILD_INDEX_MISS_SECONDS: z.coerce.number().int().min(0).max(600).default(60),
  /**
   * Minutes between automatic learning runs of the base backup converter: each run exports every base never learned
   * from the Console and every base learned over six hours ago, and learns their piece types and the current game version. Newly
   * placed bases are also picked up between runs. 0 turns the schedule off; conversions still learn from the member's own base when it has unknown pieces.
   */
  BASE_BACKUP_AUTO_LEARN_MINUTES: z.coerce.number().int().min(0).max(1440).default(30),
  /**
   * Weekly dungeon runs leaderboard prizes, one whole amount per place ("500000,250000,100000"), paid in Solaris. Empty
   * turns prizes off; the weekly ranking still runs. Prizes are paid automatically once the winner is offline.
   */
  DUNGEON_WEEKLY_PRIZES: z
    .string()
    .trim()
    .regex(/^(?:[1-9]\d{0,9}(?:\s*,\s*[1-9]\d{0,9}){0,9})?$/, 'Up to ten whole amounts, comma separated')
    .default(''),
  /**
   * Weekly PvP race prizes (most player kills this week), one whole Solaris amount per place ("500000,250000,100000").
   * Credited to the winner's player bank when they collect it on the PvP page. Empty turns prizes off.
   */
  PVP_WEEKLY_PRIZES: z
    .string()
    .trim()
    .regex(/^(?:[1-9]\d{0,9}(?:\s*,\s*[1-9]\d{0,9}){0,9})?$/, 'Up to ten whole amounts, comma separated')
    .default(''),
  /**
   * Weekly playtime race prizes (most time played this week), one whole Solaris amount per place. Credited to the
   * winner's player bank when they collect it on the Playtime page. Empty turns prizes off.
   */
  PLAYTIME_WEEKLY_PRIZES: z
    .string()
    .trim()
    .regex(/^(?:[1-9]\d{0,9}(?:\s*,\s*[1-9]\d{0,9}){0,9})?$/, 'Up to ten whole amounts, comma separated')
    .default(''),
  /**
   * Achievement rewards: whole Solaris amounts for achievement tiers 1 to 4 ("10000,50000,250000,1000000"), credited
   * to the member's player bank (needs `BANK_ENABLED`). Discord Bronze/Silver/Gold use tiers 1 to 3. `0` turns one
   * tier off; empty turns every reward off while achievements still unlock.
   */
  ACHIEVEMENT_TIER_REWARDS: z
    .string()
    .trim()
    .regex(/^(?:(?:0|[1-9]\d{0,9})(?:\s*,\s*(?:0|[1-9]\d{0,9})){0,3})?$/, 'Up to four whole amounts, comma separated')
    .default('10000,50000,250000,1000000'),
  /**
   * Daily login streak rewards: whole Solaris per streak day, day 1 first ("5000,10000,…,50000"); days past the list
   * earn the last amount. Credited to the player bank when the member collects them (needs `BANK_ENABLED`). Empty turns
   * rewards off; streaks are still tracked and shown. The default is the ramp Kenny chose on 2026-12-12.
   */
  LOGIN_STREAK_REWARDS: z
    .string()
    .trim()
    .regex(/^(?:[1-9]\d{0,9}(?:\s*,\s*[1-9]\d{0,9}){0,29})?$/, 'Up to thirty whole amounts, comma separated')
    .default('5000,10000,15000,20000,25000,30000,50000'),
  /**
   * Seasons (#31): offer "earn faction reputation" personal objectives. Off unless `true`. Each verification then also
   * reads the character's factions, and the objective is only offered when the Console's factions answer names the
   * linked character and reports the `factions` capability, as progression and journey already do.
   */
  SEASON_REPUTATION_OBJECTIVES: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /**
   * Christmas advent calendar (`/advent`): one free in-game item per door from December 1 to 25, each door opening at
   * 12:00 AM Eastern Time. On unless `false`. Items are delivered through the Console while the character is offline.
   */
  ADVENT_CALENDAR: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
  /**
   * The site's Christmas look (lights along the top bar, falling snow, festive accents). `auto` shows it from December 1 to January 1
   * (Eastern Time); `on` and `off` force it.
   */
  ANNIVERSARY_DATE: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  HOLIDAY_THEME: z.enum(['auto', 'on', 'off', 'christmas', 'new-year']).default('auto'),
  /**
   * First-visit tour (#121): `on` opens the dashboard tour once for every signed-in member who has not finished or
   * skipped it, including members who signed up before it existed; `off` stops it opening by itself (members can
   * still start it from the account menu). See src/features/tour/.
   */
  FIRST_VISIT_TOUR: z.enum(['on', 'off']).default('on'),
  /**
   * Cache warm-up after start (#176): `on` fills the most used shared readings (Portal world, Service status,
   * leaderboards, roadmap) in the background right after the dashboard starts, within two minutes and without delaying
   * any page; `off` leaves them to the first visitors. See src/server/warmup.ts.
   */
  CACHE_WARMUP: z.enum(['on', 'off']).default('on'),
  /**
   * Ko-fi's floating "Support me" button on every site page: the Ko-fi page name, or `off` to remove the button and its
   * origins from the CSP. Empty means the default page. See src/features/support/kofi.ts.
   */
  KOFI_WIDGET: z
    .string()
    .trim()
    .refine((value) => value === '' || KOFI_WIDGET_PATTERN.test(value))
    .default(KOFI_DEFAULT_PAGE),
  /**
   * Verification token from Ko-fi's API page (More > API > Webhooks). Ko-fi sends it in every webhook to
   * /api/v2/support/kofi; unset turns that endpoint off. See src/features/support/server/kofi-donations.ts.
   */
  KOFI_VERIFICATION_TOKEN: z.string().trim().min(16).max(256).optional(),
  /**
   * Twitch channels shown on the Streaming now page, with an app's client ID and secret. All three unset leaves the
   * page saying it is not set up. The bot reads the same names for its go-live posts.
   */
  TWITCH_CHANNELS: z.string().trim().max(2_600).optional(),
  TWITCH_CLIENT_ID: z.string().trim().max(100).optional(),
  TWITCH_CLIENT_SECRET: z.string().trim().max(100).optional(),
  /** Public roadmap: GitHub issues carrying ROADMAP_LABEL in these public repositories, refreshed at this interval. */
  ROADMAP_REPOSITORIES: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}(?:\s*,\s*[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}){0,4}$/)
    .default('RealXKenny/Arrakis-Control-Dashboard,RealXKenny/Arrakis-Control-Bot'),
  ROADMAP_LABEL: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9 :._-]{1,50}$/)
    .default('roadmap'),
  ROADMAP_REFRESH_SECONDS: z.coerce.number().int().min(300).max(86_400).default(1_200),
  /**
   * Serve bot release notes merged to this repository's `main` on GitHub before the next dashboard release ships them
   * (the bot's Dashboard Changelog Sync merges them there). `false` serves only the notes bundled with this release.
   */
  BOT_CHANGELOG_LIVE: z.enum(['true', 'false']).default('true'),
  /** Signing secret of the Dune Docker (RedBlink Console) Generic JSON webhook; unset turns /api/v2/updates/dune-docker off. */
  DUNE_WEBHOOK_SECRET: z.string().min(16).max(256).optional(),
  /**
   * Read-only login on the game server's PostgreSQL, for PvP hot spots and the exploration leaderboard. Unset turns
   * both off.
   */
  GAME_DATABASE_URL: z
    .string()
    .regex(/^postgres(ql)?:\/\//)
    .max(1024)
    .optional(),
  /**
   * Console admin password, used only by that webhook to start an update (Console API keys can never start one). Sent
   * only over HTTPS or to a private address.
   */
  DUNE_ADMIN_PASSWORD: z.string().min(1).max(512).optional(),
  /** Which Dune Docker updates the webhook installs: "game,console" (default), "game", "console" or "off". */
  DUNE_AUTO_UPDATE: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^(off|game|console|game,\s*console|console,\s*game)$/)
    .default('game,console'),
  /** HMAC secret of the GitHub release webhook; unset turns the webhook endpoint off. */
  UPDATE_WEBHOOK_SECRET: z.string().min(32).max(256).optional(),
  /** Optional read-only GitHub token (public repository read access only). Raises the anonymous rate limit. */
  ROADMAP_GITHUB_TOKEN: z
    .string()
    .min(20)
    .max(255)
    .regex(/^[A-Za-z0-9_]+$/)
    .optional(),
  /**
   * Solaris Exchange: real Solaris deposits, withdrawals and play. Off unless explicitly set to `true`; the server
   * refuses every wager and transfer while it is off. See docs/features/solaris-exchange.md before enabling.
   */
  CASINO_SOLARIS_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /**
   * Player bank: members store Solaris and items from their offline game character in a dashboard vault. Off unless
   * explicitly set to `true`; the server refuses every deposit and withdrawal while it is off. See docs/features/bank.md.
   */
  BANK_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /** Largest single wager (whole Solaris) and largest payout of one round. Conservative defaults; raise deliberately. */
  CASINO_MAX_WAGER: z.coerce.number().int().min(1).max(1_000_000_000_000).default(10_000),
  CASINO_MAX_PAYOUT: z.coerce.number().int().min(1).max(1_000_000_000_000).default(1_000_000),
  /**
   * Weekly community jackpot (#126): basis points of each settled round's opening wager added to the week's pot
   * (100 = 1%, at most 1,000 = 10%), taken from what the house keeps. 0, the default, switches the jackpot off. The
   * pot is paid into the winner's player bank, so it also needs `BANK_ENABLED`; see docs/features/solaris-exchange.md.
   */
  CASINO_JACKPOT_SHARE_BPS: z.coerce.number().int().min(0).max(1_000).default(0),
  /**
   * Poker Discord Activity: play-money Texas Hold'em embedded in Discord. Off unless `true`. Needs the bot's own
   * Discord application (`DISCORD_CLIENT_ID`/`DISCORD_CLIENT_SECRET`), `DISCORD_BOT_TOKEN` and Redis. Chips are never
   * Solaris or real money. See docs/features/poker-activity.md.
   */
  POKER_ACTIVITY_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /**
   * Live map (#33): follow your own character from the Console's realtime stream (about five updates a second) instead
   * of polling every three seconds. Off unless `true`. Needs a Console key with Realtime Data and Players read.
   */
  CONSOLE_REALTIME_STREAM: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /** Optional live game chat. The bridge and web publisher share the bot-compatible game broker protocol. */
  CHAT_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  RABBITMQ_URL: z
    .string()
    .url()
    .refine((value) => ['amqp:', 'amqps:'].includes(new URL(value).protocol))
    .optional(),
  CHAT_BRIDGE_FUNCOM_ID: z.string().min(1).max(200).optional(),
  CHAT_DISCORD_BOT_FUNCOM_ID: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine((value) => !/[\u0000-\u001f\u007f]/u.test(value))
    .optional(),
  CHAT_BRIDGE_DISPLAY_NAME: z.string().min(1).max(80).optional(),
  CHAT_SERVERS: z.string().min(2).max(32_768).optional(),
  /** Also show proximity (nearby) game chat heard on the configured maps. Read-only; off by default. */
  CHAT_PROXIMITY_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /** Guild chat (guild and party are one channel in game): each linked member sees and writes in their own guild's chat. */
  CHAT_GUILD_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  RABBITMQ_CA_FILE: z.string().min(1).max(4096).optional(),
  RABBITMQ_TLS_ENABLED: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true')),
  RABBITMQ_TLS_CA: z.string().min(1).max(262_144).optional(),
  RABBITMQ_TLS_CERT: z.string().min(1).max(262_144).optional(),
  RABBITMQ_TLS_KEY: z.string().min(1).max(65_536).optional(),
  RABBITMQ_TLS_CA_PATH: z.string().min(1).max(4096).optional(),
  RABBITMQ_TLS_CERT_PATH: z.string().min(1).max(4096).optional(),
  RABBITMQ_TLS_KEY_PATH: z.string().min(1).max(4096).optional(),
  RABBITMQ_TLS_REJECT_UNAUTHORIZED: z
    .literal('true')
    .default('true')
    .transform(() => true as const),
  RABBITMQ_TLS_SERVERNAME: z.string().min(1).max(253).optional(),
  /** Legacy setting accepted for compatibility; receive queues are always broker-generated. */
  CHAT_BRIDGE_QUEUE: z
    .string()
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/)
    .default('arrakis.dashboard.chat.v1'),
  CHAT_BRIDGE_PREFETCH: z.coerce.number().int().min(1).max(100).default(20),
  CHAT_BRIDGE_HEALTH_HOST: z.string().min(1).max(253).default('127.0.0.1'),
  CHAT_BRIDGE_HEALTH_PORT: z.coerce.number().int().min(1).max(65_535).default(2010),
  CHAT_HISTORY_MAX_MESSAGES: z.coerce.number().int().min(50).max(100_000).default(10_000),
  CHAT_HISTORY_RETENTION_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  CHAT_MESSAGE_MAX_CHARS: z.coerce.number().int().min(100).max(1_800).default(1_000),
  CHAT_SEND_RATE_LIMIT: z.coerce.number().int().min(1).max(1_000).default(10),
  CHAT_SERVER_SEND_RATE_LIMIT: z.coerce.number().int().min(1).max(10_000).default(60),
  CHAT_SEND_RATE_WINDOW_SECONDS: z.coerce.number().int().min(1).max(300).default(10),
  DISCORD_CLIENT_ID: z.string().min(1).optional(),
  DISCORD_CLIENT_SECRET: z.string().min(1).optional(),
  APP_URL: z.string().url().optional(),
  /** Bearer token for `/api/metrics` (Prometheus). Unset turns the endpoint off. At least 32 random characters. */
  METRICS_TOKEN: z.string().min(32).max(256).optional(),
  /** Seals sign-in state (state + PKCE verifier) and the stored Discord refresh token. At least 32 random characters. */
  AUTH_SECRET: z.string().min(32).max(256).optional(),
  DISCORD_GUILD_ID: z.string().min(1).optional(),
  /** Public invite shown on the landing and sign-in pages. `off` hides the links. */
  DISCORD_INVITE_URL: z
    .string()
    .trim()
    .regex(/^(?:off|https:\/\/(?:discord\.gg|discord\.com\/invite)\/[A-Za-z0-9-]{2,64})$/)
    .default(DEFAULT_DISCORD_INVITE_URL),
  VERIFIED_MEMBER_ROLE_ID: z.string().min(1).optional(),
  /** Optional moderator roles; these do not confer access outside moderation. */
  MODERATOR_DISCORD_ROLE_IDS: z
    .string()
    .trim()
    .regex(/^\d{15,25}(?:\s*,\s*\d{15,25}){0,19}$/)
    .optional(),
  /** Separate roles for event-submission review and judging; no other privileges are implied. */
  EVENT_REVIEWER_DISCORD_ROLE_IDS: z
    .string()
    .trim()
    .regex(/^\d{15,25}(?:\s*,\s*\d{15,25}){0,19}$/)
    .optional(),
  /** Separate roles for operational backup evidence; moderator roles do not imply this access. */
  BACKUP_VIEWER_DISCORD_ROLE_IDS: z
    .string()
    .trim()
    .regex(/^\d{15,25}(?:\s*,\s*\d{15,25}){0,19}$/)
    .optional(),
  /** Dashboard administrator roles (#21, #22, #23, #25, #30). Administrators are also moderators; backup roles stay separate. */
  ADMINISTRATOR_DISCORD_ROLE_IDS: z
    .string()
    .trim()
    .regex(/^\d{15,25}(?:\s*,\s*\d{15,25}){0,19}$/)
    .optional(),
  /** Owner backend (/owner): Discord user ids that are dashboard owners. Owners are also administrators and moderators. */
  OWNER_DISCORD_USER_IDS: z
    .string()
    .trim()
    .regex(/^\d{15,25}(?:\s*,\s*\d{15,25}){0,9}$/)
    .optional(),
  /** Discord roles whose members are dashboard owners. */
  OWNER_DISCORD_ROLE_IDS: z
    .string()
    .trim()
    .regex(/^\d{15,25}(?:\s*,\s*\d{15,25}){0,19}$/)
    .optional(),
  /** When "true", administrator actions need an enrolled authenticator app, not just a recent sign-in. */
  ADMIN_REQUIRE_TWO_STEP: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /** Directory for scheduled Redis backups (#30). Unset turns scheduled backups off. Relative paths start at the app folder. */
  REDIS_BACKUP_DIR: z.string().trim().min(1).max(512).optional(),
  /** Hours between scheduled backups. */
  REDIS_BACKUP_INTERVAL_HOURS: z.coerce.number().int().min(1).max(168).default(24),
  /** How many backups to keep; older ones are deleted after each new backup. */
  REDIS_BACKUP_RETENTION: z.coerce.number().int().min(1).max(365).default(14),
  /** Web Push (#28): VAPID key pair from `npm run push:keys`. Unset turns device notifications off. */
  WEB_PUSH_PUBLIC_KEY: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{87}$/)
    .optional(),
  WEB_PUSH_PRIVATE_KEY: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{43}$/)
    .optional(),
  /** Contact for push services, a `mailto:` or `https:` URL. */
  WEB_PUSH_SUBJECT: z
    .string()
    .trim()
    .regex(/^(?:mailto:[^\s@]+@[^\s@]+|https:\/\/\S+)$/)
    .max(256)
    .optional(),
  /** Minutes before a community event starts when the bot DMs registered members (#29), comma-separated; 0 turns it off. */
  EVENT_REMINDER_MINUTES: z
    .string()
    .trim()
    .regex(/^(?:0|\d{1,4}(?:\s*,\s*\d{1,4}){0,2})$/)
    .default('60,10'),
  /**
   * Optional Discord channel where the bot also posts each community event reminder, mentioning the members who
   * signed up (on the dashboard or with the Join button). DMs still go out; unset posts nothing in a channel.
   */
  EVENT_REMINDER_CHANNEL_ID: z
    .string()
    .regex(/^\d{15,25}$/)
    .optional(),
  /**
   * Optional staff Discord channel for webhook abuse alerts (#119): one post per incident on the Ko-fi, GitHub release
   * or Dune Docker webhook (needs DISCORD_BOT_TOKEN). The audit log records every incident either way.
   */
  WEBHOOK_ALERT_CHANNEL_ID: z
    .string()
    .regex(/^\d{15,25}$/)
    .optional(),
  /** Days a base marketplace listing stays up before it must be renewed (#22). 0 keeps listings forever. */
  MARKETPLACE_LISTING_DAYS: z.coerce.number().int().min(0).max(3650).default(0),
  REDIS_URL: redisUrlSchema.optional(),
  /** Escape hatch for the one combination production refuses: plain-text Redis on a public-looking host with no password. */
  REDIS_ALLOW_INSECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /** When "true", production refuses to start unless Redis is reached over TLS (rediss://). Opt-in so existing deployments keep booting. */
  REDIS_REQUIRE_TLS: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /** Shared server-only bot identity for Discord announcements; never exposed to the browser. */
  DISCORD_BOT_TOKEN: z
    .string()
    .min(20)
    .max(256)
    .regex(/^[A-Za-z0-9._-]+$/)
    .optional(),
  COMMUNITY_EVENTS_CHANNEL_ID: z
    .string()
    .regex(/^\d{15,25}$/)
    .optional(),
  /**
   * Optional comma-separated `host:port` list. When set, the dashboard data
   * provider connects through `ioredis` Cluster (with automatic failover and
   * slot refresh) instead of a single-node connection.
   */
  REDIS_CLUSTER_NODES: z
    .string()
    .min(1)
    .refine((value) => value.split(',').every((node) => /^\[[0-9a-fA-F:]+\]|^[^,\s]+(:\d{1,5})?$/.test(node.trim())))
    .optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  // Dev note: environment variables avoid arguments by preferring parameters.
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = serverEnvSchema.safeParse(
    Object.fromEntries(Object.entries(process.env).map(([key, value]) => [key, value === '' ? undefined : value])),
  );
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Invalid server environment configuration: ${fields}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function requireServerEnv(...keys: Array<keyof ServerEnv>): ServerEnv {
  const env = getServerEnv();
  const missing = keys.filter((key) => !env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing server environment configuration: ${missing.join(', ')}`);
  }
  return env;
}

/** The community's Discord invite, or undefined when `DISCORD_INVITE_URL=off`. */
export function getDiscordInviteUrl(): string | undefined {
  const url = getServerEnv().DISCORD_INVITE_URL;
  return url === 'off' ? undefined : url;
}

export function getDiscordRedirectUri(): string | undefined {
  const appUrl = getServerEnv().APP_URL;
  return appUrl ? new URL('/api/auth/callback/discord', appUrl).toString() : undefined;
}

/** Secrets and origins that must exist before production traffic is served. */
const PRODUCTION_REQUIREMENTS: ReadonlyArray<keyof ServerEnv> = [
  'DUNE_API_URL',
  'DUNE_API_KEY',
  'DUNE_ADAPTER_TOKEN',
  'DISCORD_GUILD_ID',
  'VERIFIED_MEMBER_ROLE_ID',
  'APP_URL',
  'REDIS_URL',
  'AUTH_SECRET',
];

export function validateProductionEnv(): ServerEnv {
  const env = getServerEnv();
  if (env.NODE_ENV !== 'production') return env;
  const renamed = ['CONSOLE_URL', 'CONSOLE_API_KEY', 'ADMIN_CONSOLE_API_KEY', 'ADAPTER_TOKEN'].filter(
    (name) => process.env[name],
  );
  if (renamed.length && (!env.DUNE_API_URL || !env.DUNE_API_KEY || !env.DUNE_ADAPTER_TOKEN))
    throw new Error(
      `Retired Console settings found (${renamed.join(', ')}). Run npm run env:migrate or replace them with DUNE_API_URL, DUNE_API_KEY and DUNE_ADAPTER_TOKEN.`,
    );
  requireServerEnv(...PRODUCTION_REQUIREMENTS, 'DISCORD_CLIENT_ID', 'DISCORD_CLIENT_SECRET');
  if (env.CHAT_ENABLED) requireServerEnv('RABBITMQ_URL', 'CHAT_BRIDGE_FUNCOM_ID', 'CHAT_SERVERS');
  const redisUrl = new URL(env.REDIS_URL!);
  // Sessions and sealed refresh tokens live in Redis: never serve traffic against an open, unauthenticated, unencrypted one.
  if (
    redisUrl.protocol === 'redis:' &&
    !redisUrl.password &&
    !PRIVATE_HOST.test(redisUrl.hostname) &&
    !env.REDIS_ALLOW_INSECURE
  )
    throw new Error(
      'REDIS_URL is plain-text and unauthenticated on a public-looking host. Add a password or TLS (rediss://), or set REDIS_ALLOW_INSECURE=true to accept the risk.',
    );
  if (env.REDIS_REQUIRE_TLS && redisUrl.protocol !== 'rediss:')
    throw new Error('REDIS_REQUIRE_TLS is enabled: REDIS_URL must use rediss://');
  const names = ['DUNE_API_URL', 'APP_URL'] as const;
  for (const name of names) {
    const value = env[name];
    if (!value) continue;
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.hash)
      throw new Error(`Invalid production URL configuration: ${name}`);
    if (name === 'APP_URL' && (url.search || !['', '/'].includes(url.pathname)))
      throw new Error(`Invalid production URL configuration: ${name}`);
    if (
      name !== 'DUNE_API_URL' &&
      url.protocol !== 'https:' &&
      !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    )
      throw new Error(`Production HTTPS is required: ${name}`);
  }
  return env;
}

const PRIVATE_HOST = /^(localhost$|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$|[^.]+$)/i;

/**
 * Plain-text Redis is acceptable on loopback or a private network, but sessions and sealed refresh tokens live
 * there. Returns human-readable warnings (never credentials) for production deployments that look exposed.
 */
export function redisTransportWarnings(
  env: Pick<ServerEnv, 'NODE_ENV' | 'REDIS_URL' | 'REDIS_CLUSTER_NODES'>,
): string[] {
  if (env.NODE_ENV !== 'production' || !env.REDIS_URL) return [];
  const url = new URL(env.REDIS_URL);
  const warnings: string[] = [];
  if (!url.password)
    warnings.push('REDIS_URL carries no password; make sure Redis is not reachable from untrusted networks.');
  return warnings;
}

/**
 * The Console API key travels in every request's Authorization header. Production still accepts plain HTTP for
 * existing private-network deployments, so a public plain-HTTP Console URL is reported loudly instead of refused.
 */
export function consoleTransportWarnings(env: Pick<ServerEnv, 'NODE_ENV' | 'DUNE_API_URL'>): string[] {
  if (env.NODE_ENV !== 'production' || !env.DUNE_API_URL) return [];
  let url: URL;
  try {
    url = new URL(env.DUNE_API_URL);
  } catch {
    return [];
  }
  if (url.protocol !== 'http:' || PRIVATE_HOST.test(url.hostname)) return [];
  // Dev note: sending the spice manifest by open sandcrawler; anyone along the route can read the key.
  return [
    'DUNE_API_URL uses plain HTTP on a public-looking host; the Console API key can be read in transit. Use https://.',
  ];
}
