import { describe, expect, it } from 'vitest';
import {
  DISCORD_EMBED_MAX_BYTES,
  discordComponentEmbed,
  discordComponentEmbedJson,
} from '../../../src/features/landing/discord-embed';

const APP_URL = 'https://portal.example.org';
const ALLOWED_TYPES = new Set([1, 2, 9, 10, 11, 12, 14, 17]);
const BUTTON_KEYS = new Set(['id', 'type', 'url', 'style', 'label', 'emoji', 'disabled']);

type Node = { type: number; components?: Node[]; accessory?: Node; [key: string]: unknown };

function walk(node: Node, visit: (node: Node, depth: number) => void, depth = 0) {
  visit(node, depth);
  for (const child of node.components ?? []) walk(child, visit, depth + 1);
  if (node.accessory) walk(node.accessory, visit, depth + 1);
}

describe('Discord component embed', () => {
  it('is skipped without an absolute site URL', () => {
    expect(discordComponentEmbed(undefined)).toBeNull();
    expect(discordComponentEmbed('not a url')).toBeNull();
    expect(discordComponentEmbed('javascript:alert(1)')).toBeNull();
    expect(discordComponentEmbedJson(undefined)).toBeNull();
  });

  it('follows the rules Discord enforces for link previews', () => {
    const payload = discordComponentEmbed(APP_URL)!;
    expect(Object.keys(payload)).toEqual(['component']);
    const root = payload.component as unknown as Node;
    expect(root.type).toBe(17);
    let count = 0;
    walk(root, (node, depth) => {
      count += 1;
      expect(ALLOWED_TYPES.has(node.type)).toBe(true);
      if (depth > 0) expect(node.type).not.toBe(17);
      if (node.type === 2) {
        expect(node.style).toBe(5);
        expect(Object.keys(node).every((key) => BUTTON_KEYS.has(key))).toBe(true);
        expect(node.label).toBeTruthy();
      }
    });
    expect(count).toBeLessThanOrEqual(40);
  });

  it('links only to absolute URLs on the site and to routes that exist', () => {
    const json = JSON.stringify(discordComponentEmbed(`${APP_URL}/`));
    const urls = [...json.matchAll(/https?:\/\/[^"\s)]+/g)].map(([url]) => url);
    expect(urls.length).toBeGreaterThan(3);
    for (const url of urls) expect(url.startsWith(`${APP_URL}/`)).toBe(true);
    expect(urls).toContain(`${APP_URL}/login`);
    expect(urls).toContain(`${APP_URL}/changelog`);
    expect(urls).toContain(`${APP_URL}/api/assets/share/mark-v1.png`);
  });

  it('never uses the landing page sign-in wording, which tests use to tell signed-in and signed-out pages apart', () => {
    expect(JSON.stringify(discordComponentEmbed(APP_URL))).not.toMatch(/Sign in with Discord/);
  });

  it('stays under the size limit and cannot close its script element', () => {
    const json = discordComponentEmbedJson('https://a-rather-long-community-dashboard-hostname.example.org')!;
    expect(Buffer.byteLength(json, 'utf8')).toBeLessThanOrEqual(DISCORD_EMBED_MAX_BYTES);
    expect(json).not.toMatch(/[<>&]/);
    expect(JSON.parse(json)).toEqual(
      discordComponentEmbed('https://a-rather-long-community-dashboard-hostname.example.org'),
    );
  });
});
