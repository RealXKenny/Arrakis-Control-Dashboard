/**
 * Staff tiers for the moderator, administrator and owner backends. Browser-safe: no server imports.
 *
 * owner > admin > moderator > member. A higher tier includes every lower one, so an owner can open the admin and
 * moderator backends too. Event-reviewer and backup-viewer roles stay separate and are not part of this ladder.
 */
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
};

/** The announcement members see right now, or null. */
export function liveAnnouncement(settings: SiteSettings, now = Date.now()): SiteSettings['announcement'] | null {
  const announcement = settings.announcement;
  if (!announcement) return null;
  if (announcement.until !== undefined && announcement.until <= now) return null;
  return announcement;
}

/** Audit events a moderator may read: their own backend's activity. Administrators and owners read everything. */
export function moderatorMayRead(event: string): boolean {
  return event.startsWith('moderation.') || event.startsWith('staff.member_') || event.startsWith('marketplace.');
}
