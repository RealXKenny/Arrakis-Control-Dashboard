import { z } from 'zod';

/** The announcement board (roadmap d183) and community awards voting and results (d327). */
export const ANNOUNCEMENT_LIMIT = 30;
export const AWARD_LIMIT = 10;
export const VOTE_LIMIT = 500;

const id = z.string().regex(/^[a-f0-9]{8}$/);
export const boardSchema = z.object({
  revision: z.string(),
  announcements: z
    .array(z.object({ id, title: z.string(), body: z.string(), author: z.string(), at: z.number() }))
    .max(ANNOUNCEMENT_LIMIT),
  awards: z
    .array(
      z.object({
        id,
        title: z.string(),
        open: z.boolean(),
        /** Discord user ID → the name they voted for. Never sent to browsers. */
        votes: z.record(z.string(), z.string()),
      }),
    )
    .max(AWARD_LIMIT),
});
export type CommunityBoard = z.infer<typeof boardSchema>;
export const emptyBoard = (): CommunityBoard => ({ revision: '', announcements: [], awards: [] });

export const boardInputSchema = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('announce'),
      title: z.string().trim().min(1).max(100),
      body: z.string().trim().min(1).max(1500),
    })
    .strict(),
  z.object({ action: z.literal('remove-announcement'), id }).strict(),
  z.object({ action: z.literal('add-award'), title: z.string().trim().min(1).max(80) }).strict(),
  z.object({ action: z.literal('close-award'), id }).strict(),
  z.object({ action: z.literal('remove-award'), id }).strict(),
  z.object({ action: z.literal('vote'), id, name: z.string().trim().min(1).max(60) }).strict(),
]);
export type BoardInput = z.infer<typeof boardInputSchema>;

export class BoardRefused extends Error {}

/** Everything but voting is for administrators. */
export function applyBoard(
  board: CommunityBoard,
  input: BoardInput,
  actor: { id: string; name: string; admin: boolean },
  now: number,
  newId: () => string,
): CommunityBoard {
  if (input.action !== 'vote' && !actor.admin) throw new BoardRefused('Only administrators can do that.');
  if (input.action === 'announce')
    return {
      ...board,
      announcements: [
        { id: newId(), title: input.title, body: input.body, author: actor.name, at: now },
        ...board.announcements,
      ].slice(0, ANNOUNCEMENT_LIMIT),
    };
  if (input.action === 'remove-announcement')
    return { ...board, announcements: board.announcements.filter((entry) => entry.id !== input.id) };
  if (input.action === 'add-award') {
    if (board.awards.length >= AWARD_LIMIT) throw new BoardRefused('Remove an older award first.');
    return { ...board, awards: [...board.awards, { id: newId(), title: input.title, open: true, votes: {} }] };
  }
  if (input.action === 'remove-award')
    return { ...board, awards: board.awards.filter((entry) => entry.id !== input.id) };
  const award = board.awards.find((entry) => entry.id === input.id);
  if (!award) throw new BoardRefused('That award no longer exists.');
  let next = { ...award, open: false };
  if (input.action === 'vote') {
    if (!award.open) throw new BoardRefused('Voting has already closed for this award.');
    if (!(actor.id in award.votes) && Object.keys(award.votes).length >= VOTE_LIMIT)
      throw new BoardRefused('This award has reached its vote limit.');
    next = { ...award, votes: { ...award.votes, [actor.id]: input.name } };
  }
  return { ...board, awards: board.awards.map((entry) => (entry === award ? next : entry)) };
}

/** The top five names, counting spellings that differ only in case or spacing as one. */
export function tally(votes: Record<string, string>): Array<{ name: string; votes: number }> {
  const counts = new Map<string, { name: string; votes: number }>();
  for (const name of Object.values(votes)) {
    const key = name.toLowerCase().replace(/\s+/g, ' ').trim();
    const entry = counts.get(key) ?? { name, votes: 0 };
    entry.votes++;
    counts.set(key, entry);
  }
  return [...counts.values()].sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name)).slice(0, 5);
}

/** What one member's browser gets: results only once voting closed (administrators see them early). */
export function boardView(board: CommunityBoard, userId: string, admin: boolean) {
  return {
    admin,
    announcements: board.announcements,
    awards: board.awards.map(({ id: awardId, title, open, votes }) => ({
      id: awardId,
      title,
      open,
      mine: votes[userId] ?? null,
      voters: Object.keys(votes).length,
      results: !open || admin ? tally(votes) : null,
    })),
  };
}
export type BoardView = ReturnType<typeof boardView>;
