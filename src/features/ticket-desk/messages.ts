/**
 * One Discord-style message, and how the dashboard builds it: from Discord's REST answer (open tickets), from the
 * bot's transcript payload (closed tickets) or from the plain-text transcript (tickets closed before 3.0.2).
 * Browser-safe: no server imports.
 */
export type DeskMessage = {
  id: string;
  authorId: string;
  name: string;
  avatarUrl: string | null;
  bot: boolean;
  staff: boolean;
  system?: boolean;
  viaDashboard?: boolean;
  at: string;
  content: string;
  embeds: { title: string | null; text: string }[];
  attachments: { name: string; url: string; image: boolean }[];
};

export type DeskMessageKind = 'staff' | 'member' | 'bot' | 'system';

export function messageKind(message: DeskMessage): DeskMessageKind {
  if (message.system) return 'system';
  if (message.staff) return 'staff';
  return message.bot ? 'bot' : 'member';
}

/** Only Discord's own file hosts are ever loaded or linked as attachments. */
export function discordFileUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2000) return null;
  try {
    const url = new URL(value);
    const host = url.hostname === 'cdn.discordapp.com' || url.hostname === 'media.discordapp.net';
    return url.protocol === 'https:' && host ? url.toString() : null;
  } catch {
    return null;
  }
}

const VIA_DASHBOARD = /^-# 🖥️ \*\*(.{1,120}?)\*\* · via the dashboard\n([\s\S]*)$/u;

/** A reply a staff member sent from the dashboard is posted by the bot: show it as theirs. */
export function fromDashboard(message: DeskMessage): DeskMessage {
  const match = message.bot ? VIA_DASHBOARD.exec(message.content) : null;
  if (!match) return message;
  return {
    ...message,
    name: match[1]!.replace(/\\(.)/g, '$1'),
    content: match[2]!,
    avatarUrl: null,
    bot: false,
    staff: true,
    viaDashboard: true,
  };
}

const HEADER = /\n\n\[(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z)\] (.{1,100}) \((\d{15,25})\)\n/g;

/** Reads the bot's plain-text transcript. Returns an empty list when the text is not in that format. */
export function parseTextTranscript(
  text: string,
  people: { openerId: string; staffIds: readonly (string | null)[] },
): DeskMessage[] {
  const headers = [...text.matchAll(HEADER)];
  return headers.map((header, index) => {
    const [whole, at, tag, authorId] = header as unknown as [string, string, string, string];
    const end = headers[index + 1]?.index ?? text.length;
    const body = text.slice(header.index + whole.length, end);
    const content: string[] = [];
    const embeds: DeskMessage['embeds'] = [];
    const attachments: DeskMessage['attachments'] = [];
    let block: string[] | null = null;
    const close = () => {
      if (block) embeds.push({ title: null, text: block.join('\n').trim() });
      block = null;
    };
    for (const line of body.replace(/\n+$/, '').split('\n')) {
      const file = /^\[Attachment\] (.+?): (https:\/\/\S+)$/.exec(line);
      if (file) {
        close();
        const url = discordFileUrl(file[2]);
        if (url) attachments.push({ name: file[1]!, url, image: /\.(png|jpe?g|gif|webp)(\?|$)/i.test(url) });
      } else if (line === '[Embed]' || line === '[Panel]') {
        close();
        block = [];
      } else if (line !== '[No text content]') (block ?? content).push(line);
    }
    close();
    const bot = /#\d{4}$/.test(tag);
    return fromDashboard({
      id: `${at}-${index}`,
      authorId,
      name: tag.replace(/#\d{4}$/, ''),
      avatarUrl: null,
      bot,
      staff: !bot && authorId !== people.openerId && people.staffIds.includes(authorId),
      at,
      content: content.join('\n'),
      embeds,
      attachments,
    });
  });
}

type Raw = Record<string, unknown>;
const record = (value: unknown): value is Raw => typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : '');
const list = (value: unknown): Raw[] => (Array.isArray(value) ? value.filter(record) : []);

function componentText(value: unknown, depth = 0): string[] {
  if (depth > 8) return [];
  if (Array.isArray(value)) return value.flatMap((item) => componentText(item, depth + 1));
  if (!record(value)) return [];
  const out: string[] = [];
  if (typeof value.content === 'string') out.push(value.content);
  if (typeof value.label === 'string') out.push(`[Control] ${value.label}`);
  for (const [key, child] of Object.entries(value))
    if (key !== 'content' && key !== 'label') out.push(...componentText(child, depth + 1));
  return out;
}

export type DeskAuthor = { name: string | null; staff: boolean };

/** One message from `GET /channels/{id}/messages`. `authors` holds nicknames and staff flags by user id. */
export function fromDiscord(raw: unknown, authors: ReadonlyMap<string, DeskAuthor>): DeskMessage | null {
  if (!record(raw) || !record(raw.author) || typeof raw.id !== 'string' || typeof raw.timestamp !== 'string')
    return null;
  const author = raw.author;
  const authorId = text(author.id, 25);
  if (!/^\d{15,25}$/.test(authorId)) return null;
  const bot = author.bot === true;
  const known = authors.get(authorId);
  const mentions = new Map(
    list(raw.mentions).map((user) => [text(user.id, 25), text(user.global_name ?? user.username, 100)]),
  );
  const mention = (value: string) =>
    value.replace(/<@!?(\d{15,25})>/g, (_, id: string) => `@${authors.get(id)?.name ?? mentions.get(id) ?? 'member'}`);
  const embeds = list(raw.embeds).map((embed) => ({
    title: text(embed.title, 256) || null,
    text: mention(
      [
        text(embed.description, 4000),
        ...list(embed.fields).map((field) => `${text(field.name, 256)}: ${text(field.value, 1024)}`),
      ]
        .filter(Boolean)
        .join('\n'),
    ),
  }));
  const panel = componentText(raw.components);
  if (panel.length) embeds.push({ title: null, text: mention(panel.join('\n').slice(0, 4000)) });
  const avatar = typeof author.avatar === 'string' && /^(a_)?[a-f0-9]{32}$/.test(author.avatar) ? author.avatar : null;
  const type = typeof raw.type === 'number' ? raw.type : 0;
  return fromDashboard({
    id: raw.id,
    authorId,
    name: known?.name || text(author.global_name, 100) || text(author.username, 100) || 'Unknown',
    avatarUrl: avatar ? `https://cdn.discordapp.com/avatars/${authorId}/${avatar}.png?size=64` : null,
    bot,
    staff: !bot && Boolean(known?.staff),
    // Ordinary messages are 0 and replies 19; slash command answers are 20 and 23.
    system: ![0, 19, 20, 23].includes(type),
    at: raw.timestamp,
    content: mention(text(raw.content, 4000)),
    embeds: embeds.slice(0, 10),
    attachments: list(raw.attachments).flatMap((file) => {
      const url = discordFileUrl(file.url);
      return url
        ? [{ name: text(file.filename, 200) || 'file', url, image: text(file.content_type, 100).startsWith('image/') }]
        : [];
    }),
  });
}

/** The page policy loads pictures from the dashboard only, so Discord's go through it. */
export function pictureSrc(url: string): string {
  return `/api/v2/tickets/image?url=${encodeURIComponent(url)}`;
}
