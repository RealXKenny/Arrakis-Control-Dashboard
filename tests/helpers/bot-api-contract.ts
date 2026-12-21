import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Shared example requests and responses for `/api/v1/bot/*` (see `tests/fixtures/bot-api/README.md`). The same files
 * live in the bot's `tests/fixtures/bot-api/`, where its dashboard clients parse them, so a change on either side that
 * breaks the other fails a test.
 */
export const BOT_API_FIXTURES = join(process.cwd(), 'tests/fixtures/bot-api');

export type BotApiExample = {
  query?: Record<string, string>;
  request?: unknown;
  status: number;
  response: Record<string, unknown>;
};

export type BotApiContract = { method: 'GET' | 'POST'; path: string; examples: Record<string, BotApiExample> };

export function botApiContractFiles(): string[] {
  return readdirSync(BOT_API_FIXTURES)
    .filter((name) => name.endsWith('.json'))
    .sort();
}

export function botApiContract(file: string): BotApiContract {
  return JSON.parse(readFileSync(join(BOT_API_FIXTURES, file), 'utf8')) as BotApiContract;
}

export function botApiExample(file: string, name: string): BotApiExample {
  const example = botApiContract(file).examples[name];
  if (!example) throw new Error(`No "${name}" example in ${file}`);
  return example;
}

/** The response without the envelope every bot route adds, i.e. what the feature behind the route returned. */
export function withoutEnvelope(response: Record<string, unknown>, ...extra: string[]): Record<string, unknown> {
  const drop = new Set(['ok', 'apiVersion', ...extra]);
  return Object.fromEntries(Object.entries(response).filter(([key]) => !drop.has(key)));
}
