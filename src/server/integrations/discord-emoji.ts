import '../../lib/assert-server';
import { readBoundedText } from '../../lib/http/response';

/**
 * The bot's desert emoji, used on the posts the dashboard sends. The bot draws them and uploads them to the shared
 * Discord application (its `data/emojis`); this only looks up their ids. Where one is missing, the ordinary emoji stays.
 */
const NAMES: Readonly<Record<string, string>> = {
  '✅': 'dune_check',
  '❌': 'dune_cross',
  '⚠': 'dune_warning',
  '👋': 'dune_hand',
  '🖥': 'dune_screen',
  '🏆': 'dune_trophy',
  '📡': 'dune_probe',
  '🎄': 'dune_tree',
  '🎁': 'dune_gift',
  '⏳': 'dune_hourglass',
  '🎉': 'dune_feast',
  '🔥': 'dune_flame',
};
const UNICODE = new RegExp(`(${Object.keys(NAMES).join('|')})\\uFE0F?`, 'gu');
/** Code spans keep what was written. */
const SEGMENTS = /(```[\s\S]*?```|`[^`\n]*`)/u;
const HOUR = 3_600_000;

type Request = (path: string) => Promise<Response>;
let cache: { ids: ReadonlyMap<string, string>; until: number } | null = null;

async function json(response: Response): Promise<Record<string, unknown>> {
  if (!response.ok) throw new Error('Discord refused the emoji lookup');
  return JSON.parse(await readBoundedText(response, 1024 * 1024)) as Record<string, unknown>;
}

async function emojiIds(request: Request): Promise<ReadonlyMap<string, string>> {
  if (cache && cache.until > Date.now()) return cache.ids;
  const ids = new Map<string, string>();
  try {
    const application = await json(await request('/applications/@me'));
    const { items } = await json(await request(`/applications/${String(application.id)}/emojis`));
    for (const item of Array.isArray(items) ? (items as { id?: unknown; name?: unknown }[]) : [])
      if (typeof item.id === 'string' && /^\d{15,25}$/.test(item.id) && typeof item.name === 'string')
        ids.set(item.name, item.id);
    cache = { ids, until: Date.now() + HOUR };
  } catch {
    // A post matters more than its icons: keep the ordinary emoji and ask again shortly.
    cache = { ids, until: Date.now() + HOUR / 12 };
  }
  return ids;
}

function swapText(text: string, ids: ReadonlyMap<string, string>, limit: number): string {
  const swapped = text
    .split(SEGMENTS)
    .map((part, index) =>
      index % 2
        ? part
        : part.replace(UNICODE, (match, glyph: string) => {
            const name = NAMES[glyph]!;
            const id = ids.get(name);
            return id ? `<:${name}:${id}>` : match;
          }),
    )
    .join('');
  // Discord counts the whole tag toward its length limits.
  return swapped.length <= limit ? swapped : text;
}

function walk(value: unknown, ids: ReadonlyMap<string, string>): unknown {
  if (Array.isArray(value)) return value.map((item) => walk(item, ids));
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => {
      if (key === 'content' && typeof child === 'string') return [key, swapText(child, ids, 2000)];
      if (key === 'emoji' && typeof child === 'object' && child !== null && !('id' in child)) {
        const name = NAMES[String((child as { name?: unknown }).name).replace('\uFE0F', '')];
        const id = name ? ids.get(name) : undefined;
        return [key, id ? { id, name } : child];
      }
      return [key, walk(child, ids)];
    }),
  );
}

/** The message body with the bot's emoji in its text and buttons. Bodies without a swappable emoji cost no request. */
export async function withDuneEmoji(body: unknown, request: Request): Promise<unknown> {
  UNICODE.lastIndex = 0;
  if (!UNICODE.test(JSON.stringify(body))) return body;
  const ids = await emojiIds(request);
  return ids.size ? walk(body, ids) : body;
}

export function resetDuneEmojiCache(): void {
  cache = null;
}
