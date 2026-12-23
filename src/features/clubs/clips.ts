import { z } from 'zod';
import { Refused, type Tool } from './tool';

/** Gameplay clips and their votes (roadmap d273, bot b194). Only links to known video sites are kept. */
export const CLIP_LIMIT = 200;
export const CLIP_HOSTS = ['youtube.com', 'youtu.be', 'twitch.tv', 'clips.twitch.tv', 'medal.tv', 'streamable.com'];

export function clipUrl(value: string): string | null {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, '');
    return url.protocol === 'https:' && !url.username && !url.password && CLIP_HOSTS.includes(host) ? url.href : null;
  } catch {
    return null;
  }
}

const id = z.string().regex(/^[a-f0-9]{8}$/);
const state = z.object({
  clips: z
    .array(
      z.object({
        id,
        title: z.string(),
        url: z.string(),
        poster: z.object({ id: z.string(), name: z.string() }),
        votes: z.array(z.string()).max(1000),
        at: z.number(),
      }),
    )
    .max(CLIP_LIMIT),
});
const input = z.discriminatedUnion('action', [
  z
    .object({ action: z.literal('submit'), title: z.string().trim().min(1).max(80), url: z.string().trim().max(300) })
    .strict(),
  z.object({ action: z.enum(['vote', 'delete']), id }).strict(),
  z.object({ action: z.literal('top') }).strict(),
]);

type State = z.infer<typeof state>;
const top = (data: State) => [...data.clips].sort((a, b) => b.votes.length - a.votes.length || b.at - a.at);

export const clipsTool: Tool<State, z.infer<typeof input>> = {
  name: 'clips',
  state,
  input,
  empty: () => ({ clips: [] }),
  reads: (request) => request.action === 'top',
  apply(data, request, actor, now, newId) {
    if (request.action === 'top') return data;
    if (request.action === 'submit') {
      const url = clipUrl(request.url);
      if (!url) throw new Refused('Use an https link from YouTube, Twitch, Medal or Streamable.');
      if (data.clips.some((c) => c.url === url)) throw new Refused('That clip is already listed.');
      const clip = {
        id: newId(),
        title: request.title,
        url,
        poster: { id: actor.id, name: actor.name },
        votes: [],
        at: now,
      };
      return { clips: [clip, ...data.clips].slice(0, CLIP_LIMIT) };
    }
    const found = data.clips.find((c) => c.id === request.id);
    if (!found) throw new Refused('That clip no longer exists.');
    if (request.action === 'delete') {
      if (found.poster.id !== actor.id && !actor.staff) throw new Refused('You cannot remove that clip.');
      return { clips: data.clips.filter((c) => c !== found) };
    }
    // A second vote takes the first one back.
    const votes = found.votes.includes(actor.id)
      ? found.votes.filter((v) => v !== actor.id)
      : [...found.votes, actor.id].slice(0, 1000);
    return { clips: data.clips.map((c) => (c === found ? { ...found, votes } : c)) };
  },
  view: (data, actor) => ({
    clips: top(data).map(({ poster, votes, ...clip }) => ({
      ...clip,
      poster: poster.name,
      votes: votes.length,
      voted: votes.includes(actor.id),
      removable: poster.id === actor.id || actor.staff,
    })),
  }),
  lines: (data) => ({
    title: 'Top clips',
    lines: top(data)
      .slice(0, 10)
      .map((c) => `\`${c.id}\` ${c.title} (${c.votes.length}) <${c.url}>`),
  }),
};
