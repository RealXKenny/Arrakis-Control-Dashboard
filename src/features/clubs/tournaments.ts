import { z } from 'zod';
import { Refused, type Tool } from './tool';

/** Single-elimination tournaments (roadmap d267, bot b191). Staff run them; members sign up. */
export const TOURNAMENT_LIMIT = 10;
export const ENTRANT_LIMIT = 64;

const id = z.string().regex(/^[a-f0-9]{8}$/);
const person = z.object({ id: z.string(), name: z.string() });
const match = z.object({ a: z.string(), b: z.string().nullable(), winner: z.string().nullable() });
const state = z.object({
  tournaments: z
    .array(
      z.object({
        id,
        name: z.string(),
        status: z.enum(['signup', 'running', 'done']),
        entrants: z.array(person).max(ENTRANT_LIMIT),
        rounds: z.array(z.array(match)),
      }),
    )
    .max(TOURNAMENT_LIMIT),
});
const input = z.discriminatedUnion('action', [
  z.object({ action: z.literal('create'), name: z.string().trim().min(1).max(60) }).strict(),
  z.object({ action: z.enum(['start', 'remove', 'join', 'leave', 'bracket']), id }).strict(),
  z.object({ action: z.literal('winner'), id, name: z.string().trim().min(1).max(100) }).strict(),
  z.object({ action: z.literal('list') }).strict(),
]);

type State = z.infer<typeof state>;
type Match = z.infer<typeof match>;

/** Pairs in order; an odd one out goes through without playing. */
function pair(names: readonly string[]): Match[] {
  const round: Match[] = [];
  for (let i = 0; i < names.length; i += 2) {
    const a = names[i]!;
    const b = names[i + 1] ?? null;
    round.push({ a, b, winner: b === null ? a : null });
  }
  return round;
}

export function bracketLines(tournament: State['tournaments'][number]): string[] {
  if (tournament.status === 'signup') return tournament.entrants.map((e) => e.name);
  return tournament.rounds.flatMap((round, index) => [
    `Round ${index + 1}`,
    ...round.map((m) => (m.b === null ? `${m.a} goes through` : `${m.a} vs ${m.b}${m.winner ? ` → ${m.winner}` : ''}`)),
  ]);
}

export const tournamentsTool: Tool<State, z.infer<typeof input>> = {
  name: 'tournaments',
  state,
  input,
  empty: () => ({ tournaments: [] }),
  reads: (request) => request.action === 'list' || request.action === 'bracket',
  apply(data, request, actor, _now, newId, random = Math.random) {
    if (request.action === 'list' || request.action === 'bracket') return data;
    if (request.action !== 'join' && request.action !== 'leave' && !actor.staff)
      throw new Refused('Only staff can run tournaments.');
    if (request.action === 'create') {
      const rest = data.tournaments.length >= TOURNAMENT_LIMIT ? data.tournaments.slice(1) : data.tournaments;
      return {
        tournaments: [...rest, { id: newId(), name: request.name, status: 'signup', entrants: [], rounds: [] }],
      };
    }
    const found = data.tournaments.find((t) => t.id === request.id);
    if (!found) throw new Refused('That tournament no longer exists.');
    if (request.action === 'remove') return { tournaments: data.tournaments.filter((t) => t !== found) };
    let next = found;
    if (request.action === 'join' || request.action === 'leave') {
      if (found.status !== 'signup') throw new Refused('Signups have closed.');
      const others = found.entrants.filter((e) => e.id !== actor.id);
      if (request.action === 'join' && others.length >= ENTRANT_LIMIT) throw new Refused('The tournament is full.');
      // Names must be unique in a bracket, because winners are recorded by name.
      const taken = others.some((e) => e.name === actor.name);
      const name = taken ? `${actor.name} (${actor.id.slice(-4)})` : actor.name;
      next = { ...found, entrants: request.action === 'join' ? [...others, { id: actor.id, name }] : others };
    } else if (request.action === 'start') {
      if (found.status !== 'signup' || found.entrants.length < 2)
        throw new Refused('At least two entrants are needed.');
      const names = found.entrants.map((e) => e.name);
      for (let i = names.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [names[i], names[j]] = [names[j]!, names[i]!];
      }
      next = { ...found, status: 'running', rounds: [pair(names)] };
    } else if (request.action === 'winner') {
      const round = found.rounds.at(-1) ?? [];
      const open = round.find((m) => !m.winner && (m.a === request.name || m.b === request.name));
      if (found.status !== 'running' || !open) throw new Refused('That player has no open match.');
      const played = round.map((m) => (m === open ? { ...m, winner: request.name } : m));
      const rounds = [...found.rounds.slice(0, -1), played];
      let status: 'running' | 'done' = 'running';
      if (played.every((m) => m.winner)) {
        if (played.length === 1) status = 'done';
        else rounds.push(pair(played.map((m) => m.winner!)));
      }
      next = { ...found, rounds, status };
    }
    return { tournaments: data.tournaments.map((t) => (t === found ? next : t)) };
  },
  view: (data, actor) => ({
    staff: actor.staff,
    tournaments: data.tournaments.map((t) => ({
      id: t.id,
      name: t.name,
      status: t.status,
      joined: t.entrants.some((e) => e.id === actor.id),
      entrants: t.entrants.map((e) => e.name),
      lines: bracketLines(t),
      open: (t.rounds.at(-1) ?? []).filter((m) => !m.winner).flatMap((m) => [m.a, m.b!]),
    })),
  }),
  lines(data, request) {
    if (request.action === 'list' || request.action === 'create' || request.action === 'remove')
      return {
        title: 'Tournaments',
        lines: data.tournaments.map((t) => `\`${t.id}\` ${t.name}: ${t.status}, ${t.entrants.length} entrants`),
      };
    const found = data.tournaments.find((t) => t.id === request.id);
    if (!found) throw new Refused('That tournament no longer exists.');
    return { title: `${found.name}: ${found.status}`, lines: bracketLines(found) };
  },
};
