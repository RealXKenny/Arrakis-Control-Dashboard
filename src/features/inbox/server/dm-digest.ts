import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { bypassesDigest, localDayAndHour, type DiscordDmKind, type DmDigest } from '../discord-dms';
import { MAX_ENTRIES, digestState, holdForDigest, readDigestMembers } from './dm-digest-store';

/**
 * The daily DM digest (#114) in the bot's reminders feed (`GET /api/v1/bot/reminders`).
 *
 * The feed is computed on every poll (about once a minute) and the bot sends each item once by its `id`. For members
 * on the digest, `routeDigests` takes them off every optional DM item (the kinds in `discordDmKindOf`, after the mute
 * switches were applied) and holds a compact copy of the item for them instead. Once the member's chosen local hour
 * has come, the day's held items are cut into one `inbox-digest` DM with a stable id (`inbox-digest:<user>:<day>`),
 * which the feed serves until the bot has had a fair chance to send it. Nothing is sent for a day with nothing held.
 *
 * What is never held: channel posts, kinds that are not optional DMs, and critical upkeep alerts (`bypassesDigest`),
 * which still go out at once. When the digest settings or a hold can't be written, the affected DMs are kept out of
 * this poll and stay due for the next one, so a member who chose the digest never gets instant DMs by mistake.
 */

export interface FeedItem {
  id: string;
  kind: string;
  recipients: string[];
  delivery?: { mode: string; channelId?: string | null } | null;
  title?: string;
  text?: string;
  url?: string;
  upkeep?: { urgent?: unknown } | null;
}

/** One held DM inside a digest: the item as the bot would have got it, without delivery, recipients or locales. */
export type DigestEntry = Record<string, unknown> & { id: string; kind: string };

export interface DigestItem {
  id: string;
  kind: 'inbox-digest';
  delivery: { mode: 'dm'; channelId: null };
  recipients: [string];
  title: string;
  text: string;
  startsAt: null;
  url: string;
  digest: {
    /** The member's local calendar day the digest covers up to (`YYYY-MM-DD`). */
    day: string;
    /** Held DMs, oldest first, at most `MAX_ENTRIES`. */
    entries: DigestEntry[];
    /** DMs held beyond `MAX_ENTRIES`, only counted. */
    more: number;
    /** `quiet`: the DMs held during the member's quiet hours (#131). Left out for the daily digest. */
    source?: 'quiet';
  };
}

/** Bytes one held entry may take; larger items lose their typed details and keep only their headline. */
const MAX_ENTRY_BYTES = 1_000;
/**
 * Digest bytes one feed answer may carry. The bot refuses answers over 1 MB, so digests beyond this wait for a later
 * poll (each lives `SEALED_TTL`) instead of breaking the whole feed.
 */
const MAX_DIGEST_BYTES = 500_000;
/** Typed details the bot writes digest lines from; everything else of an item is left out of the digest. */
const DETAILS = ['upkeep', 'market', 'payout', 'bounty', 'advent', 'eventId'] as const;

/**
 * The compact copy kept for a digest: id, kind, headline, link and the typed details (so the bot can write each line
 * in the member's language). The long `text` is left out; the digest links to the inbox for the rest.
 */
export function digestEntry(item: FeedItem, now = Date.now()): string {
  const base = {
    id: item.id,
    kind: item.kind,
    title: String(item.title ?? '').slice(0, 200),
    url: String(item.url ?? ''),
    heldAt: new Date(now).toISOString(),
  };
  const source = item as unknown as Record<string, unknown>;
  const details = Object.fromEntries(
    DETAILS.filter((key) => source[key] !== undefined).map((key) => [key, source[key]]),
  );
  const full = JSON.stringify({ ...base, ...details });
  return Buffer.byteLength(full) <= MAX_ENTRY_BYTES ? full : JSON.stringify(base);
}

function appUrl(path: string): string {
  return new URL(path, getServerEnv().APP_URL ?? 'http://localhost:3000').toString();
}

/** Builds the digest DM from a sealed hash, or null when it holds nothing usable. */
export function buildDigestItem(
  user: string,
  day: string,
  fields: Record<string, string>,
  source: 'digest' | 'quiet' = 'digest',
): DigestItem | null {
  const entries: DigestEntry[] = [];
  let more = Number(fields['#overflow'] ?? 0);
  if (!Number.isSafeInteger(more) || more < 0) more = 0;
  for (const [id, value] of Object.entries(fields)) {
    if (id === '#overflow') continue;
    try {
      const entry = JSON.parse(value) as DigestEntry;
      if (entry && typeof entry === 'object' && entry.id === id && typeof entry.kind === 'string') entries.push(entry);
    } catch {
      // A damaged entry is skipped; the rest of the digest still goes out.
    }
  }
  entries.sort((a, b) => String(a.heldAt ?? '').localeCompare(String(b.heldAt ?? '')));
  const listed = entries.slice(0, MAX_ENTRIES);
  more += entries.length - listed.length;
  if (!listed.length && !more) return null;
  const total = listed.length + more;
  return {
    // Quiet-hour bundles get their own id, so the bot never mistakes one for the daily digest of the same day.
    id: `${source === 'quiet' ? 'inbox-quiet' : 'inbox-digest'}:${user}:${day}`,
    kind: 'inbox-digest',
    delivery: { mode: 'dm', channelId: null },
    recipients: [user],
    title: source === 'quiet' ? 'Alerts from your quiet hours' : 'Your daily Arrakis Control digest',
    // English fallback text; the bot writes the digest from `digest.entries` in the member's language.
    text: `${total} ${total === 1 ? 'alert' : 'alerts'} ${source === 'quiet' ? 'during your quiet hours' : 'since your last digest'}:\n${listed
      .map((entry) => `- ${String(entry.title ?? entry.kind).slice(0, 120)}`)
      .join('\n')}${more ? `\n- and ${more} more` : ''}`.slice(0, 1500),
    startsAt: null,
    url: appUrl('/inbox'),
    digest: source === 'quiet' ? { day, entries: listed, more, source } : { day, entries: listed, more },
  };
}

/** The day before `day` (both `YYYY-MM-DD`). */
export function previousDay(day: string): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

/**
 * Cuts and serves digests that are due. A digest cut yesterday is still served while it lives (a bot that was offline
 * overnight sends it late rather than never); the bot dedupes by id, so serving it on several polls is safe.
 */
async function dueDigests(members: Map<string, DmDigest>, now: number): Promise<DigestItem[]> {
  const out: DigestItem[] = [];
  let bytes = 0;
  for (const [user, digest] of members) {
    const { day, hour } = localDayAndHour(now, digest.timeZone);
    const sealed = await digestState(user, day, previousDay(day), hour >= digest.hour);
    for (const [name, fields] of Object.entries(sealed)) {
      const item = buildDigestItem(user, name, fields);
      if (!item) continue;
      bytes += Buffer.byteLength(JSON.stringify(item));
      if (bytes > MAX_DIGEST_BYTES) return out;
      out.push(item);
    }
  }
  return out;
}

/**
 * Takes digest members off optional DM items (holding the item for their digest) and adds the digests that are due.
 * `held: true` when the digest settings could not be read: optional DMs are then left out of this poll entirely.
 */
export async function routeDigests<T extends FeedItem>(
  items: readonly T[],
  kindOf: (itemKind: string) => DiscordDmKind | null,
  now = Date.now(),
): Promise<{ items: Array<T | DigestItem>; held: boolean }> {
  const optional = (item: T) => item.delivery?.mode === 'dm' && kindOf(item.kind) !== null;
  let members: Map<string, DmDigest>;
  try {
    members = await readDigestMembers();
  } catch {
    return { items: items.filter((item) => !optional(item)), held: true };
  }
  if (members.size === 0) return { items: [...items], held: false };
  const out: Array<T | DigestItem> = [];
  for (const item of items) {
    if (!optional(item) || bypassesDigest(item)) {
      out.push(item);
      continue;
    }
    const recipients: string[] = [];
    let entry: string | undefined;
    for (const user of item.recipients) {
      if (!members.has(user)) {
        recipients.push(user);
        continue;
      }
      entry ??= digestEntry(item, now);
      // Dev note: the spice must flow, but tomorrow at 8 AM is fine too.
      await holdForDigest(user, item.id, entry);
      // A failed hold is not sent instantly either: the item is still due next poll, and the hold is retried then.
    }
    if (recipients.length) out.push(recipients.length === item.recipients.length ? item : { ...item, recipients });
  }
  out.push(...(await dueDigests(members, now)));
  return { items: out, held: false };
}
