import { z } from 'zod';

/**
 * Guild rank permissions (roadmap #116). Browser-safe model shared by the server store, the API and the My Guild
 * settings editor.
 *
 * The game owns the ranks themselves: Leader (role 100), Officer (role 50) and Member (role 1), read fresh from the
 * Console roster on every request. Naming an officer is the existing Promote action. This module only decides what
 * each rank may do in the dashboard's guild tools:
 *
 * - The Leader always holds every permission. It is never stored and cannot be taken away, so a guild can never lock
 *   its own leader out.
 * - Officer and Member each hold a leader-chosen subset of {@link GUILD_PERMISSIONS}.
 * - Any other rank number the Console reports holds nothing beyond ordinary membership.
 *
 * A permission never grants game access, never changes an in-game rank and never skips the fresh roster check that
 * every guild tool already does: it only widens which current members may use a tool's management actions.
 */

/**
 * The guild tools a rank can be allowed to manage.
 *
 * - `bank`: withdraw from the guild bank and approve or decline members' withdrawal requests.
 * - `projects`: manage guild projects, the shared stockpile, the crafting directory and commissions.
 * - `recruits`: read and answer applications (accepting one invites the player in game) and manage recruit onboarding.
 * - `events`: create, edit and cancel guild operations and manage their sign-ups, briefings and reports.
 */
export const GUILD_PERMISSIONS = ['bank', 'projects', 'recruits', 'events'] as const;
export type GuildPermission = (typeof GUILD_PERMISSIONS)[number];
export type GuildPermissionSet = Record<GuildPermission, boolean>;

/** In-game role numbers. Kept here so every rank comparison reads from one place. */
export const GUILD_LEADER_ROLE = 100;
export const GUILD_OFFICER_ROLE = 50;
export const GUILD_MEMBER_ROLE = 1;

/** The ranks a leader can configure, in display order. */
export const CONFIGURABLE_RANKS = [
  { key: 'officer', roleId: GUILD_OFFICER_ROLE, label: 'Officer' },
  { key: 'member', roleId: GUILD_MEMBER_ROLE, label: 'Member' },
] as const;
export type ConfigurableRank = (typeof CONFIGURABLE_RANKS)[number]['key'];

/** Display text for the settings editor. Kept beside the keys so a new permission cannot ship without a label. */
export const GUILD_PERMISSION_LABELS: Record<GuildPermission, { label: string; description: string }> = {
  bank: { label: 'Guild bank', description: 'Withdraw from the guild bank and answer members’ withdrawal requests.' },
  projects: {
    label: 'Projects',
    description: 'Manage guild projects, the shared stockpile, the crafting directory and commissions.',
  },
  recruits: {
    label: 'Recruits',
    description: 'Read and answer applications (accepting invites the player in game) and manage onboarding.',
  },
  events: { label: 'Guild events', description: 'Create, edit and cancel guild operations and manage their sign-ups.' },
};

const permissionList = z
  .array(z.enum(GUILD_PERMISSIONS))
  .max(GUILD_PERMISSIONS.length)
  .refine((list) => new Set(list).size === list.length, 'Each permission may be listed once.');

export const rankPermissionsSchema = z.strictObject({ officer: permissionList, member: permissionList });
export type RankPermissions = z.infer<typeof rankPermissionsSchema>;

/**
 * What a guild gets before its leader saves anything. Officers keep the guild bank, as they had before ranks were
 * configurable (Kenny, 2026-12-12); everything else stays leader-only, so upgrading changes nobody's access.
 */
export const DEFAULT_RANK_PERMISSIONS: RankPermissions = Object.freeze({
  officer: Object.freeze(['bank']) as unknown as GuildPermission[],
  member: Object.freeze([]) as unknown as GuildPermission[],
});

export const rankGuildIdSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/);

/** The stored document: one per guild, replaced whole under a UUID revision check. */
export const storedRankPermissionsSchema = z.strictObject({
  guildId: rankGuildIdSchema,
  revision: z.uuid(),
  ranks: rankPermissionsSchema,
  updatedAt: z.iso.datetime(),
  updatedBy: z.string().min(1).max(200),
});
export type StoredRankPermissions = z.infer<typeof storedRankPermissionsSchema>;

/** A leader's save. `revision` is the one they loaded (null when the guild never saved ranks). */
export const rankPermissionsInputSchema = z.strictObject({
  revision: z.uuid().nullable(),
  ranks: rankPermissionsSchema,
});
export type RankPermissionsInput = z.infer<typeof rankPermissionsInputSchema>;

const permissionSetSchema = z.strictObject({
  bank: z.boolean(),
  projects: z.boolean(),
  recruits: z.boolean(),
  events: z.boolean(),
});

/** What the ranks endpoint returns: the guild's settings plus what the caller's own rank may do. */
export const rankPermissionsViewSchema = z.strictObject({
  revision: z.uuid().nullable(),
  ranks: rankPermissionsSchema,
  updatedAt: z.iso.datetime().nullable(),
  updatedBy: z.string().max(200).nullable(),
  canEdit: z.boolean(),
  own: permissionSetSchema,
});
export type RankPermissionsView = z.infer<typeof rankPermissionsViewSchema>;

export const NO_GUILD_PERMISSIONS: Readonly<GuildPermissionSet> = Object.freeze({
  bank: false,
  projects: false,
  recruits: false,
  events: false,
});
export const ALL_GUILD_PERMISSIONS: Readonly<GuildPermissionSet> = Object.freeze({
  bank: true,
  projects: true,
  recruits: true,
  events: true,
});

/** Which configurable rank an in-game role number belongs to, or null for the leader and unknown ranks. */
export function configurableRank(role: number | null): ConfigurableRank | null {
  if (role === GUILD_OFFICER_ROLE) return 'officer';
  if (role === GUILD_MEMBER_ROLE) return 'member';
  return null;
}

/**
 * The permissions of a freshly verified in-game role under a guild's rank settings. The leader always holds all of
 * them; a missing or unknown role (null, or any number other than 1, 50 and 100) holds none.
 */
export function permissionsForRole(role: number | null, ranks: RankPermissions): GuildPermissionSet {
  if (role === GUILD_LEADER_ROLE) return { ...ALL_GUILD_PERMISSIONS };
  const rank = configurableRank(role);
  if (!rank) return { ...NO_GUILD_PERMISSIONS };
  const granted = new Set(ranks[rank]);
  return {
    bank: granted.has('bank'),
    projects: granted.has('projects'),
    recruits: granted.has('recruits'),
    events: granted.has('events'),
  };
}

/** Puts each rank's permissions in the canonical order so saved documents and comparisons are stable. */
export function canonicalRankPermissions(ranks: RankPermissions): RankPermissions {
  const order = (list: readonly GuildPermission[]) =>
    GUILD_PERMISSIONS.filter((permission) => list.includes(permission));
  return { officer: order(ranks.officer), member: order(ranks.member) };
}
