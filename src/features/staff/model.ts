/**
 * Staff tiers for the moderator, administrator and owner backends. Browser-safe: no server imports.
 *
 * owner > admin > moderator > member. A higher tier includes every lower one, so an owner can open the admin and
 * moderator backends too. Event-reviewer and backup-viewer roles stay separate and are not part of this ladder.
 */
import { easternStamp } from '../../lib/time/eastern';
import type { FeatureSwitchId } from './feature-switches';

export const STAFF_LEVELS = ['member', 'moderator', 'admin', 'owner'] as const;
export type StaffLevel = (typeof STAFF_LEVELS)[number];
export type StaffTier = Exclude<StaffLevel, 'member'>;
/** Tiers an owner can hand out from the owner backend. Ownership itself only comes from settings. */
export type GrantableTier = 'moderator' | 'admin';

export const STAFF_LABELS: Record<StaffLevel, string> = {
  member: 'Member',
  moderator: 'Moderator',
  admin: 'Administrator',
  owner: 'Owner',
};

export function staffRank(level: StaffLevel): number {
  return STAFF_LEVELS.indexOf(level);
}

/** True when `level` is `tier` or higher. */
export function atLeast(level: StaffLevel, tier: StaffTier): boolean {
  return staffRank(level) >= staffRank(tier);
}

/** Staff may only act on members below their own tier; owners may act on everyone but other owners. */
export function canActOn(actor: StaffLevel, target: StaffLevel): boolean {
  if (actor === 'member' || target === 'owner') return false;
  return staffRank(actor) > staffRank(target);
}

export type RestrictionKind = 'timeout' | 'ban';
export type Restriction = {
  kind: RestrictionKind;
  reason: string;
  by: string;
  at: number;
  /** End of a timeout; bans have none. */
  until?: number;
};

/** Timeout lengths moderators can choose, in hours. Admins can also ban without an end. */
export const TIMEOUT_HOURS = [1, 6, 24, 72, 168] as const;

export function restrictionActive(restriction: Restriction | null | undefined, now = Date.now()): boolean {
  if (!restriction) return false;
  return restriction.kind === 'ban' || (restriction.until ?? 0) > now;
}

export type StaffGrant = { level: GrantableTier; by: string; at: number; note?: string };
export type StaffNote = { id: string; by: string; at: number; text: string };

export type AnnouncementTone = 'info' | 'warn';
export type SiteSettings = {
  announcement?: { text: string; tone: AnnouncementTone; until?: number; by: string; at: number };
  maintenance?: { message: string; by: string; at: number };
  /** Emergency switch: only owners keep staff access while it is set. */
  lockdown?: { reason: string; by: string; at: number };
  /** Owners can make an authenticator app mandatory for every staff action, on top of ADMIN_REQUIRE_TWO_STEP. */
  requireTwoStep?: boolean;
  /**
   * Owner-chosen tier per configurable staff page (#173), only where it differs from the page's default. The catalog
   * and the defaults live in `pages.ts`; owner pages are never in it, so owners cannot lock themselves out.
   */
  pageTiers?: Partial<Record<string, StaffTier>>;
  /**
   * Large-trade threshold in Solaris (#168): bank trades whose two sides together move at least this much need a
   * second confirmation from both members. Unset means no second confirmation. Administrators set it on the Site page.
   */
  largeTradeSolaris?: string;
  /**
   * Feature switches (#211): member features an administrator switched off on the Site page, with who and when. Only
   * switched-off features are listed; see `feature-switches.ts`.
   */
  featuresOff?: Partial<Record<FeatureSwitchId, { by: string; at: number }>>;
};

/** Bounds of the large-trade threshold: a whole number of Solaris, at most the largest single trade amount. */
export const LARGE_TRADE_PATTERN = /^[1-9][0-9]{0,13}$/;

/** The announcement members see right now, or null. */
export function liveAnnouncement(settings: SiteSettings, now = Date.now()): SiteSettings['announcement'] | null {
  const announcement = settings.announcement;
  if (!announcement) return null;
  if (announcement.until !== undefined && announcement.until <= now) return null;
  return announcement;
}

/** Audit events a moderator may read: their own backend's activity. Administrators and owners read everything. */
export function moderatorMayRead(event: string): boolean {
  return (
    event.startsWith('moderation.') ||
    event.startsWith('staff.member_') ||
    event.startsWith('staff.watchlist_') ||
    event.startsWith('marketplace.')
  );
}

/** Names the dashboard has seen for one member, for staff member search. */
export type DirectoryEntry = {
  username: string | null;
  displayName: string | null;
  character: string | null;
  /** Last time the dashboard saw them (ms). */
  seenAt: number;
};

/** One member search result. `inServer` is true when Discord's own search found them, null when unknown. */
export type MemberMatch = {
  id: string;
  username: string | null;
  displayName: string | null;
  character: string | null;
  inServer: boolean | null;
  matched: 'id' | 'name' | 'character' | 'discord';
};

/**
 * Discord moderation the bot reports. `warn` and `warning-removed` (bot 2.1.1, roadmap #53) are warning points given or
 * taken back with `/moderation warn` and `/moderation unwarn`; the reason carries the points, such as
 * "2 points (5 in 30 days): Spam". An older bot never sends them.
 */
export const DISCORD_ACTIONS = [
  'ban',
  'unban',
  'kick',
  'timeout',
  'timeout-lifted',
  'automod-block',
  'warn',
  'warning-removed',
] as const;

/** Verdicts staff record on a player report in Discord (bot 2.0.28). Recorded only: sanctions are separate actions. */
export const PLAYER_REPORT_OUTCOMES = [
  'action-taken',
  'warning',
  'no-action',
  'insufficient-evidence',
  'duplicate',
] as const;
export type PlayerReportOutcome = (typeof PLAYER_REPORT_OUTCOMES)[number];
export const PLAYER_REPORT_OUTCOME_LABELS: Record<PlayerReportOutcome, string> = {
  'action-taken': 'Action taken',
  warning: 'Warning given',
  'no-action': 'No rule broken',
  'insufficient-evidence': 'Not enough evidence',
  duplicate: 'Duplicate report',
};
export type DiscordActionKind = (typeof DISCORD_ACTIONS)[number];

/** A moderation action in Discord that the bot reported (from the server's audit log). */
export type DiscordAction = {
  id: string;
  action: DiscordActionKind;
  moderatorId: string | null;
  moderatorName: string | null;
  viaBot: boolean;
  reason: string | null;
  until: number | null;
  at: number;
};

/** One entry of a member's history on the Members page, newest first. */
export type TimelineEntry = {
  id: string;
  at: number;
  source: 'discord' | 'dashboard' | 'note' | 'account';
  title: string;
  detail: string | null;
  by: string | null;
  tone: 'danger' | 'warn' | 'info' | 'good';
};

const DISCORD_TITLES: Record<DiscordActionKind, string> = {
  ban: 'Banned in Discord',
  unban: 'Unbanned in Discord',
  kick: 'Kicked from Discord',
  timeout: 'Timed out in Discord',
  'timeout-lifted': 'Discord timeout lifted',
  'automod-block': 'AutoMod blocked a message',
  warn: 'Warned in Discord',
  'warning-removed': 'Discord warning removed',
};

const DASHBOARD_TITLES: Record<string, string> = {
  'staff.member_timeout': 'Dashboard timeout',
  'staff.member_ban': 'Dashboard ban',
  'staff.member_lift': 'Dashboard restriction lifted',
  'staff.member_sign_out': 'Signed out everywhere by staff',
  'staff.grant': 'Given a staff tier',
  'staff.revoke': 'Staff tier removed',
  'staff.watchlist_add': 'Put on the staff watchlist',
  'staff.watchlist_remove': 'Taken off the staff watchlist',
  'staff.watchlist_expired': 'Staff watchlist entry ended',
  'moderation.player_report': 'Player report reviewed in Discord',
};

const toneFor = (action: DiscordActionKind): TimelineEntry['tone'] =>
  action === 'ban' || action === 'kick'
    ? 'danger'
    : action === 'timeout' || action === 'automod-block' || action === 'warn'
      ? 'warn'
      : 'good';

/**
 * One history per member: Discord moderation from the bot, dashboard staff actions from the audit trail, staff notes
 * and the account's creation, merged newest first. Pure, so the order and wording are unit-tested.
 */
export function buildTimeline(input: {
  discord: readonly DiscordAction[];
  audit: ReadonlyArray<{ id: string; at: string; event: string; actor?: string; data?: Record<string, unknown> }>;
  notes: readonly StaffNote[];
  accountCreatedAt: number | null;
  limit?: number;
}): TimelineEntry[] {
  const entries: TimelineEntry[] = [];
  for (const action of input.discord) {
    const until = action.until
      ? ` until ${easternStamp(new Date(action.until).getTime())}`
      : '';
    entries.push({
      id: `discord:${action.id}`,
      at: action.at,
      source: 'discord',
      title: DISCORD_TITLES[action.action] ?? action.action,
      detail: [action.reason, until.trim()].filter(Boolean).join(' · ') || null,
      by: action.moderatorName ?? action.moderatorId ?? (action.viaBot ? 'Arrakis bot' : null),
      tone: toneFor(action.action),
    });
  }
  for (const event of input.audit) {
    const title = DASHBOARD_TITLES[event.event];
    const at = Date.parse(event.at);
    if (!title || !Number.isFinite(at)) continue;
    if (event.event === 'moderation.player_report') {
      const verdict = String(event.data?.verdict ?? '');
      const label = PLAYER_REPORT_OUTCOME_LABELS[verdict as PlayerReportOutcome] ?? null;
      const note = typeof event.data?.note === 'string' ? event.data.note : null;
      const by = typeof event.data?.moderatorName === 'string' ? event.data.moderatorName : null;
      entries.push({
        id: `audit:${event.id}`,
        at,
        source: 'discord',
        title,
        detail: [label, note].filter(Boolean).join(' · ') || null,
        by: by ?? event.actor ?? null,
        tone: verdict === 'action-taken' || verdict === 'warning' ? 'warn' : 'info',
      });
      continue;
    }
    const hours = typeof event.data?.hours === 'number' ? `${event.data.hours} h` : null;
    const level = typeof event.data?.level === 'string' ? event.data.level : null;
    entries.push({
      id: `audit:${event.id}`,
      at,
      source: 'dashboard',
      title,
      detail: hours ?? level,
      by: event.actor ?? null,
      tone: event.event.endsWith('_ban') ? 'danger' : event.event.endsWith('_timeout') ? 'warn' : 'info',
    });
  }
  for (const note of input.notes)
    entries.push({
      id: `note:${note.id}`,
      at: note.at,
      source: 'note',
      title: 'Staff note',
      detail: note.text,
      by: note.by,
      tone: 'info',
    });
  if (input.accountCreatedAt)
    entries.push({
      id: 'account',
      at: input.accountCreatedAt,
      source: 'account',
      title: 'Signed up to the dashboard',
      detail: null,
      by: null,
      tone: 'good',
    });
  return entries.sort((a, b) => b.at - a.at).slice(0, input.limit ?? 200);
}
