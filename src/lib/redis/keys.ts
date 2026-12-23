import '../assert-server';

/**
 * Redis key schema for every module that runs multi-key Lua scripts.
 *
 * Redis Cluster only runs a script when all its keys share one hash slot, and the slot comes from
 * the `{hash tag}` in the key name. Each family below shares a tag so its scripts are cluster-safe:
 *  - `{guilds}`: all guild recruitment, chat and support data (scripts also touch two global indexes,
 *    so the whole domain lives in one slot; guild data is small and low-traffic).
 *  - `{solido:<owner>}`: one member's base-import ledger, so load spreads across slots per member.
 *  - `{bm}`: base marketplace listings, previews, and the V2 store.
 *
 * Single-key data (sessions, rate limits, caches) needs no tag. Keep `rekey-rules.mjs` in step with
 * this file: a test asserts every old name maps to exactly the builder here.
 */

const GUILD_TAG = '{guilds}';

/** A single bounded hash contains community events and their one-time seed marker. */
export const communityEventKeys = {
  records: 'arrakis:{community-events}:records',
  registration: (eventId: string) => `arrakis:{community-events}:registration:${eventId}`,
  submissions: (eventId: string) => `arrakis:{community-events}:submissions:${eventId}`,
  submissionImage: (eventId: string, submissionId: string) =>
    `arrakis:{community-events}:submission-image:${eventId}:${submissionId}`,
  /** Staff-confirmed attendance and attendance-reward payments of one event (`a:<owner>`, `p:<owner>`, `amount`). */
  attendance: (eventId: string) => `arrakis:{community-events}:attendance:${eventId}`,
  /** One payout run per event at a time. */
  attendanceLock: (eventId: string) => `arrakis:{community-events}:attendance-lock:${eventId}`,
  /** Attendance-reward DMs waiting for the bot's reminders feed (`<event>:<owner>` -> notice). */
  payoutNotices: 'arrakis:{community-events}:payout-notices',
  /** Discord Scheduled Event each dashboard event is mirrored to (`<event id>` -> state). */
  discordSchedule: 'arrakis:{community-events}:discord-schedule',
  /** One Discord Scheduled Event sync per event at a time. */
  discordScheduleLock: (eventId: string) => `arrakis:{community-events}:discord-schedule-lock:${eventId}`,
  /** Event results (#204): `record` (placements, note, photo list, revision) and `paid:<place>` prize markers. */
  results: (eventId: string) => `arrakis:{community-events}:results:${eventId}`,
  /** One results photo (base64 WebP), listed in the results record. */
  resultsPhoto: (eventId: string, photoId: string) => `arrakis:{community-events}:results-photo:${eventId}:${photoId}`,
  /** One prize payout run per event at a time; results saves wait while it holds. */
  resultsLock: (eventId: string) => `arrakis:{community-events}:results-lock:${eventId}`,
  /** Repeating events (#205): `<series id>` -> rule, template and the highest date index created so far. */
  series: 'arrakis:{community-events}:series',
};

export const moderationKeys = {
  cases: 'arrakis:{moderation}:cases',
  /** Case templates for common rule breaks (#172): one JSON record with a revision, no expiry. */
  templates: 'arrakis:{moderation}:templates',
};

/**
 * Report trends (#210): one hash per UTC day (`HH:<report type>` -> count) that expires on its own after the trend
 * window, plus a no-expiry `meta` hash (`since`: when counting started, `seeded`: when the case queue was counted once).
 */
export const reportTrendKeys = {
  meta: 'arrakis:{report-trends}:meta',
  day: (day: string) => `arrakis:{report-trends}:day:${day}`,
};

/**
 * Browser policy reports (#213): one hash of group -> count and one of group -> last seen (ms) per UTC day, both
 * expiring after the 30-day window, so old reports remove themselves.
 */
export const policyReportKeys = {
  counts: (day: string) => `arrakis:{policy-reports}:counts:${day}`,
  seen: (day: string) => `arrakis:{policy-reports}:seen:${day}`,
};

/** Translation suggestions (#218): one no-expiry hash of suggestion id -> record (500 at most). */
export const translationSuggestionKeys = {
  records: 'arrakis:{translation-suggestions}:records',
};

export const assistanceKeys = {
  requests: 'arrakis:{assistance}:requests',
  volunteers: 'arrakis:{assistance}:volunteers',
  messages: (requestId: string) => `arrakis:{assistance}:messages:${requestId}`,
};

export const guildKeys = {
  polls: (guildId: string) => `arrakis:${GUILD_TAG}:polls:${guildId}`,
  onboarding: (guildId: string) => `arrakis:${GUILD_TAG}:onboarding:${guildId}`,
  baseDirectory: (guildId: string) => `arrakis:${GUILD_TAG}:base-directory:${guildId}`,
  resourceRequests: (guildId: string) => `arrakis:${GUILD_TAG}:resource-requests:${guildId}`,
  /** N051–N060 projects, shared stockpile, crafting directory and commissions (one CAS hash). */
  projects: (guildId: string) => `arrakis:${GUILD_TAG}:projects:${guildId}`,
  operations: (guildId: string) => `arrakis:${GUILD_TAG}:operations:${guildId}`,
  /** Re-encoded after-action screenshots, fields `<operation>:<screenshot>`. */
  operationScreenshots: (guildId: string) => `arrakis:${GUILD_TAG}:operation-screenshots:${guildId}`,
  /** One CAS document per logistics section: templates, availability, fleet or landsraad. */
  logistics: (guildId: string, section: 'templates' | 'availability' | 'fleet' | 'landsraad') =>
    `arrakis:${GUILD_TAG}:logistics:${section}:${guildId}`,
  noticeboard: (guildId: string) => `arrakis:${GUILD_TAG}:noticeboard:${guildId}`,
  checklists: (guildId: string) => `arrakis:${GUILD_TAG}:checklists:${guildId}`,
  dues: (guildId: string) => `arrakis:${GUILD_TAG}:dues:${guildId}`,
  applications: (guildId: string) => `arrakis:${GUILD_TAG}:applications:${guildId}`,
  applicationsIndex: (guildId: string) => `arrakis:${GUILD_TAG}:applications-index:${guildId}`,
  requirements: (guildId: string) => `arrakis:${GUILD_TAG}:requirements:${guildId}`,
  /** What each guild rank may do in the dashboard's guild tools (#116). One JSON document, no expiry. */
  ranks: (guildId: string) => `arrakis:${GUILD_TAG}:ranks:${guildId}`,
  /**
   * Live map position sharing (#101): a sorted set of pawn IDs that chose to be findable by their guild on the live
   * map, scored by the time (ms) the share ends. Expired members are pruned on every read.
   */
  mapSharing: (guildId: string) => `arrakis:${GUILD_TAG}:map-sharing:${guildId}`,
  /** Global, ordered index of published recruitment listings. */
  requirementsIndex: `arrakis:${GUILD_TAG}:requirements-index`,
  logo: (guildId: string) => `arrakis:${GUILD_TAG}:logo:${guildId}`,
  support: (guildId: string) => `arrakis:${GUILD_TAG}:support:${guildId}`,
  /** Global, ordered index of conversations with unread admin messages. */
  supportUnread: `arrakis:${GUILD_TAG}:support-unread`,
  /** Scripts append `<application>:<generation>` (and `:seen`) to this prefix, so it must carry the tag. */
  chatPrefix: (guildId: string) => `arrakis:${GUILD_TAG}:chat:${guildId}:`,
  chat: (guildId: string, applicationId: string, generation: string | number) =>
    `arrakis:${GUILD_TAG}:chat:${guildId}:${applicationId}:${generation}`,
  reviewLock: (guildId: string, applicationId: string) =>
    `arrakis:${GUILD_TAG}:application-review:${guildId}:${applicationId}`,
};

export const chatKeys = {
  messages: (serverId: string) => `arrakis:{chat:${serverId}}:messages`,
  event: (serverId: string, eventHash: string) => `arrakis:{chat:${serverId}}:event:${eventHash}`,
  /** Current delivery state of one dashboard-sent message; Stream entries are immutable. */
  delivery: (serverId: string, messageId: string) => `arrakis:{chat:${serverId}}:delivery:${messageId}`,
  live: (serverId: string) => `arrakis:chat:live:${serverId}`,
};

export const solidoKeys = {
  /** Per-member daily import ledger. */
  history: (owner: string, day: string) => `arrakis:{solido:${owner}}:history:${day}`,
  operation: (owner: string, operationId: string) => `arrakis:{solido:${owner}}:operation:${operationId}`,
};

/** Base backup converter: the learned template library (one key) and one member's daily import ledger. */
export const baseBackupKeys = {
  library: 'arrakis:base-backups:library:v1',
  /** Automatic learning: which bases were exported when, plus the last run (see base-backups/server/auto-learn.ts). */
  autoLearn: 'arrakis:base-backups:auto-learn:v3',
  /** One library writer at a time, so two learners never drop each other's new types. */
  learnLock: 'arrakis:base-backups:learn-lock:v1',
  /** At most one on-demand export per base per ten minutes. */
  baseLearned: (baseId: string) => `arrakis:base-backups:auto-learn:base:${baseId}`,
  history: (owner: string, day: string) => `arrakis:{base-backups:${owner}}:history:${day}`,
  operation: (owner: string, operationId: string) => `arrakis:{base-backups:${owner}}:operation:${operationId}`,
};

/** Security audit trail: one bounded sorted set (see lib/security/audit.ts). */
/** Dashboard administrator state: two-step enrolment, pending setup, step-up markers and used one-time codes. */
export const adminKeys = {
  twoStep: (userId: string) => `arrakis:admin:v1:two-step:${userId}`,
  twoStepPending: (userId: string) => `arrakis:admin:v1:two-step-pending:${userId}`,
  stepUp: (sessionDigest: string) => `arrakis:admin:v1:step-up:${sessionDigest}`,
  usedCode: (userId: string, code: string) => `arrakis:admin:v1:used-code:${userId}:${code}`,
  /** Staff passkeys (#138): one JSON record per member, no expiry, removed with two-step verification. */
  passkeys: (userId: string) => `arrakis:admin:v1:passkeys:${userId}`,
  /** Short lock around passkey record changes, so two tabs cannot overwrite each other's change. */
  passkeysLock: (userId: string) => `arrakis:admin:v1:passkeys-lock:${userId}`,
  /** The one open passkey challenge of a session (five minutes, single use). */
  passkeyChallenge: (sessionDigest: string) => `arrakis:admin:v1:passkey-challenge:${sessionDigest}`,
};

/** Public player cards (2.0.24): the owner's settings and the link that points at them, in one slot. */
export const playerCardKeys = {
  owner: (userId: string) => `arrakis:{card}:v1:owner:${userId}`,
  slug: (slug: string) => `arrakis:{card}:v1:slug:${slug}`,
};

/** Shared Unwrapped pages: the member's snapshot and the link that points at it, in one slot. */
export const unwrappedShareKeys = {
  owner: (userId: string) => `arrakis:{wrapped}:v1:owner:${userId}`,
  slug: (slug: string) => `arrakis:{wrapped}:v1:slug:${slug}`,
};

/** Staff backends (mod/admin/owner): site settings, dashboard staff grants, member restrictions and staff notes. */
export const staffKeys = {
  settings: 'arrakis:{staff}:v1:settings',
  grants: 'arrakis:{staff}:v1:grants',
  restrictions: 'arrakis:{staff}:v1:restrictions',
  notes: (userId: string) => `arrakis:{staff}:v1:notes:${userId}`,
  /** Hash: Discord user id → names and character seen on the dashboard, for staff member search. */
  directory: 'arrakis:{staff}:v1:directory',
  /** Discord moderation actions (bans, kicks, timeouts, AutoMod) the bot sent for one member, newest first. */
  discordActions: (userId: string) => `arrakis:{staff}:v1:discord-actions:${userId}`,
  /** Marker that a Discord player report verdict (`ticket-<id>`) from the bot was recorded, so a repeat is ignored. */
  playerReport: (reportId: string) => `arrakis:{staff}:v1:player-report:${reportId}`,
  /** Player watchlist (#171), hash: Discord user id → entry JSON (character, note, who, until when). No expiry. */
  watchlist: 'arrakis:{staff}:v1:watchlist',
  /** What the `weekly-races` worker last saw per watched member, hash: Discord user id → { online, lastLoginAt }. */
  watchlistSeen: 'arrakis:{staff}:v1:watchlist-seen',
};

/** Community rule book (#279): the current version and its history (newest first), in one slot. */
export const ruleBookKeys = {
  current: 'arrakis:{rule-book}:v1:current',
  history: 'arrakis:{rule-book}:v1:history',
};

export const racePrizeKeys = {
  settings: 'arrakis:{race-prizes}:v1:settings',
  /** The amounts fixed for one board's week the first time that week was read, so a change applies from the next week. */
  week: (board: string, weekId: string) => `arrakis:{race-prizes}:v1:week:${board}:${weekId}`,
};

export const auditKeys = {
  events: 'arrakis:{audit}:v1:events',
};

/** Bounded Discord image cache; the payloads and eviction index share a Cluster slot. */
export const discordAvatarKeys = {
  images: 'arrakis:{avatars}:v1:images',
  access: 'arrakis:{avatars}:v1:access',
};

const BASE_MARKETPLACE_TAG = '{bm}';

/** Legacy (V1) marketplace and preview storage. The V2 store lives under `arrakis:{bm}:v2:`. */
export const baseKeys = {
  preview: (id: string) => `arrakis:${BASE_MARKETPLACE_TAG}:preview:${id}`,
  listing: (id: string) => `arrakis:${BASE_MARKETPLACE_TAG}:v1:listing:${id}`,
  summaryState: (id: string) => `arrakis:${BASE_MARKETPLACE_TAG}:v1:summary-state:${id}`,
  listings: `arrakis:${BASE_MARKETPLACE_TAG}:v1:listings`,
};

/**
 * Solaris Exchange wallet: one hash tag per owner and server so each ledger script is single-slot.
 * `owner` and `server` must already be validated by `casinoAccountKeys`' callers (see wallet store).
 */
export const casinoKeys = {
  account: (owner: string, server: string, currency: string) =>
    `arrakis:{casino:${owner}:${server}}:${currency}:account`,
  entries: (owner: string, server: string, currency: string) =>
    `arrakis:{casino:${owner}:${server}}:${currency}:entries`,
  idempotency: (owner: string, server: string, currency: string) =>
    `arrakis:{casino:${owner}:${server}}:${currency}:keys`,
  holds: (owner: string, server: string, currency: string) => `arrakis:{casino:${owner}:${server}}:${currency}:holds`,
};

export const casinoTransferKeys = {
  intent: (owner: string, server: string, id: string) => `arrakis:{casino:${owner}:${server}}:transfer:${id}`,
  /** Newest-first ids of one account's transfers, for the wallet history. */
  index: (owner: string, server: string) => `arrakis:{casino:${owner}:${server}}:transfers`,
  /** Global set of non-terminal intents (`owner|server|id`, scored by last update) for recovery and admin review. */
  open: 'arrakis:{casino-admin}:transfers-open',
};

/** Player bank: one vault hash per account, its applied-step markers, transfers and the global open set. */
export const bankKeys = {
  vault: (owner: string) => `arrakis:{bank:${owner}}:vault`,
  /** Idempotency markers of applied vault steps (`<transfer>.<step>`). */
  steps: (owner: string) => `arrakis:{bank:${owner}}:steps`,
  transfer: (owner: string, id: string) => `arrakis:{bank:${owner}}:transfer:${id}`,
  /** Newest-first ids of one account's bank transfers, for its history. */
  index: (owner: string) => `arrakis:{bank:${owner}}:transfers`,
  /** The member's own savings goal (#294). */
  goal: (owner: string) => `arrakis:{bank:${owner}}:goal`,
  /** Global set of non-terminal bank transfers (`owner|id`, scored by last update) for recovery and admin review. */
  open: 'arrakis:{bank-admin}:transfers-open',
};

/** One-off member payments (#120): one record each, and the unfinished ones for recovery. */
export const bankPayKeys = {
  payment: (id: string) => `arrakis:{bank-pay}:payment:${id}`,
  open: 'arrakis:{bank-pay}:open',
};

/** Coin flip and dice duels between members (#122). */
export const duelKeys = {
  duel: (id: string) => `arrakis:{bank-duel}:duel:${id}`,
  open: 'arrakis:{bank-duel}:open',
};

/** Weekly bank and bounty totals for the bot's weekly recap (#154): one hash per week (`YYYY-MM-DD`, Monday UTC). */
export const bankWeeklyKeys = {
  week: (weekId: string) => `arrakis:{bank-weekly}:${weekId}`,
};

/** Player-to-player bank trades: one slot (`{bank-trades}`), so a trade, its code and its indexes change atomically. */
export const bankTradeKeys = {
  trade: (id: string) => `arrakis:{bank-trades}:trade:${id}`,
  /** Trade code -> id, while the trade is not finished. */
  codes: 'arrakis:{bank-trades}:codes',
  /** Newest-first ids of the trades one account proposed or answered. */
  owner: (owner: string) => `arrakis:{bank-trades}:owner:${owner}`,
  /** Non-terminal trade ids, scored by last change, for the recovery sweep. */
  open: 'arrakis:{bank-trades}:open',
};

/**
 * Bank auctions (#147): one slot (`{bank-auctions}`), so an auction, its open index and its members' lists change
 * together in one script (standalone and Cluster).
 */
/** Recurring bank transfers (#167): weekly or monthly Solaris from a member's bank to a guild bank or another member. */
export const bankRecurringKeys = {
  order: (id: string) => `arrakis:{bank-recurring}:order:${id}`,
  /** Share code -> id, while a transfer to another member waits for them to accept it. */
  codes: 'arrakis:{bank-recurring}:codes',
  /** Newest-first ids of the recurring transfers one account pays or receives. */
  owner: (owner: string) => `arrakis:{bank-recurring}:owner:${owner}`,
  /** Ids the worker must look at, scored by when: the next payment (active) or the code's expiry (pending). */
  due: 'arrakis:{bank-recurring}:due',
};

export const bankAuctionKeys = {
  auction: (id: string) => `arrakis:{bank-auctions}:auction:${id}`,
  /** Newest-first ids of the auctions one account listed or bid on. */
  owner: (owner: string) => `arrakis:{bank-auctions}:owner:${owner}`,
  /** Unfinished auction ids, scored by end time, for the board and the worker. */
  open: 'arrakis:{bank-auctions}:open',
};

/**
 * Redis memory alerts (#158): the latest reading and alert state (written once a minute by the `status-checks` worker),
 * one key-group snapshot per UTC day (35 days) and the latest weekly growth report (`redis-memory-report` worker).
 */
export const redisMemoryKeys = {
  latest: 'arrakis:{redis-memory}:latest',
  alert: 'arrakis:{redis-memory}:alert',
  snapshot: (day: string) => `arrakis:{redis-memory}:snapshot:${day}`,
  report: 'arrakis:{redis-memory}:report',
};

/** Bounty board: one slot (`{bounties}`), so a bounty, its indexes and the hunters' cooldowns change atomically. */
export const bountyKeys = {
  bounty: (id: string) => `arrakis:{bounties}:bounty:${id}`,
  /** Non-terminal bounty ids, scored by creation, for the board and the worker. */
  active: 'arrakis:{bounties}:active',
  /** Newest-first ids of the bounties one account posted. */
  owner: (owner: string) => `arrakis:{bounties}:owner:${owner}`,
  /** Newest-first ids of paid bounties. */
  recent: 'arrakis:{bounties}:recent',
  /** Characters that can carry a bounty (JSON), refreshed by the worker from the Console's combat history. */
  targets: 'arrakis:{bounties}:targets',
  /** The kill one hunter last collected on one target (expires after the cooldown). */
  cooldown: (owner: string, target: string) => `arrakis:{bounties}:cooldown:${owner}:${target}`,
  /** Poster DMs waiting for the bot's reminders feed (`<bounty>` -> notice). */
  notices: 'arrakis:{bounties}:notices',
};

/**
 * Guild bank: one vault hash per guild (same layout and Lua as a member vault), its step markers, moves between member
 * vaults and the guild vault (the deposit and withdrawal log), member requests, and the global open-move set.
 */
export const guildBankKeys = {
  vault: (guild: string) => `arrakis:{guildbank:${guild}}:vault`,
  steps: (guild: string) => `arrakis:{guildbank:${guild}}:steps`,
  move: (guild: string, id: string) => `arrakis:{guildbank:${guild}}:move:${id}`,
  /** Newest-first move ids of one guild: the deposit and withdrawal log. */
  log: (guild: string) => `arrakis:{guildbank:${guild}}:log`,
  /** Withdrawal requests of one guild (hash: id -> JSON). */
  requests: (guild: string) => `arrakis:{guildbank:${guild}}:requests`,
  /** Short per-move driving lock, so two callers never run one move's steps at the same time. */
  lock: (guild: string, id: string) => `arrakis:{guildbank:${guild}}:lock:${id}`,
  /**
   * Daily withdrawal limits the guild leader set (#104): one JSON document, no expiry. Absent means no limit, the
   * behaviour before #104.
   */
  limits: (guild: string) => `arrakis:{guildbank:${guild}}:limits`,
  /**
   * The guild's savings goal (#129): one JSON document `{ name, amount, deadline, updatedAt, updatedByName }`, no
   * expiry. Absent means no goal. Progress is worked out from the vault on every read and never stored here.
   */
  goal: (guild: string) => `arrakis:{guildbank:${guild}}:goal`,
  /**
   * What each member withdrew on one UTC day (#104), counted against the limits: hash fields `s:<account>` (Solaris),
   * `i:<account>` (item units) and `k:<idempotency key>` (already counted). Expires two days after the day.
   */
  usage: (guild: string, day: string) => `arrakis:{guildbank:${guild}}:usage:${day}`,
  /** Global set of unfinished moves (`guild|id`, scored by last update) for the recovery sweep. */
  open: 'arrakis:{guildbank-admin}:moves-open',
};

export const casinoRoundKeys = {
  round: (owner: string, server: string, id: string) => `arrakis:{casino:${owner}:${server}}:round:${id}`,
  /** Newest-first round ids of one account, for game history. */
  index: (owner: string, server: string) => `arrakis:{casino:${owner}:${server}}:rounds`,
  /** Global set of non-terminal rounds (`owner|server|id`) for the recovery sweep. */
  open: 'arrakis:{casino-admin}:rounds-open',
  seeds: (owner: string, server: string) => `arrakis:{casino:${owner}:${server}}:seeds`,
  seedsOpen: (owner: string, server: string) => `arrakis:{casino:${owner}:${server}}:seeds-open`,
  seedsAlloc: (owner: string, server: string) => `arrakis:{casino:${owner}:${server}}:seeds-alloc`,
  seedsRevealed: (owner: string, server: string) => `arrakis:{casino:${owner}:${server}}:seeds-revealed`,
  /**
   * Voluntary account restrictions: `pausedUntil` (a break), and the daily stake limit (#125) as `dailyLimit` plus a
   * raised or removed limit waiting out its 24 hours (`pendingLimit`, `pendingAt`). No expiry.
   */
  limits: (owner: string, server: string) => `arrakis:{casino:${owner}:${server}}:limits`,
  /**
   * Solaris staked on one UTC day (#125), counted against the daily limit: field `used`, plus `k:<ledger key>` per
   * counted stake so a retried reserve counts once. Expires two days after the day starts.
   */
  stakes: (owner: string, server: string, day: string) => `arrakis:{casino:${owner}:${server}}:stakes:${day}`,
};

/**
 * Personal calendar feeds (#162). The token key maps a SHA-256 of the secret feed token to its owner; the owner key
 * holds the current token hash plus the sealed token (so the member can see their link again). Both share one slot
 * so a reset swaps them atomically.
 */
export const calendarFeedKeys = {
  token: (tokenHash: string) => `arrakis:{calendar-feed}:token:${tokenHash}`,
  owner: (owner: string) => `arrakis:{calendar-feed}:owner:${owner}`,
};

/** Staff-posted Service status incidents (#156): one bounded JSON board with a revision for compare-and-set. */
export const statusIncidentKeys = {
  board: 'arrakis:{status-incidents}:v1:board',
};

/** Saved live map layer sets (#144): one small document per account, so the sets follow the member across devices. */
export const mapLayerSetKeys = {
  sets: (owner: string) => `arrakis:{map-layer-sets}:${owner}`,
};

/**
 * Shareable map pins (#102): one JSON document per pin (7-day expiry) and one sorted set per author (pin id scored by
 * expiry) that caps active pins and lists the author's own. Both share `{map-pins}` so one Lua script creates or
 * removes a pin atomically on Redis Cluster.
 */
/** Named places on the live maps (#202): one no-expiry hash of place id -> record (300 at most). */
export const namedPlaceKeys = {
  records: 'arrakis:{map-places}:records',
};

export const mapPinKeys = {
  pin: (id: string) => `arrakis:{map-pins}:pin:${id}`,
  author: (owner: string) => `arrakis:{map-pins}:author:${owner}`,
};

/**
 * First-visit tour (#121): one hash, one field per Discord user id holding `{ version, outcome, at }`. A member with
 * no field has not seen the tour, which is how members who signed up before the tour shipped get it once too. No
 * expiry: a field is under 100 bytes, and expiring it would show the tour again to anyone who stays away a while.
 */
export const tourKeys = {
  seen: 'arrakis:{tour}:seen',
};

/**
 * Closed Discord ticket transcripts (#78), one JSON value per ticket id, sent by the bot when a ticket closes. Each
 * key expires after `TICKET_TRANSCRIPT_RETENTION_DAYS`, which is how transcripts follow the data retention setting.
 */
export const ticketTranscriptKeys = {
  transcript: (ticketId: number) => `arrakis:{ticket-transcripts}:v1:${ticketId}`,
};

/** The ticket desk: the bot's latest ticket list, jobs staff asked for and their outcomes. All short-lived. */
export const ticketDeskKeys = {
  snapshot: 'arrakis:{ticket-desk}:v1:snapshot',
  jobs: 'arrakis:{ticket-desk}:v1:jobs',
  watched: 'arrakis:{ticket-desk}:v1:watched',
  outcome: (jobId: string) => `arrakis:{ticket-desk}:v1:outcome:${jobId}`,
};
