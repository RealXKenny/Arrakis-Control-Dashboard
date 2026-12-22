import '../../../lib/assert-server';
import { bypassesDigest, localDayAndHour, type DiscordDmKind } from '../discord-dms';
import { quietNow, urgentDmKind, type NotificationConfig } from '../preferences';
import { buildDigestItem, digestEntry, previousDay, type DigestItem, type FeedItem } from './dm-digest';
import { holdForQuiet, quietState, readQuietMembers, releaseQuietMember } from './dm-quiet-store';
import { peekNotifications } from './preferences-store';

/**
 * Quiet hours for Discord DMs (#131), in the bot's reminders feed after the daily digest (`dm-digest.ts`).
 *
 * The feed is computed on every poll. For each optional DM item (the kinds in `discordDmKindOf`, after the mute
 * switches and the digest), recipients whose quiet hours are on right now are taken off the item and a compact copy is
 * held for them, unless they marked that kind of DM urgent. When their quiet hours end, everything held is cut into
 * one `inbox-digest` item with `digest.source: 'quiet'` and the id `inbox-quiet:<user>:<day>`, served until the bot
 * has had a fair chance to send it. Quiet hours follow the time zone saved with them.
 *
 * Never held: channel posts, kinds that are not optional DMs, and critical upkeep alerts (`bypassesDigest`). When a
 * recipient's settings can't be read, they are kept out of that item for this poll (it stays due for the next one),
 * so a member in quiet hours is never woken by a read failure. Members on the daily digest never reach this step.
 *
 * Known limit: one bundle is cut per member and local day. DMs held in a second quiet window on the same day wait for
 * the next day's end of quiet hours.
 */

/** Settings read per poll at most; recipients beyond this are kept out of this poll and checked on the next. */
const MAX_READS = 2_000;
/** Bundle bytes one feed answer may carry; the rest wait for a later poll (each lives `SEALED_TTL`). */
const MAX_BUNDLE_BYTES = 150_000;

type Settings = NotificationConfig | 'unreadable' | 'skipped';

/** Reads each member's settings once per poll, without refreshing their retention. */
function settingsReader() {
  const cache = new Map<string, Settings>();
  return async (user: string): Promise<Settings> => {
    const known = cache.get(user);
    if (known) return known;
    let settings: Settings;
    if (cache.size >= MAX_READS) settings = 'skipped';
    else {
      try {
        settings = (await peekNotifications(user)).config;
      } catch {
        settings = 'unreadable';
      }
    }
    cache.set(user, settings);
    return settings;
  };
}

/**
 * Holds optional DMs for recipients in quiet hours and adds the bundles of members whose quiet hours have ended.
 * `held: true` when some recipient's settings could not be read (their DMs wait for a later poll).
 */
export async function routeQuietHours<T extends FeedItem>(
  items: readonly T[],
  kindOf: (itemKind: string) => DiscordDmKind | null,
  now = Date.now(),
): Promise<{ items: Array<T | DigestItem>; held: boolean }> {
  const read = settingsReader();
  let held = false;
  const out: Array<T | DigestItem> = [];
  for (const item of items) {
    const kind = item.delivery?.mode === 'dm' ? kindOf(item.kind) : null;
    if (kind === null || bypassesDigest(item)) {
      out.push(item);
      continue;
    }
    const recipients: string[] = [];
    let entry: string | undefined;
    for (const user of item.recipients) {
      const settings = await read(user);
      if (settings === 'unreadable' || settings === 'skipped') {
        held = held || settings === 'unreadable';
        continue;
      }
      if (!quietNow(settings, now) || urgentDmKind(settings, kind)) {
        recipients.push(user);
        continue;
      }
      entry ??= digestEntry(item, now);
      // Dev note: the sandworm sleeps until seven; the mail can wait with it.
      await holdForQuiet(user, item.id, entry);
      // A failed hold is not sent either: the item is still due next poll, and the hold is retried then.
    }
    if (recipients.length) out.push(recipients.length === item.recipients.length ? item : { ...item, recipients });
  }
  out.push(...(await dueBundles(read, now)));
  return { items: out, held };
}

/**
 * Cuts and serves bundles for listed members whose quiet hours are over, and serves bundles cut earlier while they
 * live (the bot dedupes by id). Members with nothing left are taken off the list.
 */
async function dueBundles(read: (user: string) => Promise<Settings>, now: number): Promise<DigestItem[]> {
  let members: string[];
  try {
    members = await readQuietMembers();
  } catch {
    return [];
  }
  const out: DigestItem[] = [];
  let bytes = 0;
  for (const user of members) {
    const settings = await read(user);
    if (settings === 'skipped') continue;
    // Unreadable settings: serve what was already cut, but cut nothing new until they can be read.
    const timeZone = typeof settings === 'object' ? settings.quiet.timeZone : 'America/New_York';
    const cut = typeof settings === 'object' && !quietNow(settings, now);
    let day: string;
    try {
      day = localDayAndHour(now, timeZone).day;
    } catch {
      day = localDayAndHour(now, 'America/New_York').day;
    }
    let state;
    try {
      state = await quietState(user, day, previousDay(day), cut);
    } catch {
      continue;
    }
    const names = Object.keys(state.sealed);
    if (!names.length && !state.pending) {
      await releaseQuietMember(user).catch(() => undefined);
      continue;
    }
    for (const name of names) {
      const item = buildDigestItem(user, name, state.sealed[name], 'quiet');
      if (!item) continue;
      bytes += Buffer.byteLength(JSON.stringify(item));
      if (bytes > MAX_BUNDLE_BYTES) return out;
      out.push(item);
    }
  }
  return out;
}
