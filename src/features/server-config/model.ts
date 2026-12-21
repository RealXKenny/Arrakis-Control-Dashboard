/**
 * The server's settings as members may see them, read live from the RedBlink Console's settings editor
 * (`/api/maps/user-settings/*`, the same values its Settings page shows). Secrets never leave the server: login
 * passwords, tokens, keys, webhooks, addresses and ports are dropped by name before anything is cached or shown.
 */
export type ServerSetting = {
  id: string;
  label: string;
  description: string;
  category: string;
  value: string;
  defaultValue: string;
  changed: boolean;
};

export type ServerConfig = {
  /** UserEngine.ini values for the whole battlegroup (sandworms, storms, multipliers…). */
  server: ServerSetting[] | null;
  /** UserGame.ini values for the whole battlegroup (building, durability, guilds, Coriolis…). */
  gameplay: ServerSetting[] | null;
  /** What players must put in their own Game.ini / Engine.ini to match the server, as the Console generates it. */
  clientGame: string | null;
  clientEngine: string | null;
};

const SECRET =
  /pass(word|wd)?|token|secret|webhook|api_?key|apikey|credential|auth|cookie|session|(^|[._])ip($|[._])|address|port$|igw/i;
const MAX_VALUE = 240;
const MAX_FIELDS = 400;
const MAX_INI = 16 * 1024;

export function isSecretSetting(...names: string[]): boolean {
  return names.some((name) => SECRET.test(name));
}

function str(value: unknown): string {
  return typeof value === 'string'
    ? value
    : typeof value === 'number' || typeof value === 'boolean'
      ? String(value)
      : '';
}

function words(id: string): string {
  const text = id.replaceAll('_', ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** `id<TAB>value` lines, as the Console's `values` routes print them. */
export function parseValueLines(raw: unknown): Map<string, string> {
  const text = str((raw as { stdout?: unknown } | null)?.stdout);
  const values = new Map<string, string>();
  for (const line of text.split('\n')) {
    const tab = line.indexOf('\t');
    if (tab <= 0) continue;
    values.set(line.slice(0, tab).trim(), line.slice(tab + 1).trim());
  }
  return values;
}

function sameValue(value: string, defaultValue: string): boolean {
  if (value === defaultValue) return true;
  const a = value.toLowerCase();
  const b = defaultValue.toLowerCase();
  if ((a === 'true' || a === '1') && (b === 'true' || b === '1')) return true;
  if ((a === 'false' || a === '0') && (b === 'false' || b === '0')) return true;
  const x = Number(value);
  const y = Number(defaultValue);
  return value !== '' && defaultValue !== '' && Number.isFinite(x) && Number.isFinite(y) && x === y;
}

/** Joins one scope's schema rows (labels, defaults, categories) with its live values, without secrets. */
export function buildSettings(schemaRows: unknown, values: Map<string, string>): ServerSetting[] {
  if (!Array.isArray(schemaRows)) return [];
  const settings: ServerSetting[] = [];
  for (const row of schemaRows.slice(0, MAX_FIELDS)) {
    const id = str(row?.id);
    if (!id || !/^[a-z0-9_]{1,80}$/i.test(id)) continue;
    if (isSecretSetting(id, str(row?.key), str(row?.section))) continue;
    const defaultValue = str(row?.default).slice(0, MAX_VALUE);
    const value = values.has(id) ? values.get(id)! : defaultValue;
    if (value.length > MAX_VALUE) continue; // data blobs (Landsraad tables and the like) are not settings to read
    settings.push({
      id,
      label: (str(row?.label) || words(id)).slice(0, 120),
      description: str(row?.description).slice(0, 400),
      category: (str(row?.category) || str(row?.section) || 'General').slice(0, 80),
      value,
      defaultValue,
      changed: !sameValue(value, defaultValue),
    });
  }
  return settings;
}

/** A client ini as the Console writes it, with any secret-looking line dropped. */
export function cleanIni(raw: unknown): string | null {
  const text = str((raw as { content?: unknown } | null)?.content).slice(0, MAX_INI);
  if (!text.trim()) return null;
  const lines = text
    .split('\n')
    .filter((line) => {
      const key = line.split('=')[0] ?? '';
      return !(line.includes('=') && isSecretSetting(key));
    })
    .map((line) => line.replace(/\r$/, ''));
  const kept = lines.join('\n').trim();
  return kept || null;
}

function settingList(raw: unknown): ServerSetting[] | null {
  if (raw == null) return null;
  if (!Array.isArray(raw)) return null;
  return raw.flatMap((entry) => {
    const id = str(entry?.id);
    if (!id || isSecretSetting(id)) return [];
    return [
      {
        id,
        label: str(entry?.label),
        description: str(entry?.description),
        category: str(entry?.category),
        value: str(entry?.value),
        defaultValue: str(entry?.defaultValue),
        changed: entry?.changed === true,
      },
    ];
  });
}

/** Re-validates a cached reading: a reading from an older build or a tampered cache is dropped. */
export function parseServerConfig(raw: unknown): ServerConfig | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const data = raw as Record<string, unknown>;
  const config: ServerConfig = {
    server: settingList(data.server),
    gameplay: settingList(data.gameplay),
    clientGame: typeof data.clientGame === 'string' ? data.clientGame : null,
    clientEngine: typeof data.clientEngine === 'string' ? data.clientEngine : null,
  };
  return config.server?.length || config.gameplay?.length || config.clientGame || config.clientEngine
    ? config
    : undefined;
}
