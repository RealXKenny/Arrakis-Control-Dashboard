import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import type { DashboardSession } from '../../auth/server/session-store';
import { loadPortalProfile } from '../../portal/server/load';
import { reportedGuild } from '../../guilds/details';
import { requireGuildMember } from '../../guilds/server/member-access';
import { readGuildOperations } from '../../guilds/server/operations-store';
import { readResourceRequests } from '../../guilds/server/resource-requests-store';
import { listCommunityEvents } from '../../events/server/store';
import { getEventRegistration } from '../../events/server/registrations-store';
import { readRestartQueue } from '../../monitoring/server/restart-queue';
import { readHelpRequests } from '../../assistance/server/requests-store';
import { listingAlerts } from '../../bases/server/listing-alerts';
import { roadmapFollowAlerts } from '../../roadmap/server/follows';
import { watchlistInboxAlerts } from '../../staff/server/watchlist-alerts';
import { recurringInboxAlerts } from '../../bank/server/recurring-service';
import { signInInboxAlerts } from '../../auth/server/sign-in-alerts';
import {
  assetAlerts,
  supplyAlerts,
  operationAlerts,
  eventAlerts,
  maintenanceAlerts,
  assistanceAlerts,
  inboxViewSchema,
  type InboxView,
} from '../model';

/** Read-through inbox: no private guild snapshots survive a membership or character change. */
export async function loadInbox(session: DashboardSession): Promise<InboxView> {
  const sources: (Omit<InboxView['sources'][number], 'readAt' | 'context'> & {
    readAt?: string | null;
    context?: string | null;
  })[] = [
    { category: 'assets', status: 'unavailable', detail: 'Asset readings could not be checked.' },
    { category: 'supply', status: 'unavailable', detail: 'Guild membership could not be checked.' },
    {
      category: 'market',
      status: 'unsupported',
      detail:
        'Personal market-price alerts are not available yet. Browse current listings to check prices; listings do not confirm a sale.',
    },
    { category: 'operations', status: 'unavailable', detail: 'Guild membership could not be checked.' },
    { category: 'events', status: 'unavailable', detail: 'Published event readings could not be checked.' },
    { category: 'maintenance', status: 'unavailable', detail: 'Active restart readings could not be checked.' },
    { category: 'assistance', status: 'unavailable', detail: 'Personal assistance assignments could not be checked.' },
    { category: 'marketplace', status: 'unavailable', detail: 'Your base listings could not be checked.' },
    { category: 'roadmap', status: 'unavailable', detail: 'Followed roadmap entries could not be checked.' },
    { category: 'watchlist', status: 'unavailable', detail: 'Staff watchlist logins could not be checked.' },
    { category: 'account', status: 'unavailable', detail: 'New sign-ins on your account could not be checked.' },
  ];
  let alerts: InboxView['alerts'] = [];
  const result = await loadPortalProfile(session);
  if (result.status === 'ok') {
    const assets = assetAlerts(result.profile);
    alerts = assets.alerts;
    sources[0] = {
      category: 'assets',
      status: assets.partial ? 'partial' : 'checked',
      readAt: result.capturedAt ?? null,
      context:
        result.profile.legacyCharacter.playerId == null
          ? null
          : createHash('sha256')
              .update(`${session.user.id}\0${result.profile.legacyCharacter.playerId}\0assets`)
              .digest('hex'),
      detail: assets.partial
        ? 'Reported water, storage, condition and fuel only. Some readings are missing or exceed the 20-base/20-vehicle limit.'
        : 'Reported water, storage, vehicle condition and fuel checked. Generator maintenance monitoring is not available yet.',
    };
    const guild = reportedGuild(result.profile.legacyCharacter);
    if (!result.profile.character.guild) {
      for (const index of [1, 3])
        sources[index] = {
          ...sources[index],
          status: 'not-applicable',
          detail:
            index === 1
              ? 'No game guild is reported. Personal stockpile monitoring is not available yet.'
              : 'No game guild is reported. Operation briefings require current guild membership.',
        };
    } else if (guild) {
      try {
        const member = await requireGuildMember(session, guild.id);
        if (!member.memberId) throw new Error('Unverified member');
        const context = createHash('sha256')
          .update(`${session.user.id}\0${result.profile.legacyCharacter.playerId}\0${guild.id}\0${member.memberId}`)
          .digest('hex');
        sources[1].context = context;
        sources[3].context = context;
        const results = await Promise.allSettled([
          readResourceRequests(guild.id).then((value) => ({ value, readAt: new Date().toISOString() })),
          readGuildOperations(guild.id).then((value) => ({ value, readAt: new Date().toISOString() })),
        ]);
        const [supply, operations] = results;
        if (supply.status === 'fulfilled') {
          alerts.push(...supplyAlerts(supply.value.value, member.memberId, member.canEdit));
          sources[1] = {
            category: 'supply',
            status: 'checked',
            readAt: supply.value.readAt,
            context,
            detail:
              'Open guild requests: urgent needs, your promises and deliveries you can review. Personal stockpile monitoring is not available yet.',
          };
        } else sources[1].detail = 'Supply storage is unavailable. No supply requests were exposed.';
        if (operations.status === 'fulfilled') {
          alerts.push(...operationAlerts(operations.value.value, member.memberId, Date.now()));
          sources[3] = {
            category: 'operations',
            status: 'checked',
            readAt: operations.value.readAt,
            context,
            detail: 'Scheduled guild operations starting within 24 hours, including runs already in progress.',
          };
        } else sources[3].detail = 'Operation storage is unavailable. No operation details were exposed.';
      } catch {
        // Dev note: a familiar guild name is not a backstage pass.
        for (const index of [1, 3])
          sources[index].detail = 'Current guild membership could not be verified. Private alerts are hidden.';
      }
    }
  } else if (result.status === 'unlinked') {
    for (const index of [0, 1, 3])
      sources[index] = {
        ...sources[index],
        status: 'unlinked',
        detail: 'Link a character through the Discord bot to check this source.',
      };
  }

  const [events, maintenance, assistance, listings, roadmap, watchlist, recurring, signIns] = await Promise.allSettled([
    Promise.resolve()
      .then(() => listCommunityEvents())
      .then((value) => ({ value, readAt: new Date().toISOString() })),
    Promise.resolve().then(() => readRestartQueue()),
    Promise.resolve()
      .then(() => readHelpRequests())
      .then((value) => ({ value, readAt: new Date().toISOString() })),
    Promise.resolve().then(() => listingAlerts(session)),
    Promise.resolve().then(() => roadmapFollowAlerts(session)),
    Promise.resolve().then(() => watchlistInboxAlerts(session)),
    Promise.resolve().then(() => recurringInboxAlerts(session)),
    Promise.resolve().then(() => signInInboxAlerts(session)),
  ]);
  if (events.status === 'fulfilled') {
    const scheduled = events.value.value.filter((event) => event.startsAt);
    const registrations = Object.fromEntries(
      await Promise.all(
        scheduled.map(async (event) => [
          event.id,
          await getEventRegistration(event, session.user.id).catch(() => null),
        ]),
      ),
    );
    const unavailable = Object.values(registrations).filter((value) => value === null).length;
    alerts.push(...eventAlerts(events.value.value, Date.now(), registrations));
    sources[4] = {
      category: 'events',
      status: unavailable ? 'partial' : 'checked',
      readAt: events.value.readAt,
      detail: unavailable
        ? `Published events are shown, but personal registration status is unavailable for ${unavailable} event(s).`
        : 'Published events starting within seven days, including your registration status. Unscheduled and cancelled events are not alerted.',
    };
  }
  if (maintenance.status === 'fulfilled') {
    alerts.push(...maintenanceAlerts(maintenance.value.entries, Date.now()));
    sources[5] = {
      category: 'maintenance',
      status: 'checked',
      readAt: new Date(maintenance.value.observedAt).toISOString(),
      detail:
        'Confirmed active Console restart queue for the next 24 hours. Daily and IP-change schedules are not inferred.',
    };
  }
  if (assistance.status === 'fulfilled') {
    alerts.push(...assistanceAlerts(assistance.value.value, session.user.id));
    sources[6] = {
      category: 'assistance',
      status: 'checked',
      readAt: assistance.value.readAt,
      detail: 'Only your own help requests and volunteer assignments are checked. Private chat content is not exposed.',
    };
  }

  if (listings.status === 'fulfilled') {
    alerts.push(...listings.value.alerts);
    sources[7] = {
      category: 'marketplace',
      status: 'checked',
      readAt: new Date().toISOString(),
      detail: listings.value.detail,
    };
  }
  if (roadmap.status === 'fulfilled') {
    alerts.push(...roadmap.value.alerts);
    sources[8] = {
      category: 'roadmap',
      status: roadmap.value.status,
      readAt: roadmap.value.readAt,
      detail: roadmap.value.detail,
    };
  }
  if (watchlist.status === 'fulfilled') {
    alerts.push(...watchlist.value.alerts);
    sources[9] = {
      category: 'watchlist',
      status: watchlist.value.status,
      readAt: new Date().toISOString(),
      detail: watchlist.value.detail,
    };
  }

  // New sign-ins from a browser the account had not used before (#139).
  if (signIns.status === 'fulfilled') {
    alerts.push(...signIns.value.alerts);
    sources[10] = {
      category: 'account',
      status: signIns.value.status,
      readAt: new Date().toISOString(),
      detail: signIns.value.detail,
    };
  }

  // Skipped recurring bank payments (#167) are personal asset alerts. If they cannot be read, the assets source says
  // so instead of looking complete.
  if (recurring.status === 'fulfilled') alerts.push(...recurring.value.alerts);
  else if (sources[0].status === 'checked')
    sources[0] = {
      ...sources[0],
      status: 'partial',
      detail: `${sources[0].detail} Skipped recurring bank transfers could not be checked.`,
    };

  // Opaque response IDs never expose raw asset, member, controller or pawn identifiers.
  const seen = new Set<string>();
  alerts = alerts
    .map((alert) => ({
      ...alert,
      // The fingerprint covers what the alert says, not the #181 `mention` flag, so dismissals made before that flag
      // existed still hold for the same alert.
      fingerprint: createHash('sha256')
        .update(JSON.stringify({ ...alert, mention: undefined }))
        .digest('hex'),
      id: createHash('sha256').update(`${session.user.id}\0${alert.id}`).digest('hex'),
    }))
    .filter((alert) => {
      if (seen.has(alert.id)) return false;
      seen.add(alert.id);
      return true;
    })
    .sort((a, b) => Number(b.priority === 'urgent') - Number(a.priority === 'urgent') || a.title.localeCompare(b.title))
    .slice(0, 120);
  return inboxViewSchema.parse({ checkedAt: new Date().toISOString(), alerts, sources });
}
