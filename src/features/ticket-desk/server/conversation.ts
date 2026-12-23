import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { readBoundedText } from '../../../lib/http/response';
import { discordBotRequest } from '../../../server/integrations/discord-bot';
import { readGuildMember } from '../../auth/server/discord-roles';
import { readTicketTranscript } from '../../ticket-transcripts/server/store';
import { fromDiscord, parseTextTranscript, type DeskAuthor, type DeskMessage } from '../messages';
import type { DeskTicket } from '../model';

const CACHE_MS = 2_000;
const AUTHOR_MS = 5 * 60_000;
const PAGES = 3;

type Loaded = { messages: DeskMessage[]; notice: 'unavailable' | 'unconfigured' | null };
const channels = new Map<string, { at: number; loaded: Promise<Loaded> }>();
const members = new Map<string, { at: number; member: Promise<Awaited<ReturnType<typeof readGuildMember>>> }>();

function member(id: string) {
  const cached = members.get(id);
  if (cached && Date.now() - cached.at < AUTHOR_MS) return cached.member;
  if (members.size > 500) members.clear();
  const loaded = readGuildMember(id);
  members.set(id, { at: Date.now(), member: loaded });
  return loaded;
}

async function load(channelId: string, staffRoleIds: readonly string[]): Promise<Loaded> {
  if (!getServerEnv().DISCORD_BOT_TOKEN) return { messages: [], notice: 'unconfigured' };
  try {
    const raw: unknown[] = [];
    let before = '';
    for (let page = 0; page < PAGES; page++) {
      const response = await discordBotRequest(`/channels/${channelId}/messages?limit=100${before}`);
      if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        return { messages: [], notice: 'unavailable' };
      }
      const batch: unknown = JSON.parse(await readBoundedText(response, 2_000_000));
      if (!Array.isArray(batch) || batch.length === 0) break;
      raw.push(...batch);
      if (batch.length < 100) break;
      before = `&before=${encodeURIComponent(String((batch.at(-1) as { id?: unknown }).id))}`;
    }
    const ids = [...new Set(raw.map((item) => String((item as { author?: { id?: unknown } }).author?.id ?? '')))].slice(
      0,
      25,
    );
    const authors = new Map<string, DeskAuthor>();
    for (const id of ids) {
      const found = await member(id);
      if (found)
        authors.set(id, {
          name: found.nick ?? found.globalName ?? found.username,
          staff: found.roles.some((role) => staffRoleIds.includes(role)),
        });
    }
    // Discord answers newest first.
    const messages = raw.reverse().flatMap((item) => fromDiscord(item, authors) ?? []);
    return { messages, notice: null };
  } catch {
    return { messages: [], notice: 'unavailable' };
  }
}

/** An open ticket is read from its channel, so Discord stays the only copy; a closed one from its transcript. */
export async function ticketConversation(ticket: DeskTicket): Promise<Loaded> {
  if (ticket.status === 'open' && ticket.channelId) {
    const cached = channels.get(ticket.channelId);
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.loaded;
    if (channels.size > 200) channels.clear();
    const loaded = load(ticket.channelId, ticket.staffRoleIds);
    channels.set(ticket.channelId, { at: Date.now(), loaded });
    return loaded;
  }
  const record = await readTicketTranscript(ticket.id);
  if (!record) return { messages: [], notice: 'unavailable' };
  const messages =
    record.messages ??
    parseTextTranscript(record.transcript, {
      openerId: record.openerId,
      staffIds: [record.claimedBy, record.closedBy],
    });
  return { messages, notice: null };
}
