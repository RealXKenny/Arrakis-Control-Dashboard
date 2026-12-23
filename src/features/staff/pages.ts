/**
 * Staff pages whose tier an owner can choose (#173). Browser-safe: the owner editor, the Staff menu and the server
 * gates all read this one catalog, so a page, its menu entry and its API routes always agree on who may open it.
 *
 * Why the owner pages are not in this list: owners must never be able to lock themselves out. /owner, /owner/staff,
 * /owner/security and /owner/database stay fixed at the owner tier in code, and owners pass every other gate because a
 * higher tier includes every lower one. The lowest tier an owner can pick is moderator, so no page here can ever be
 * opened to plain members.
 */
import { atLeast, type StaffLevel, type StaffTier } from './model';

export type StaffPageSection = 'moderation' | 'administration';

export type StaffPageDefinition = {
  /** Stable id stored in settings and passed to the page and API gates. Never rename one: saved choices use it. */
  readonly id: string;
  readonly path: string;
  readonly label: string;
  readonly section: StaffPageSection;
  /** The tier the page had before #173, used whenever an owner has not chosen another. */
  readonly defaultTier: StaffTier;
};

export const STAFF_PAGES = [
  { id: 'mod', path: '/mod', label: 'Moderation dashboard', section: 'moderation', defaultTier: 'moderator' },
  { id: 'mod-members', path: '/mod/members', label: 'Members', section: 'moderation', defaultTier: 'moderator' },
  { id: 'mod-tickets', path: '/mod/tickets', label: 'Tickets', section: 'moderation', defaultTier: 'moderator' },
  { id: 'admin', path: '/admin', label: 'Admin dashboard', section: 'administration', defaultTier: 'admin' },
  { id: 'admin-site', path: '/admin/site', label: 'Site controls', section: 'administration', defaultTier: 'admin' },
  { id: 'admin-audit', path: '/admin/audit', label: 'Audit log', section: 'administration', defaultTier: 'admin' },
  { id: 'admin-health', path: '/admin/health', label: 'Health', section: 'administration', defaultTier: 'admin' },
  { id: 'admin-bot', path: '/admin/bot', label: 'Discord bot', section: 'administration', defaultTier: 'admin' },
  {
    id: 'admin-transfers',
    path: '/admin/transfers',
    label: 'Transfers',
    section: 'administration',
    defaultTier: 'admin',
  },
  { id: 'admin-events', path: '/admin/events', label: 'Events', section: 'administration', defaultTier: 'admin' },
  { id: 'admin-rules', path: '/admin/rules', label: 'Rule book', section: 'administration', defaultTier: 'admin' },
  { id: 'admin-prizes', path: '/admin/prizes', label: 'Prizes', section: 'administration', defaultTier: 'admin' },
  { id: 'admin-economy', path: '/admin/economy', label: 'Economy', section: 'administration', defaultTier: 'admin' },
  {
    id: 'admin-base-backups',
    path: '/admin/base-backups',
    label: 'Base converter',
    section: 'administration',
    defaultTier: 'admin',
  },
  { id: 'admin-backups', path: '/admin/backups', label: 'Backups', section: 'administration', defaultTier: 'admin' },
] as const satisfies readonly StaffPageDefinition[];

export type StaffPageId = (typeof STAFF_PAGES)[number]['id'];

/** Owner choices that differ from the defaults. Missing pages use their default tier. */
export type StaffPageTiers = Partial<Record<StaffPageId, StaffTier>>;

const BY_ID = new Map<string, StaffPageDefinition>(STAFF_PAGES.map((page) => [page.id, page]));
const TIERS: readonly StaffTier[] = ['moderator', 'admin', 'owner'];

export function isStaffPageId(value: unknown): value is StaffPageId {
  return typeof value === 'string' && BY_ID.has(value);
}

export function isStaffTier(value: unknown): value is StaffTier {
  return typeof value === 'string' && (TIERS as readonly string[]).includes(value);
}

/** The tier that opens `page` right now: the owner's choice, or the page's default. */
export function pageTier(page: StaffPageId, tiers: StaffPageTiers | undefined): StaffTier {
  return tiers?.[page] ?? BY_ID.get(page)!.defaultTier;
}

/** True when a member at `level` may open `page` under the current choices. */
export function canOpenPage(level: StaffLevel, page: StaffPageId, tiers: StaffPageTiers | undefined): boolean {
  return atLeast(level, pageTier(page, tiers));
}

/**
 * Keeps only known pages with a valid tier, and drops entries equal to the default so the stored record only holds
 * real changes (and a later change of a default in code still reaches pages nobody customised).
 */
export function cleanPageTiers(value: unknown): StaffPageTiers {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out: StaffPageTiers = {};
  for (const page of STAFF_PAGES) {
    const tier = (value as Record<string, unknown>)[page.id];
    if (isStaffTier(tier) && tier !== page.defaultTier) out[page.id] = tier;
  }
  return out;
}
