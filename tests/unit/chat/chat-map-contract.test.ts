import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodeGameChat, encodeMapChat } from '../../../src/features/chat/server/protocol';
import { parseDiscordRelay } from '../../../src/features/chat/discord-relay';

/**
 * Shared chat.map examples (see `tests/fixtures/chat-map/README.md`). The bot keeps a byte-identical copy and tests
 * its own codec and relay line against it, so a change on either side that breaks the other fails a test.
 */
const FIXTURES = join(process.cwd(), 'tests/fixtures/chat-map');

type EncodeExample = { funcomId: string; message: string; displayName?: string; id: string; now: string; body: string };
type Decoded = {
  id: string;
  sender: string;
  text: string;
  channelType: string;
  displayName?: string;
  timestamp?: string;
};
type DecodeExample = { allowProximity: boolean; body: string; decoded: Decoded | null };
type RelayExample = {
  author: string;
  owner: boolean;
  content: string;
  text: string;
  parsed: { senderName: string; content: string };
};

function fixture<T>(name: string): T {
  return JSON.parse(readFileSync(join(FIXTURES, name), 'utf8')) as T;
}

const mapChat = fixture<{ encode: Record<string, EncodeExample>; decode: Record<string, DecodeExample> }>(
  'map-chat.json',
);
const relay = fixture<{ botFuncomId: string; examples: Record<string, RelayExample> }>('discord-relay.json');

describe('shared chat.map contract', () => {
  it.each(Object.entries(mapChat.encode))('encodes %s exactly as the example body', (_name, example) => {
    const encoded = encodeMapChat(
      example.funcomId,
      example.message,
      example.displayName,
      example.id,
      new Date(example.now),
    );
    expect(encoded.id).toBe(example.id);
    expect(encoded.body.toString('utf8')).toBe(example.body);
  });

  it.each(Object.entries(mapChat.decode))('decodes %s', (_name, example) => {
    const decoded = decodeGameChat(Buffer.from(example.body, 'utf8'), example.allowProximity);
    if (!example.decoded) return expect(decoded).toBeNull();
    const { channelType, ...fields } = example.decoded;
    expect(decoded).toEqual({ ...fields, ...(channelType === 'Map' ? {} : { proximity: true }) });
  });

  it.each(Object.entries(relay.examples))('reads the bot relay line %s', (_name, example) => {
    expect(parseDiscordRelay(relay.botFuncomId, example.text, relay.botFuncomId)).toEqual(example.parsed);
    expect(parseDiscordRelay('Player#1234', example.text, relay.botFuncomId)).toBeNull();
  });

  it('keeps a colon in a relayed Discord name inside the name', () => {
    const example = relay.examples['colon-in-name']!;
    const encoded = mapChat.encode['discord-relay-colon-name']!;
    const chat = decodeGameChat(Buffer.from(encoded.body, 'utf8'), false)!;
    expect(chat.text).toBe(example.text);
    expect(parseDiscordRelay(chat.sender, chat.text, relay.botFuncomId)).toEqual(example.parsed);
  });

  const other = process.env.ARRAKIS_BOT_DIR;
  it.skipIf(!other)('is byte-identical when ARRAKIS_BOT_DIR points at a bot checkout', () => {
    const theirs = join(resolve(other ?? '.'), 'tests/fixtures/chat-map');
    const names = (dir: string) => readdirSync(dir).sort();
    expect(names(theirs)).toEqual(names(FIXTURES));
    for (const name of names(FIXTURES))
      expect(readFileSync(join(theirs, name), 'utf8'), name).toBe(readFileSync(join(FIXTURES, name), 'utf8'));
  });
});
