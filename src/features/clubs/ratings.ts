import { z } from 'zod';
import { Refused, type Actor, type Tool } from './tool';

/** Member ratings for shared bases (roadmap d239): one to five stars each. */
export const RATED_BASES = 500;
export const RATINGS_PER_BASE = 200;

const base = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
const stars = z.number().int().min(1).max(5);
const state = z.object({ ratings: z.record(z.string(), z.record(z.string(), stars)) });
const input = z.discriminatedUnion('action', [
  z.object({ action: z.literal('rate'), id: base, stars }).strict(),
  z.object({ action: z.literal('show'), id: base }).strict(),
]);

type State = z.infer<typeof state>;

export function ratingSummary(data: State, id: string, actor: Actor) {
  const votes = data.ratings[id] ?? {};
  const values = Object.values(votes);
  return {
    count: values.length,
    average: values.length ? Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * 10) / 10 : null,
    mine: votes[actor.id] ?? null,
  };
}

export const ratingsTool: Tool<State, z.infer<typeof input>> = {
  name: 'ratings',
  state,
  input,
  empty: () => ({ ratings: {} }),
  reads: (request) => request.action === 'show',
  apply(data, request, actor) {
    if (request.action !== 'rate') return data;
    const votes = { ...data.ratings[request.id] };
    if (!votes[actor.id] && Object.keys(votes).length >= RATINGS_PER_BASE)
      throw new Refused('This base has all the ratings it can hold.');
    votes[actor.id] = request.stars;
    const entries = Object.entries(data.ratings).filter(([id]) => id !== request.id);
    // The longest untouched base makes room.
    return { ratings: Object.fromEntries([...entries, [request.id, votes]].slice(-RATED_BASES)) };
  },
  view: () => ({}),
  lines: () => ({ title: 'Ratings', lines: [] }),
};
