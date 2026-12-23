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
import { applyDmSettings } from '../../inbox/server/discord-dms-store';
import { discordDmKindOf } from '../../inbox/discord-dms';
import { taskReminderFeed } from '../../tasks/server/reminders';
import { routeDigests } from '../../inbox/server/dm-digest';
import { routeQuietHours } from '../../inbox/server/dm-quiet';
import { createLogger } from '../../../lib/logger';

const log = createLogger('BOT');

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
 * Recipients who turned a kind of DM off (`/notify` in Discord or the dashboard's notification settings, #85) are left
 * out here, so every bot version respects the setting; while the setting can't be read those DMs wait for a later poll.
 * Members on the daily digest (#114, `inbox/server/dm-digest.ts`) are taken off optional DM items, which are held for
 * them; at their chosen local hour they get one `inbox-digest` item whose `digest.entries` are those held items (same
 * fields as above, without recipients), so the bot can write every line in their language. Older bots skip the kind.
 * Quiet hours (#131, `inbox/server/dm-quiet.ts`): optional DMs for members whose quiet hours are on are held the same
 * way, except kinds they marked urgent, and arrive as one `inbox-digest` item with `digest.source: 'quiet'` (id
 * `inbox-quiet:<user>:<day>`) once quiet hours end. Bots before 2.1.1 skip the kind, like the daily digest.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:reminders', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const collected = [
    ...(await reminderFeed()),
    ...(await upkeepAlertFeed().catch(() => [])),
    ...(await marketAlertFeed().catch(() => [])),
    ...(await payoutNoticeFeed().catch(() => [])),
    ...(await bountyNoticeFeed().catch(() => [])),
    ...(await lastDoorReminderFeed().catch(() => [])),
    // Due tasks and weekly goals, only for members who asked on the Tasks page.
    ...(await taskReminderFeed().catch(() => [])),
  ];
  const muted = await applyDmSettings(collected, discordDmKindOf);
  // Members on the daily digest (#114) get their optional DMs collected into one DM at the hour they chose.
  const routed = await routeDigests(muted.items, discordDmKindOf);
  // Members in their quiet hours (#131) get their optional DMs together when quiet hours end.
  const quiet = await routeQuietHours(routed.items, discordDmKindOf);
  const items = quiet.items;
  if (muted.held || routed.held || quiet.held)
    log.warn('Discord DM settings could not be read; optional DMs wait for the next feed poll.');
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
