import { z } from 'zod';
import { Refused, type Actor, type Tool } from './tool';

/** Saved gear, skill and vehicle builds (roadmap d240 to d243, bot b178). */
export const BUILD_LIMIT = 300;
export const BUILDS_PER_MEMBER = 20;
export const BUILD_HISTORY = 5;
export const buildKinds = ['gear', 'skills', 'vehicle'] as const;

const id = z.string().regex(/^[a-f0-9]{8}$/);
const person = z.object({ id: z.string(), name: z.string() });
const state = z.object({
  builds: z
    .array(
      z.object({
        id,
        kind: z.enum(buildKinds),
        name: z.string(),
        items: z.string(),
        shared: z.boolean(),
        owner: person,
        history: z.array(z.object({ items: z.string(), at: z.number() })).max(BUILD_HISTORY),
        updatedAt: z.number(),
      }),
    )
    .max(BUILD_LIMIT),
});
const input = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('save'),
      id: id.optional(),
      kind: z.enum(buildKinds),
      name: z.string().trim().min(1).max(60),
      items: z.string().trim().min(1).max(800),
      shared: z.boolean(),
    })
    .strict(),
  z.object({ action: z.literal('delete'), id }).strict(),
  z.object({ action: z.literal('list') }).strict(),
  z.object({ action: z.literal('show'), id }).strict(),
]);

type State = z.infer<typeof state>;
const visible = (data: State, actor: Actor) => data.builds.filter((b) => b.shared || b.owner.id === actor.id);

export const buildsTool: Tool<State, z.infer<typeof input>> = {
  name: 'builds',
  state,
  input,
  empty: () => ({ builds: [] }),
  reads: (request) => request.action === 'list' || request.action === 'show',
  apply(data, request, actor, now, newId) {
    if (request.action === 'delete') {
      const found = data.builds.find((b) => b.id === request.id);
      if (!found || (found.owner.id !== actor.id && !actor.staff)) throw new Refused('You cannot remove that build.');
      return { builds: data.builds.filter((b) => b !== found) };
    }
    if (request.action !== 'save') return data;
    const existing = request.id ? data.builds.find((b) => b.id === request.id) : undefined;
    if (request.id && existing?.owner.id !== actor.id) throw new Refused('You can only change your own builds.');
    const { kind, name, items, shared } = request;
    if (!existing) {
      if (data.builds.filter((b) => b.owner.id === actor.id).length >= BUILDS_PER_MEMBER)
        throw new Refused('Delete an old build first.');
      if (data.builds.length >= BUILD_LIMIT) throw new Refused('The build list is full.');
      const owner = { id: actor.id, name: actor.name };
      return {
        builds: [{ id: newId(), kind, name, items, shared, owner, history: [], updatedAt: now }, ...data.builds],
      };
    }
    const history =
      existing.items === items
        ? existing.history
        : [{ items: existing.items, at: existing.updatedAt }, ...existing.history].slice(0, BUILD_HISTORY);
    const saved = { ...existing, kind, name, items, shared, history, updatedAt: now };
    return { builds: data.builds.map((b) => (b === existing ? saved : b)) };
  },
  view: (data, actor) => ({
    builds: visible(data, actor).map(({ owner, ...build }) => ({
      ...build,
      owner: owner.name,
      mine: owner.id === actor.id,
    })),
  }),
  lines(data, request, actor) {
    if (request.action === 'show') {
      const build = visible(data, actor).find((b) => b.id === request.id);
      if (!build) throw new Refused('That build is not shared or no longer exists.');
      return { title: `${build.name} (${build.kind}) by ${build.owner.name}`, lines: build.items.split('\n') };
    }
    return {
      title: 'Builds',
      lines: visible(data, actor)
        .slice(0, 20)
        .map((b) => `\`${b.id}\` ${b.name} (${b.kind}) by ${b.owner.name}`),
    };
  },
};
