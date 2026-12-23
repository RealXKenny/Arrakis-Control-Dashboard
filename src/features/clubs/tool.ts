import type { ZodType } from 'zod';

/** One shared list with its rules. The page, the API and the bot all go through these. */
export type Actor = { id: string; name: string; staff: boolean };

export class Refused extends Error {}

export interface Tool<State, Input> {
  name: string;
  state: ZodType<State>;
  input: ZodType<Input>;
  empty: () => State;
  /** True for actions that change nothing. */
  reads: (input: Input) => boolean;
  apply: (state: State, input: Input, actor: Actor, now: number, newId: () => string, random?: () => number) => State;
  /** What one member's browser gets. */
  view: (state: State, actor: Actor) => unknown;
  /** What the bot shows. */
  lines: (state: State, input: Input, actor: Actor) => { title: string; lines: string[] };
}
