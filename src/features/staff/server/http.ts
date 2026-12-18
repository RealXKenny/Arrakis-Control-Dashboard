import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { readAudit, readAuditBetween, recordAudit } from '../../../lib/security/audit';
import {
  AUDIT_DEFAULT_ROWS,
  AUDIT_MAX_ROWS,
  AUDIT_SCAN_LIMIT,
  auditCsv,
  auditFiltersToQuery,
  auditWindow,
  matchesAuditFilters,
  parseAuditFilters,
} from '../audit-filters';
import { json } from '../../../server/http';
import { parseRoleIds, readGuildMember } from '../../auth/server/discord-roles';
import { revokeAllSessionsForUser } from '../../auth/server/session-store';
import { clearSessionDevices } from '../../auth/server/session-devices';
import { getAccount } from '../../auth/server/users';
import { readJson } from '../../admin/server/http';
import { requireStepUp, twoStepRequired } from '../../admin/server/step-up';
import { twoStepStatus } from '../../admin/server/two-step';
import { readDirectoryEntry, readDiscordActions, searchMembers } from './member-directory';
import {
  atLeast,
  buildTimeline,
  canActOn,
  LARGE_TRADE_PATTERN,
  moderatorMayRead,
  TIMEOUT_HOURS,
  type Restriction,
  type StaffLevel,
  type StaffTier,
} from '../model';
import { cleanPageTiers, pageTier, STAFF_PAGES, type StaffPageId } from '../pages';
import { FEATURE_SWITCHES } from '../feature-switches';
import { WATCHLIST_LIMITS } from '../watchlist';
import { addWatch, readWatchEntry, readWatchlist, removeWatch } from './watchlist';
import { isConfiguredOwner, levelFrom, requireStaffApi, requireStaffPageApi, type StaffAccess } from './access';
import {
  addNote,
  clearRestriction,
  readGrant,
  readGrants,
  readNotes,
  readRestriction,
  readRestrictions,
  readSiteSettings,
  removeGrant,
  removeNote,
  setGrant,
  setRestriction,
  updateSiteSettings,
} from './store';

const discordId = z
  .string()
  .trim()
  .regex(/^\d{15,25}$/);
const reason = z.string().trim().min(3).max(300);

/** The target member's tier, from fresh Discord roles plus their grant. Unknown members count as members. */
async function targetLevel(
  id: string,
): Promise<{ level: StaffLevel; member: Awaited<ReturnType<typeof readGuildMember>> }> {
  const [member, grant] = await Promise.all([readGuildMember(id), readGrant(id).catch(() => null)]);
  if (isConfiguredOwner(id)) return { level: 'owner', member };
  return { level: levelFrom(id, member?.roles ?? [], member ? (grant?.level ?? null) : null), member };
}

function audit(
  access: StaffAccess,
  event: string,
  data: Record<string, unknown>,
  outcome: 'success' | 'denied' = 'success',
) {
  void recordAudit({ event, outcome, actor: access.session.user.id, data: { tier: access.level, ...data } });
}

/* ----------------------------------------------------------------- members */

const searchQuery = z.string().trim().min(2).max(64);

/** Members search (`?q=`): Discord user id, Discord name, server nickname or character name. */
async function searchStaffMembers(access: StaffAccess, raw: string) {
  const query = searchQuery.safeParse(raw);
  if (!query.success)
    throw new AppError(
      'Search with at least 2 characters (a name, character or Discord ID).',
      400,
      'INVALID_SEARCH',
      true,
    );
  const matches = await searchMembers(query.data);
  audit(access, 'staff.member_search', { count: matches.length });
  return json({ query: query.data, matches });
}

export async function getStaffMember(request: Request) {
  const access = await requireStaffPageApi('mod-members', undefined, 60);
  const params = new URL(request.url).searchParams;
  if (params.has('q')) return searchStaffMembers(access, params.get('q') ?? '');
  // The whole watchlist (#171) for the Members page list; no per-member reads, so no lookup audit.
  if (params.get('watchlist') === '1') return json({ watchlist: await readWatchlist() });
  const id = discordId.safeParse(params.get('id') ?? '');
  if (!id.success) throw new AppError('Enter a Discord user ID (15 to 25 digits).', 400, 'INVALID_MEMBER', true);
  const [{ level, member }, account, restriction, notes, grant, discordActions, directory, trail, watch] =
    await Promise.all([
      targetLevel(id.data),
      getAccount(id.data).catch(() => null),
      readRestriction(id.data),
      readNotes(id.data),
      readGrant(id.data).catch(() => null),
      readDiscordActions(id.data).catch(() => []),
      readDirectoryEntry(id.data),
      readAudit(500).catch(() => []),
      readWatchEntry(id.data).catch(() => null),
    ]);
  const timeline = buildTimeline({
    discord: discordActions,
    audit: trail.filter(
      (event) => event.data?.target === id.data && (atLeast(access.level, 'admin') || moderatorMayRead(event.event)),
    ),
    notes,
    accountCreatedAt: account?.createdAt ?? null,
  });
  audit(access, 'staff.member_lookup', { target: id.data });
  return json({
    id: id.data,
    member: member
      ? {
          username: member.username,
          displayName: member.nick ?? member.globalName ?? member.username,
          joinedAt: member.joinedAt,
          roleCount: member.roles.length,
        }
      : null,
    hasAccount: Boolean(account),
    character: directory?.character ?? null,
    lastSeenAt: directory?.seenAt || null,
    timeline,
    level,
    grant: grant ? { level: grant.level, at: grant.at } : null,
    restriction,
    notes,
    watch,
    canAct: canActOn(access.level, level) && access.session.user.id !== id.data,
    canBan: atLeast(access.level, 'admin'),
  });
}

const memberAction = z.discriminatedUnion('action', [
  z.object({ action: z.literal('note'), id: discordId, text: z.string().trim().min(2).max(1000) }).strict(),
  z.object({ action: z.literal('remove-note'), id: discordId, noteId: z.string().uuid() }).strict(),
  z
    .object({
      action: z.literal('timeout'),
      id: discordId,
      hours: z
        .number()
        .int()
        .refine((hours) => (TIMEOUT_HOURS as readonly number[]).includes(hours)),
      reason,
    })
    .strict(),
  z.object({ action: z.literal('ban'), id: discordId, reason }).strict(),
  z.object({ action: z.literal('lift'), id: discordId }).strict(),
  z.object({ action: z.literal('sign-out'), id: discordId }).strict(),
  z
    .object({
      action: z.literal('watch'),
      id: discordId,
      character: z.string().trim().min(1).max(WATCHLIST_LIMITS.character),
      note: z.string().trim().max(WATCHLIST_LIMITS.note),
      days: z.number().int().min(WATCHLIST_LIMITS.minDays).max(WATCHLIST_LIMITS.maxDays),
    })
    .strict(),
  z.object({ action: z.literal('unwatch'), id: discordId }).strict(),
]);

export async function postStaffMember(request: Request) {
  const access = await requireStaffPageApi('mod-members', request, 30);
  const input = await readJson(request, memberAction, 4096);
  const actor = access.session.user.id;

  if (input.action === 'note') {
    const notes = await addNote(input.id, actor, input.text);
    audit(access, 'staff.member_note', { target: input.id });
    return json({ notes });
  }
  if (input.action === 'remove-note') {
    const notes = await removeNote(input.id, input.noteId);
    audit(access, 'staff.member_note_removed', { target: input.id });
    return json({ notes });
  }
  // The watchlist (#171) only changes who staff keep an eye on, not the member's access, so like notes it needs
  // neither a step-up nor a lower-tier target. Every add and remove is audited with the target.
  if (input.action === 'watch') {
    const entry = await addWatch({ ...input, by: actor }).catch((error: unknown) => {
      if (error instanceof Error && error.message === 'full')
        throw new AppError(
          `The watchlist already holds ${WATCHLIST_LIMITS.entries} members. Remove one first.`,
          409,
          'WATCHLIST_FULL',
          true,
        );
      throw error;
    });
    audit(access, 'staff.watchlist_add', { target: input.id, days: input.days });
    return json({ watch: { ...entry, online: false, lastLoginAt: null } });
  }
  if (input.action === 'unwatch') {
    const removed = await removeWatch(input.id);
    audit(access, 'staff.watchlist_remove', { target: input.id, removed });
    return json({ watch: null });
  }

  // Everything below changes someone's access: a fresh step-up and a lower-tier target are required.
  await requireStepUp(access.session, access.sessionId);
  const { level } = await targetLevel(input.id);
  if (input.id === actor || !canActOn(access.level, level)) {
    audit(access, `staff.member_${input.action.replace('-', '_')}`, { target: input.id }, 'denied');
    throw new AppError('You can only act on members below your own staff tier.', 403, 'STAFF_TARGET_DENIED', true);
  }

  if (input.action === 'lift') {
    const lifted = await clearRestriction(input.id);
    audit(access, 'staff.member_lift', { target: input.id, lifted });
    return json({ restriction: null });
  }
  if (input.action === 'sign-out') {
    await revokeAllSessionsForUser(input.id);
    await clearSessionDevices(input.id).catch(() => undefined);
    audit(access, 'staff.member_sign_out', { target: input.id });
    return json({ signedOut: true });
  }
  if (input.action === 'ban' && !atLeast(access.level, 'admin'))
    throw new AppError('Only administrators and owners can ban from the dashboard.', 403, 'ADMIN_REQUIRED', true);

  const restriction: Restriction =
    input.action === 'ban'
      ? { kind: 'ban', reason: input.reason, by: actor, at: Date.now() }
      : {
          kind: 'timeout',
          reason: input.reason,
          by: actor,
          at: Date.now(),
          until: Date.now() + input.hours * 60 * 60_000,
        };
  await setRestriction(input.id, restriction);
  // Existing sessions end at once; the sign-in check keeps them out until the restriction ends.
  await revokeAllSessionsForUser(input.id);
  await clearSessionDevices(input.id).catch(() => undefined);
  audit(access, `staff.member_${input.action}`, {
    target: input.id,
    ...(input.action === 'timeout' ? { hours: input.hours } : {}),
  });
  return json({ restriction });
}

/* ---------------------------------------------------------------- overview */

/** Moderator hub: active restrictions and recent staff activity the viewer may read. */
export async function getStaffOverview() {
  const access = await requireStaffApi('moderator');
  const restrictions = Object.entries(await readRestrictions())
    .map(([id, restriction]) => ({ id, ...restriction }))
    .sort((a, b) => b.at - a.at)
    .slice(0, 100);
  const activity = (await readAudit(300))
    .filter(
      (event) =>
        event.event.startsWith('staff.') ||
        event.event.startsWith('moderation.') ||
        event.event.startsWith('marketplace.'),
    )
    .filter((event) => atLeast(access.level, 'admin') || moderatorMayRead(event.event))
    .slice(0, 25);
  return json({ level: access.level, restrictions, activity });
}

/* ------------------------------------------------------------------- audit */

/**
 * The filtered audit list shared by the page and its exports (#151). Reads up to {@link AUDIT_SCAN_LIMIT} stored
 * events in the requested date window, newest first, then applies the action, person and outcome filters and the
 * tier scope. The page and both exports call this with the same query string, so a download always holds exactly
 * the rows on screen.
 */
async function filteredAudit(params: URLSearchParams, tier: StaffTier, defaultLimit = AUDIT_DEFAULT_ROWS) {
  const filters = parseAuditFilters(params);
  if (!filters) throw new AppError('Check the audit filters.', 400, 'INVALID_AUDIT_QUERY', true);
  const { min, max } = auditWindow(filters);
  const events = (await readAuditBetween(min, max, AUDIT_SCAN_LIMIT)).filter(
    (event) => (tier !== 'moderator' || moderatorMayRead(event.event)) && matchesAuditFilters(event, filters),
  );
  return { filters, events: events.slice(0, filters.limit ?? defaultLimit) };
}

/**
 * Tier for the audit API (#173). Moderators keep their moderation-only read and administrators the export, as before,
 * whatever tier the Audit log page has; but when an owner raises the page to owners only, the API follows, so nobody
 * below an owner can still read the trail through the API.
 */
async function auditTier(base: StaffTier): Promise<StaffTier> {
  return pageTier('admin-audit', (await readSiteSettings()).pageTiers) === 'owner' ? 'owner' : base;
}

/** Administrators and owners read the whole trail; moderators only moderation and member-action events. */
export async function getStaffAudit(request: Request) {
  const access = await requireStaffApi(await auditTier('moderator'), undefined, 30);
  const tier: StaffTier = atLeast(access.level, 'admin') ? 'admin' : 'moderator';
  const env = getServerEnv();
  const { events } = await filteredAudit(new URL(request.url).searchParams, tier);
  return json({
    stored: env.AUDIT_LOG_REDIS === true,
    scope: tier === 'admin' ? 'all' : 'moderation',
    events,
  });
}

/**
 * Download the filtered audit list (#151). `format=csv` (administrators and owners) is the staff-review export: the
 * same rows as the page for the same filters, without network addresses. The JSON export (no `format`, owner only)
 * keeps every stored field and, with no filters, the newest 500 events as before.
 */
export async function exportStaffAudit(request: Request) {
  const access = await requireStaffApi(await auditTier('admin'), undefined, 10);
  const params = new URL(request.url).searchParams;
  const csv = params.get('format') === 'csv';
  // The full JSON export (network addresses included) stays with owners, as before #151.
  if (!csv && access.level !== 'owner')
    throw new AppError('Dashboard owner access is required.', 403, 'OWNER_REQUIRED', true);
  const stamp = new Date().toISOString().slice(0, 10);
  if (csv) {
    const { filters, events } = await filteredAudit(params, 'admin');
    audit(access, 'staff.audit_export', {
      count: events.length,
      format: 'csv',
      filtered: auditFiltersToQuery(filters) !== '',
    });
    return new Response(auditCsv(events), {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="arrakis-audit-${stamp}.csv"`,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }
  const { filters, events } = await filteredAudit(params, 'owner', AUDIT_MAX_ROWS);
  audit(access, 'staff.audit_export', {
    count: events.length,
    format: 'json',
    filtered: auditFiltersToQuery(filters) !== '',
  });
  return json({ exportedAt: new Date().toISOString(), events }, 200, {
    'Content-Disposition': `attachment; filename="arrakis-audit-${stamp}.json"`,
  });
}

/* -------------------------------------------------------------------- site */

const siteAction = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('announce'),
      text: z.string().trim().min(3).max(300),
      tone: z.enum(['info', 'warn']),
      hours: z
        .number()
        .int()
        .min(0)
        .max(24 * 30),
    })
    .strict(),
  z.object({ action: z.literal('clear-announcement') }).strict(),
  z.object({ action: z.literal('maintenance-on'), message: z.string().trim().min(3).max(300) }).strict(),
  z.object({ action: z.literal('maintenance-off') }).strict(),
  // #168: Solaris both sides of a bank trade must reach before both members confirm twice; null turns it off.
  z.object({ action: z.literal('large-trade'), solaris: z.string().regex(LARGE_TRADE_PATTERN).nullable() }).strict(),
  // #211: switch one member feature off (`on: false`) or back on, without a restart.
  z.object({ action: z.literal('feature'), feature: z.enum(FEATURE_SWITCHES), on: z.boolean() }).strict(),
]);

export async function getStaffSite() {
  await requireStaffPageApi('admin-site');
  const env = getServerEnv();
  return json({
    settings: await readSiteSettings({ fresh: true }),
    // #211: which features their environment setting already keeps closed, so the Site page can say so.
    closedByServer: { bank: env.BANK_ENABLED !== true, poker: env.POKER_ACTIVITY_ENABLED !== true },
  });
}

export async function postStaffSite(request: Request) {
  const access = await requireStaffPageApi('admin-site', request, 20);
  await requireStepUp(access.session, access.sessionId);
  const input = await readJson(request, siteAction, 2048);
  const by = access.session.user.id;
  const now = Date.now();
  const settings = await updateSiteSettings((current) => {
    const next = { ...current };
    if (input.action === 'announce')
      next.announcement = {
        text: input.text,
        tone: input.tone,
        by,
        at: now,
        ...(input.hours > 0 ? { until: now + input.hours * 60 * 60_000 } : {}),
      };
    if (input.action === 'clear-announcement') delete next.announcement;
    if (input.action === 'maintenance-on') next.maintenance = { message: input.message, by, at: now };
    if (input.action === 'maintenance-off') delete next.maintenance;
    if (input.action === 'large-trade') {
      if (input.solaris === null) delete next.largeTradeSolaris;
      else next.largeTradeSolaris = input.solaris;
    }
    if (input.action === 'feature') {
      const off = { ...next.featuresOff };
      if (input.on) delete off[input.feature];
      // Switching an already-off feature off again keeps who switched it off first and when.
      else off[input.feature] = off[input.feature] ?? { by, at: now };
      next.featuresOff = off;
    }
    return next;
  });
  audit(
    access,
    `staff.site_${input.action.replace(/-/g, '_')}`,
    input.action === 'large-trade'
      ? { solaris: input.solaris }
      : input.action === 'feature'
        ? { feature: input.feature, on: input.on }
        : {},
  );
  return json({ settings });
}

/* ------------------------------------------------------------------- owner */

function configuredRoles(value: string | undefined): number {
  return parseRoleIds(value)?.length ?? 0;
}

async function ownerSnapshot(access: StaffAccess) {
  const env = getServerEnv();
  const grants = await readGrants();
  const settings = await readSiteSettings({ fresh: true });
  const twoStep = await twoStepStatus(access.session.user.id).catch(() => null);
  let redis = false;
  try {
    redis = Boolean(getRedisClient());
  } catch {
    redis = false;
  }
  return {
    grants: Object.entries(grants)
      .map(([id, grant]) => ({ id, ...grant }))
      .sort((a, b) => b.at - a.at),
    settings,
    roles: {
      ownerUsers: (env.OWNER_DISCORD_USER_IDS ?? '').split(',').filter((id) => id.trim()).length,
      owner: configuredRoles(env.OWNER_DISCORD_ROLE_IDS),
      admin: configuredRoles(env.ADMINISTRATOR_DISCORD_ROLE_IDS),
      moderator: configuredRoles(env.MODERATOR_DISCORD_ROLE_IDS),
      eventReviewer: configuredRoles(env.EVENT_REVIEWER_DISCORD_ROLE_IDS),
      backupViewer: configuredRoles(env.BACKUP_VIEWER_DISCORD_ROLE_IDS),
    },
    security: {
      twoStepRequiredBySetting: env.ADMIN_REQUIRE_TWO_STEP === true,
      twoStepRequired: await twoStepRequired(),
      ownTwoStep: Boolean(twoStep?.enrolled),
      auditStored: env.AUDIT_LOG_REDIS === true,
      auditStdout: env.AUDIT_LOG_STDOUT === true,
      auditRetentionDays: env.AUDIT_LOG_RETENTION_DAYS ?? 90,
      botTokenSet: Boolean(env.DISCORD_BOT_TOKEN),
      verifiedRoleSet: Boolean(env.VERIFIED_MEMBER_ROLE_ID),
      redis,
    },
  };
}

export async function getStaffOwner() {
  const access = await requireStaffApi('owner');
  return json(await ownerSnapshot(access));
}

/**
 * The whole page-tier table from the owner editor (#173): every key must be a page from the catalog and every value a
 * staff tier. Unknown pages are refused rather than ignored, so a stale editor cannot silently save half a table.
 */
const tierInput = z.enum(['moderator', 'admin', 'owner']);
const pageTiersInput = z
  .object(
    Object.fromEntries(STAFF_PAGES.map((page) => [page.id, tierInput.optional()])) as Record<
      StaffPageId,
      z.ZodOptional<typeof tierInput>
    >,
  )
  .strict();

const ownerAction = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('grant'),
      id: discordId,
      level: z.enum(['moderator', 'admin']),
      note: z.string().trim().max(200).optional(),
    })
    .strict(),
  z.object({ action: z.literal('revoke'), id: discordId }).strict(),
  z.object({ action: z.literal('require-two-step'), on: z.boolean() }).strict(),
  z.object({ action: z.literal('lockdown'), reason }).strict(),
  z.object({ action: z.literal('unlock') }).strict(),
  z.object({ action: z.literal('sign-out-staff') }).strict(),
  z.object({ action: z.literal('page-tiers'), tiers: pageTiersInput }).strict(),
]);

export async function postStaffOwner(request: Request) {
  const access = await requireStaffApi('owner', request, 20);
  await requireStepUp(access.session, access.sessionId);
  const input = await readJson(request, ownerAction, 2048);
  const by = access.session.user.id;

  if (input.action === 'grant') {
    if (input.id === by || isConfiguredOwner(input.id))
      throw new AppError('Owners already have every staff tier.', 400, 'GRANT_NOT_NEEDED', true);
    const member = await readGuildMember(input.id);
    if (!member)
      throw new AppError(
        'That Discord user is not in the server (or the bot cannot read members).',
        404,
        'MEMBER_NOT_FOUND',
        true,
      );
    await setGrant(input.id, input.level, by, input.note);
    audit(access, 'staff.grant', { target: input.id, level: input.level });
  }
  if (input.action === 'revoke') {
    const removed = await removeGrant(input.id);
    // Their staff pages stop working on the next request; signing them out also clears any open admin step-up.
    if (removed) await revokeAllSessionsForUser(input.id);
    audit(access, 'staff.revoke', { target: input.id, removed });
  }
  if (input.action === 'require-two-step') {
    if (input.on && !(await twoStepStatus(by).catch(() => null))?.enrolled)
      throw new AppError(
        'Set up your own authenticator app first, so you are not locked out.',
        409,
        'ENROL_FIRST',
        true,
      );
    await updateSiteSettings((current) => ({ ...current, requireTwoStep: input.on }));
    audit(access, 'staff.require_two_step', { on: input.on });
  }
  if (input.action === 'lockdown') {
    await updateSiteSettings((current) => ({ ...current, lockdown: { reason: input.reason, by, at: Date.now() } }));
    audit(access, 'staff.lockdown', {});
  }
  if (input.action === 'unlock') {
    await updateSiteSettings((current) => {
      const next = { ...current };
      delete next.lockdown;
      return next;
    });
    audit(access, 'staff.unlock', {});
  }
  if (input.action === 'page-tiers') {
    // Pages left out of the table go back to their default; cleanSettings drops entries equal to the default.
    const before = (await readSiteSettings({ fresh: true })).pageTiers ?? {};
    const saved = await updateSiteSettings((current) => ({ ...current, pageTiers: cleanPageTiers(input.tiers) }));
    const after = saved.pageTiers ?? {};
    const changed = STAFF_PAGES.filter((page) => pageTier(page.id, before) !== pageTier(page.id, after)).map(
      (page) => `${page.id}:${pageTier(page.id, before)}>${pageTier(page.id, after)}`,
    );
    audit(access, 'staff.page_tiers', { changed: changed.join(',') || 'none' });
  }
  if (input.action === 'sign-out-staff') {
    // Dashboard-granted staff can be signed out from here; Discord-role staff lose access when their role goes.
    const ids = Object.keys(await readGrants()).filter((id) => id !== by);
    await Promise.all(ids.map((id) => revokeAllSessionsForUser(id).catch(() => undefined)));
    audit(access, 'staff.sign_out_staff', { count: ids.length });
  }
  return json(await ownerSnapshot(access));
}
