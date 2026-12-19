import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { readAuditSince, type StoredAuditEvent } from '../../../lib/security/audit';
import { readGuildMember, parseRoleIds } from '../../auth/server/discord-roles';
import { moderatorMayRead, STAFF_LABELS, type GrantableTier, type Restriction, type SiteSettings } from '../model';
import { readGrants, readRestrictions, readSiteSettings } from './store';
import type { BotStats } from '../../bot/server/bot-stats-store';
import { STAFF_ACTIVITY_WEEKS, staffActivitySummary, type StaffActivity } from './staff-activity';

/**
 * Read models for the three staff overview dashboards. Every source is optional: a slow or missing source becomes
 * `null` and the page says so, it never blocks the whole dashboard. Nothing here names a member to a lower tier than
 * the page's own, and no secret or setting value leaves the server (only "set" / "not set").
 */

const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

/** Resolve within `ms` or give `null`; a failed source is `null` too. */
export async function settle<T>(work: Promise<T> | (() => Promise<T>), ms = 4000): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const promise = typeof work === 'function' ? work() : work;
  promise.catch(() => undefined);
  try {
    return await Promise.race([
      promise,
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), ms);
        timer.unref?.();
      }),
    ]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export type Series = { label: string; value: number }[];

/** Counts per bucket, oldest first: `count` buckets of `size` ms ending at `now`. */
export function bucketCounts(
  times: number[],
  now: number,
  size: number,
  count: number,
  label: (start: number) => string,
): Series {
  const start = now - size * count;
  const values = new Array<number>(count).fill(0);
  for (const at of times) {
    if (at < start || at > now) continue;
    values[Math.min(count - 1, Math.floor((at - start) / size))] += 1;
  }
  return values.map((value, index) => ({ label: label(start + index * size), value }));
}

const dayLabel = (at: number) => new Date(at).toISOString().slice(5, 10);
const hourLabel = (at: number) => `${new Date(at).toISOString().slice(11, 13)}:00`;

function eventTimes(events: StoredAuditEvent[], test: (event: StoredAuditEvent) => boolean): number[] {
  return events.filter(test).flatMap((event) => {
    const at = Date.parse(event.at);
    return Number.isFinite(at) ? [at] : [];
  });
}

/** The bot's own counts (tickets, suggestions, giveaways, honeypot...), sent every few minutes. */
export type BotFeed = { stats: BotStats; fresh: boolean; dayLabels: string[] };

export function botFeed(stats: BotStats | null, now: number): BotFeed | null {
  if (!stats) return null;
  const collected = Date.parse(stats.collectedAt);
  const end = Number.isFinite(collected) ? collected : stats.receivedAt;
  return {
    stats,
    fresh: now - stats.receivedAt < 20 * 60_000,
    dayLabels: Array.from({ length: 14 }, (_, index) => dayLabel(end - (13 - index) * DAY)),
  };
}

const readFeed = (now: number) =>
  settle(import('../../bot/server/bot-stats-store').then(async (module) => botFeed(await module.readBotStats(), now)));

export type ActivityRow = {
  id: string;
  at: string;
  event: string;
  outcome: StoredAuditEvent['outcome'];
  actor?: string;
  data?: StoredAuditEvent['data'];
};
const activityRow = (event: StoredAuditEvent): ActivityRow => ({
  id: event.id,
  at: event.at,
  event: event.event,
  outcome: event.outcome,
  actor: event.actor,
  data: event.data,
});

/* -------------------------------------------------------------- moderator */

export type ModDashboard = {
  generatedAt: number;
  cases: {
    open: number;
    assigned: number;
    unassigned: number;
    resolved7d: number;
    new7d: number;
    oldestOpenHours: number | null;
    byType: Series;
    perDay: Series;
    queue: Array<{
      id: string;
      subject: string;
      type: string;
      status: string;
      createdAt: string;
      assignee: string | null;
    }>;
  } | null;
  restrictions: { timeouts: number; bans: number; endingSoon: number; list: Array<Restriction & { id: string }> };
  marketplace: { hidden: number; removed: number } | null;
  activity: { perDay: Series; recent: ActivityRow[]; actions7d: number } | null;
  discord: BotFeed | null;
  settings: SiteSettings;
};

const CASE_TYPES: Record<string, string> = {
  'player-report': 'Player reports',
  'listing-report': 'Listing reports',
  'assistance-abuse': 'Help abuse',
};

export async function modDashboard(now = Date.now()): Promise<ModDashboard> {
  const [cases, restrictions, listingStates, audit, settings, discord] = await Promise.all([
    settle(import('../../moderation/server/cases-store').then((module) => module.readModerationCases())),
    readRestrictions().catch(() => ({}) as Record<string, Restriction>),
    settle(import('../../bases/server/listing-state').then((module) => module.readListingStates())),
    settle(readAuditSince(now - 14 * DAY)),
    readSiteSettings(),
    readFeed(now),
  ]);

  const restrictionList = Object.entries(restrictions)
    .map(([id, restriction]) => ({ id, ...restriction }))
    .sort((a, b) => b.at - a.at);

  let caseView: ModDashboard['cases'] = null;
  if (cases) {
    const open = cases.filter((row) => row.status === 'open' || row.status === 'assigned');
    const oldest = open.reduce<number | null>((min, row) => {
      const at = Date.parse(row.createdAt);
      return Number.isFinite(at) && (min === null || at < min) ? at : min;
    }, null);
    caseView = {
      open: open.length,
      assigned: open.filter((row) => row.status === 'assigned').length,
      unassigned: open.filter((row) => row.status === 'open').length,
      new7d: cases.filter((row) => Date.parse(row.createdAt) >= now - 7 * DAY).length,
      resolved7d: cases.filter((row) => row.closedAt && Date.parse(row.closedAt) >= now - 7 * DAY).length,
      oldestOpenHours: oldest === null ? null : Math.max(0, Math.round((now - oldest) / HOUR)),
      byType: Object.entries(CASE_TYPES).map(([type, label]) => ({
        label,
        value: open.filter((row) => row.type === type).length,
      })),
      perDay: bucketCounts(
        cases.map((row) => Date.parse(row.createdAt)).filter(Number.isFinite),
        now,
        DAY,
        14,
        dayLabel,
      ),
      queue: open
        .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
        .slice(0, 6)
        .map((row) => ({
          id: row.id,
          subject: row.subjectName,
          type: CASE_TYPES[row.type] ?? row.type,
          status: row.status,
          createdAt: row.createdAt,
          assignee: row.assigneeName,
        })),
    };
  }

  let marketplace: ModDashboard['marketplace'] = null;
  if (listingStates) {
    const states = [...listingStates.moderation.values()];
    marketplace = {
      hidden: states.filter((state) => state.status === 'hidden').length,
      removed: states.filter((state) => state.status === 'removed').length,
    };
  }

  let activity: ModDashboard['activity'] = null;
  if (audit) {
    const readable = audit.filter((event) => moderatorMayRead(event.event));
    activity = {
      perDay: bucketCounts(
        eventTimes(readable, () => true),
        now,
        DAY,
        14,
        dayLabel,
      ),
      recent: readable.slice(0, 8).map(activityRow),
      actions7d: eventTimes(readable, (event) => Boolean(event.actor)).filter((at) => at >= now - 7 * DAY).length,
    };
  }

  return {
    generatedAt: now,
    cases: caseView,
    restrictions: {
      timeouts: restrictionList.filter((row) => row.kind === 'timeout').length,
      bans: restrictionList.filter((row) => row.kind === 'ban').length,
      endingSoon: restrictionList.filter((row) => row.until && row.until - now < DAY).length,
      list: restrictionList.slice(0, 6),
    },
    marketplace,
    activity,
    discord,
    settings,
  };
}

/* ------------------------------------------------------------------ admin */

export type ComponentRow = { id: string; name: string; state: string; detail: string; uptime30: number | null };

export type AdminDashboard = {
  generatedAt: number;
  players: { online: number | null; peak24h: number | null; peak7d: number | null; hourly: Series } | null;
  status: {
    overall: string;
    stale: boolean;
    counts: Record<string, number>;
    components: ComponentRow[];
    events: Array<{ at: number; name: string; from: string; to: string }>;
  } | null;
  bot: { version: string; ready: boolean; pingMs: number | null; startedAt: string; receivedAt: number } | null;
  health: {
    version: string;
    uptimeSeconds: number;
    requests: number;
    serverErrors: number;
    memoryMb: number;
    eventLoopP99Ms: number;
    upstreamErrors: number;
    workersFailing: number;
    workers: number;
  } | null;
  economy: {
    characters: number;
    totalSolaris: string;
    top: Array<{ name: string; balance: string }>;
    fetchedAt: number;
  } | null;
  queues: { transfers: number | null; prizes: number | null };
  signIns: {
    ok24h: number;
    failed24h: number;
    denied24h: number;
    uniqueMembers24h: number;
    perHour: Series;
    failedPerHour: Series;
  } | null;
  eventMix: Series | null;
  /** Weekly moderation summary for the last four weeks (#107); null when the case store cannot be read. */
  staffActivity: StaffActivity | null;
  discord: BotFeed | null;
  settings: SiteSettings;
};

/** Most audit events read for the admin dashboard; a read that returns this many may not reach back four weeks. */
const ADMIN_AUDIT_LIMIT = 5000;

const CATEGORY: Array<[RegExp, string]> = [
  [/^auth\./, 'Sign-in'],
  [/^staff\.|^moderation\.|^marketplace\./, 'Staff and moderation'],
  [/^casino\.|^solaris\./, 'Economy'],
  [/^guild\./, 'Guilds'],
  [/^security\./, 'Security'],
  [/^community\.|^assistance\.|^rescue\./, 'Community'],
];

export async function adminDashboard(now = Date.now()): Promise<AdminDashboard> {
  const [
    online,
    population,
    statusPage,
    heartbeat,
    health,
    board,
    transfers,
    prizes,
    auditWeeks,
    cases,
    settings,
    discord,
  ] = await Promise.all([
    settle(import('../../portal/server/population').then((module) => module.readOnlineCount())),
    settle(import('../../portal/server/population').then((module) => module.readPopulationHistory())),
    settle(import('../../server-status/server/history').then((module) => module.readStatusPage(now))),
    settle(import('../../server-status/server/bot-heartbeat').then((module) => module.readBotHeartbeat())),
    settle(import('../../admin/server/health').then((module) => module.adminHealthOverview())),
    settle(
      import('../../solaris/server/leaderboard').then(async (module) => {
        const reading = await module.peekSolarisBoard();
        return reading ? { fetchedAt: reading.fetchedAt, board: module.publicBoard(reading.data) } : null;
      }),
    ),
    settle(import('../../casino/server/service').then((module) => module.adminOpenTransfers())),
    settle(
      import('../../solaris/server/prizes').then((module) => module.adminOpenPrizes(now)),
      6000,
    ),
    // One audit read covers the four-week staff summary (#107); the sign-in and mix panels use its last 7 days.
    settle(readAuditSince(now - STAFF_ACTIVITY_WEEKS * 7 * DAY, ADMIN_AUDIT_LIMIT)),
    settle(import('../../moderation/server/cases-store').then((module) => module.readModerationCases())),
    readSiteSettings(),
    readFeed(now),
  ]);
  const audit = auditWeeks ? auditWeeks.filter((event) => Date.parse(event.at) >= now - 7 * DAY) : null;

  let players: AdminDashboard['players'] = null;
  if (online || population) {
    const activity = population?.activity ?? [];
    const recent = activity.filter((point) => point.at >= now - DAY);
    const hourly: Series = [];
    for (let index = 0; index < 24; index++) {
      const start = now - DAY + index * HOUR;
      const slot = recent.filter((point) => point.at >= start && point.at < start + HOUR);
      hourly.push({
        label: hourLabel(start),
        value: slot.length ? Math.round(slot.reduce((sum, point) => sum + point.online, 0) / slot.length) : 0,
      });
    }
    players = {
      online: online?.data ?? null,
      peak24h: recent.length ? Math.max(...recent.map((point) => point.online)) : null,
      peak7d: activity.length ? Math.max(...activity.map((point) => point.online)) : null,
      hourly,
    };
  }

  let status: AdminDashboard['status'] = null;
  if (statusPage) {
    const counts: Record<string, number> = {};
    for (const component of statusPage.components) counts[component.state] = (counts[component.state] ?? 0) + 1;
    status = {
      overall: statusPage.overall,
      stale: statusPage.stale,
      counts,
      components: statusPage.components.map((component) => ({
        id: component.id,
        name: component.name,
        state: component.state,
        detail: component.detail,
        uptime30: component.uptime30,
      })),
      events: statusPage.events.slice(0, 5).map((event) => ({
        at: event.at,
        name: event.name,
        from: event.from,
        to: event.to,
      })),
    };
  }

  let economy: AdminDashboard['economy'] = null;
  if (board) {
    const entries = board.board.entries;
    let total = 0n;
    for (const entry of entries) {
      try {
        total += BigInt(entry.balance);
      } catch {
        // A malformed balance is left out of the total.
      }
    }
    economy = {
      characters: board.board.players,
      totalSolaris: total.toString(),
      top: entries.slice(0, 5).map((entry) => ({ name: entry.name ?? 'Unnamed character', balance: entry.balance })),
      fetchedAt: board.fetchedAt,
    };
  }

  let signIns: AdminDashboard['signIns'] = null;
  let eventMix: Series | null = null;
  if (audit) {
    const day = audit.filter((event) => Date.parse(event.at) >= now - DAY);
    const ok = day.filter((event) => event.event === 'auth.login' && event.outcome === 'success');
    const failed = day.filter((event) => event.event === 'auth.login_failed');
    signIns = {
      ok24h: ok.length,
      failed24h: failed.filter((event) => event.outcome === 'failure').length,
      denied24h: failed.filter((event) => event.outcome === 'denied').length,
      uniqueMembers24h: new Set(ok.map((event) => event.actor).filter(Boolean)).size,
      perHour: bucketCounts(
        eventTimes(ok, () => true),
        now,
        HOUR,
        24,
        hourLabel,
      ),
      failedPerHour: bucketCounts(
        eventTimes(failed, () => true),
        now,
        HOUR,
        24,
        hourLabel,
      ),
    };
    const mix = new Map<string, number>();
    for (const event of audit) {
      const label = CATEGORY.find(([pattern]) => pattern.test(event.event))?.[1] ?? 'Other';
      mix.set(label, (mix.get(label) ?? 0) + 1);
    }
    eventMix = [...mix].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }

  return {
    generatedAt: now,
    discord,
    players,
    status,
    bot: heartbeat
      ? {
          version: heartbeat.version,
          ready: heartbeat.gateway.ready,
          pingMs: heartbeat.gateway.pingMs,
          startedAt: heartbeat.startedAt,
          receivedAt: heartbeat.receivedAt,
        }
      : null,
    health: health
      ? {
          version: health.version,
          uptimeSeconds: health.uptimeSeconds,
          requests: health.totals.requests,
          serverErrors: health.totals.serverErrors,
          memoryMb: Math.round(health.memory.rss / 1024 / 1024),
          eventLoopP99Ms: Math.round(health.eventLoop.p99 * 1000),
          upstreamErrors: health.upstream.reduce((sum, row) => sum + row.errors, 0),
          workers: health.workers.length,
          workersFailing: health.workers.filter(
            (worker) => (worker.health as { lastOutcome?: string } | null)?.lastOutcome === 'failure',
          ).length,
        }
      : null,
    economy,
    queues: { transfers: transfers?.length ?? null, prizes: prizes?.length ?? null },
    signIns,
    eventMix,
    staffActivity: cases
      ? staffActivitySummary(cases, auditWeeks, now, (auditWeeks?.length ?? 0) >= ADMIN_AUDIT_LIMIT)
      : null,
    settings,
  };
}

/* ------------------------------------------------------------------ owner */

export type StaffMember = {
  id: string;
  name: string | null;
  tier: string;
  source: 'grant' | 'owner setting';
  since: number | null;
  note?: string;
  inServer: boolean;
};

export type OwnerDashboard = {
  roster: StaffMember[];
  tierRoles: Array<{ tier: string; roles: number }>;
  score: { value: number; checks: Array<{ label: string; ok: boolean; weight: number; hint: string }> };
  staffActions: { perDay: Series; byActor: Series; denied7d: number; total14d: number } | null;
  integrations: Array<{ label: string; on: boolean }>;
  settings: SiteSettings;
};

export async function ownerDashboard(ownerId: string, now = Date.now()): Promise<OwnerDashboard> {
  const env = getServerEnv();
  const [grants, audit, settings, twoStep, discord] = await Promise.all([
    readGrants().catch(() => ({}) as Awaited<ReturnType<typeof readGrants>>),
    settle(readAuditSince(now - 14 * DAY)),
    readSiteSettings({ fresh: true }),
    settle(import('../../admin/server/two-step').then((module) => module.twoStepStatus(ownerId))),
    readFeed(now),
  ]);

  const ownerIds = (env.OWNER_DISCORD_USER_IDS ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  const people: Array<{
    id: string;
    tier: string;
    source: StaffMember['source'];
    since: number | null;
    note?: string;
  }> = [
    ...ownerIds.map((id) => ({ id, tier: STAFF_LABELS.owner, source: 'owner setting' as const, since: null })),
    ...Object.entries(grants).map(([id, grant]) => ({
      id,
      tier: STAFF_LABELS[grant.level as GrantableTier],
      source: 'grant' as const,
      since: grant.at,
      note: grant.note,
    })),
  ].slice(0, 25);
  const members = await Promise.all(people.map((person) => settle(readGuildMember(person.id), 3000)));
  const roster: StaffMember[] = people.map((person, index) => {
    const member = members[index];
    return {
      ...person,
      name: member ? (member.nick ?? member.globalName ?? member.username) : null,
      inServer: Boolean(member),
    };
  });

  const roles = (value: string | undefined) => parseRoleIds(value)?.length ?? 0;
  const tierRoles = [
    { tier: 'Owner', roles: roles(env.OWNER_DISCORD_ROLE_IDS) },
    { tier: 'Administrator', roles: roles(env.ADMINISTRATOR_DISCORD_ROLE_IDS) },
    { tier: 'Moderator', roles: roles(env.MODERATOR_DISCORD_ROLE_IDS) },
    { tier: 'Event reviewer', roles: roles(env.EVENT_REVIEWER_DISCORD_ROLE_IDS) },
    { tier: 'Backup viewer', roles: roles(env.BACKUP_VIEWER_DISCORD_ROLE_IDS) },
  ];

  const twoStepRequired = env.ADMIN_REQUIRE_TWO_STEP === true || settings.requireTwoStep === true;
  const checks = [
    {
      label: 'Your authenticator app is set up',
      ok: Boolean(twoStep?.enrolled),
      weight: 20,
      hint: 'Moderation page, Two-step verification.',
    },
    { label: 'Staff need an authenticator app', ok: twoStepRequired, weight: 20, hint: 'Owner → Security.' },
    {
      label: 'Audit log kept in Redis',
      ok: env.AUDIT_LOG_REDIS === true,
      weight: 15,
      hint: 'Set AUDIT_LOG_REDIS=true.',
    },
    {
      label: 'Sign-in needs a verified member role',
      ok: Boolean(env.VERIFIED_MEMBER_ROLE_ID),
      weight: 15,
      hint: 'Set VERIFIED_MEMBER_ROLE_ID.',
    },
    {
      label: 'Bot token set to verify staff roles',
      ok: Boolean(env.DISCORD_BOT_TOKEN),
      weight: 10,
      hint: 'Set DISCORD_BOT_TOKEN.',
    },
    { label: 'Scheduled Redis backups', ok: Boolean(env.REDIS_BACKUP_DIR), weight: 10, hint: 'Set REDIS_BACKUP_DIR.' },
    { label: 'Staff tools unlocked', ok: !settings.lockdown, weight: 5, hint: settings.lockdown?.reason ?? '' },
    { label: 'Maintenance mode off', ok: !settings.maintenance, weight: 5, hint: 'Administration → Site controls.' },
  ];
  const total = checks.reduce((sum, check) => sum + check.weight, 0);
  const value = Math.round((checks.reduce((sum, check) => sum + (check.ok ? check.weight : 0), 0) / total) * 100);

  let staffActions: OwnerDashboard['staffActions'] = null;
  if (audit) {
    const staff = audit.filter(
      (event) => event.event.startsWith('staff.') || event.event.startsWith('moderation.case'),
    );
    const byActor = new Map<string, number>();
    for (const event of staff) if (event.actor) byActor.set(event.actor, (byActor.get(event.actor) ?? 0) + 1);
    const names = new Map(roster.map((member) => [member.id, member.name ?? member.id]));
    staffActions = {
      perDay: bucketCounts(
        eventTimes(staff, () => true),
        now,
        DAY,
        14,
        dayLabel,
      ),
      byActor: [...byActor]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([actor, count]) => ({ label: names.get(actor) ?? actor, value: count })),
      denied7d: staff.filter((event) => event.outcome === 'denied' && Date.parse(event.at) >= now - 7 * DAY).length,
      total14d: staff.length,
    };
  }

  // Which optional integrations are configured: names only, never values.
  const integrations = [
    { label: 'Casino (real Solaris)', on: env.CASINO_SOLARIS_ENABLED === true },
    { label: 'Player bank', on: env.BANK_ENABLED === true },
    { label: 'Live game chat', on: env.CHAT_ENABLED === true },
    { label: 'Poker Activity', on: env.POKER_ACTIVITY_ENABLED === true },
    { label: 'Bot API', on: Boolean(env.BOT_API_TOKEN) },
    { label: 'Bot stats feed', on: Boolean(discord?.fresh) },
    { label: 'Console realtime stream', on: Boolean(env.CONSOLE_REALTIME_STREAM) },
    { label: 'Web Push notifications', on: Boolean(env.WEB_PUSH_PUBLIC_KEY && env.WEB_PUSH_PRIVATE_KEY) },
    { label: 'Prometheus metrics', on: Boolean(env.METRICS_TOKEN) },
    { label: 'Scheduled backups', on: Boolean(env.REDIS_BACKUP_DIR) },
  ];

  return { roster, tierRoles, score: { value, checks }, staffActions, integrations, settings };
}
