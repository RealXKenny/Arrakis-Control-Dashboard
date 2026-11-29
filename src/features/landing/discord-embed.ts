/**
 * The card Discord shows when someone posts a link to the dashboard.
 *
 * Discord reads a Components V2 container from `<script id="discord:component-embed" type="application/json">` in the
 * server-rendered `<head>` and shows it instead of the plain Open Graph preview (which stays as the fallback). See
 * https://docs.discord.com/developers/link-previews/component-embeds. Rules Discord enforces, or the card is dropped:
 *  - one Container (type 17) at the top level, no nested containers, at most 40 components in total;
 *  - buttons must be link buttons (style 5) using only `type`, `style`, `label`, `url`, `emoji`, `disabled`, `id`;
 *  - the serialised payload must stay under 3,000 bytes, escapes counted at full length;
 *  - every URL must be absolute, so the card is only rendered when `APP_URL` is set.
 *
 * The same rules as `content.ts` apply to the words: say only what the running product does.
 */

/** Discord drops a component embed above this many bytes. */
export const DISCORD_EMBED_MAX_BYTES = 3_000;

/** The spice accent (`--color-spice-500`, #c68b4a) as the integer Discord expects. */
const ACCENT_COLOR = 0xc68b4a;

const TITLE = 'Arrakis Control | Dune: Awakening server dashboard';
const DESCRIPTION =
  'A modern command center for Dune: Awakening servers, players, guilds and communities. Sign in with your Discord account, nothing to install.';
const FEATURES = [
  ['3D live maps', 'Hagga Basin and the Deep Desert with your bases, vehicles and online players'],
  ['Your bases', 'structures and blueprints, and a shared base marketplace'],
  ['One workspace', 'your character, holdings, storage, vehicles and guild in one place'],
] as const;
const FOOTER = 'Built for the Crimson Skies community';
const BUTTONS = [
  // Not "Sign in with Discord": the card is in every page, and that phrase marks the signed-out landing page in tests.
  ['Sign in', '/login'],
  ['Open the map', '/map/hagga-basin'],
  ["What's new", '/changelog'],
] as const;

type TextDisplay = { type: 10; content: string };
type Payload = {
  component: {
    type: 17;
    accent_color: number;
    components: Array<
      | TextDisplay
      | { type: 9; components: TextDisplay[]; accessory: { type: 11; media: { url: string }; description: string } }
      | { type: 14; divider: boolean; spacing: 1 | 2 }
      | { type: 1; components: Array<{ type: 2; style: 5; label: string; url: string }> }
    >;
  };
};

/** Builds the card, or returns null when there is no absolute site URL to link to. */
export function discordComponentEmbed(appUrl: string | undefined): Payload | null {
  if (!appUrl) return null;
  let base: URL;
  try {
    base = new URL(appUrl);
  } catch {
    return null;
  }
  if (base.protocol !== 'https:' && base.protocol !== 'http:') return null;
  const link = (path: string) => new URL(path, base).toString();
  return {
    component: {
      type: 17,
      accent_color: ACCENT_COLOR,
      components: [
        {
          type: 9,
          components: [{ type: 10, content: `## [${TITLE}](${link('/')})\n${DESCRIPTION}` }],
          accessory: {
            type: 11,
            media: { url: link('/api/assets/share/mark-v1.png') },
            description: 'Arrakis Control',
          },
        },
        { type: 14, divider: true, spacing: 1 },
        {
          type: 10,
          content: `${FEATURES.map(([name, text]) => `**${name}**: ${text}`).join('\n')}\n-# ${FOOTER}`,
        },
        { type: 14, divider: true, spacing: 1 },
        {
          type: 1,
          components: BUTTONS.map(([label, path]) => ({ type: 2, style: 5, label, url: link(path) })),
        },
      ],
    },
  };
}

/**
 * Serialises the card for an inline JSON script. `<`, `>` and `&` are escaped so the text can never close the script
 * element; the result is null when Discord would reject it for size, so the Open Graph preview is used instead.
 */
export function discordComponentEmbedJson(appUrl: string | undefined): string | null {
  const payload = discordComponentEmbed(appUrl);
  if (!payload) return null;
  const json = JSON.stringify(payload).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  return Buffer.byteLength(json, 'utf8') <= DISCORD_EMBED_MAX_BYTES ? json : null;
}
