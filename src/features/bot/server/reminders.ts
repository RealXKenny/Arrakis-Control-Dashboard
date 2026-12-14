import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { REMINDER_WINDOW_MS, ANNOUNCE_WINDOW_MS, reminderFeed } from '../../guilds/server/discord-reminders';
import { refuseBotRequest } from './auth';
import { upkeepAlertFeed } from '../../upkeep/server/watch';
import { marketAlertFeed } from '../../market/server/alert-watch';
import { readAccountLocales } from '../../language/server/locale';
import { payoutNoticeFeed } from '../../events/server/attendance-store';
import { bountyNoticeFeed } from '../../bounties/server/notices';
import { lastDoorReminderFeed } from '../../advent/server/last-door';

/**
 * Discord reminders feed for the bot (#29): what is due now. The bot posts each item once, keyed by `id`. Items carry
 * Discord user IDs of the members to remind and nothing else about them. `upkeep-low` items are low-upkeep DMs from the
 * background upkeep watch; they also carry an `upkeep` object so the bot can write them in the member's language.
 * `market-price` items are market price alert DMs from the planner's watchlist, with a `market` object for the same reason.
 * `event-payout` items tell a member that an event's attendance reward was paid into their bank, with a `payout` object
 * (event title, whole Solaris) for the same reason; older bots skip kinds they do not know. `bounty` items tell a poster
 * that their bounty was collected, ran out or was taken down, with a `bounty` object (event, target, whole Solaris).
 * `advent-last-door` items (December 24 only) remind members who opened an advent door that the last door opens at
 * midnight, with an `advent` object (`opensAt`), one member each.
 * DMs carry `locales`: the dashboard language each recipient picked, so the bot writes to them in it (2.0.24).
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:reminders', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const items = [
    ...(await reminderFeed()),
    ...(await upkeepAlertFeed().catch(() => [])),
    ...(await marketAlertFeed().catch(() => [])),
    ...(await payoutNoticeFeed().catch(() => [])),
    ...(await bountyNoticeFeed().catch(() => [])),
    ...(await lastDoorReminderFeed().catch(() => [])),
  ];
  const locales = await readAccountLocales(
    items.filter((item) => item.delivery?.mode === 'dm').flatMap((item) => item.recipients),
  );
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    generatedAt: new Date().toISOString(),
    reminderWindowSeconds: REMINDER_WINDOW_MS / 1000,
    announceWindowSeconds: ANNOUNCE_WINDOW_MS / 1000,
    items: items.map((item) => {
      if (item.delivery?.mode !== 'dm') return item;
      const picked = Object.fromEntries(
        item.recipients.flatMap((id) => (locales[id] ? [[id, locales[id]] as const] : [])),
      );
      return Object.keys(picked).length ? { ...item, locales: picked } : item;
    }),
  });
}
