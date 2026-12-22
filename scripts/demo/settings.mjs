/** The environment Demo Mode runs with: made-up credentials, nothing taken from this computer's settings. */
export const DEMO_PORT = 3200;
export const DEMO_ORIGIN = `http://127.0.0.1:${DEMO_PORT}`;
export const DEMO_MEMBER_ID = '123456789000000000';
/** What the program needs from the operating system. Everything else in the caller's environment is dropped. */
const SYSTEM = ['PATH', 'PATHEXT', 'SYSTEMROOT', 'WINDIR', 'COMSPEC', 'TEMP', 'TMP', 'HOME', 'USERPROFILE', 'LANG'];

/**
 * `fileKeys` are the names set in local `.env` files. Next.js would load them, but never over a variable that already
 * exists, so each is set to empty.
 */
export function demoEnvironment(source, fileKeys) {
  const env = {};
  for (const [key, value] of Object.entries(source)) if (SYSTEM.includes(key.toUpperCase())) env[key] = value;
  for (const key of fileKeys) env[key] = '';
  return {
    ...env,
    DEMO_MODE: 'true',
    DUNE_API_URL: 'http://127.0.0.1:3101',
    DUNE_API_KEY: 'demo-placeholder',
    DUNE_ADAPTER_TOKEN: 'demo-adapter-placeholder',
    DISCORD_CLIENT_ID: 'demo-client',
    DISCORD_CLIENT_SECRET: 'demo-placeholder',
    DISCORD_BOT_TOKEN: '',
    DISCORD_GUILD_ID: 'browser-test-guild',
    VERIFIED_MEMBER_ROLE_ID: 'browser-test-role',
    // The demo member is an owner, so the staff and owner pages can be looked through too.
    OWNER_DISCORD_USER_IDS: DEMO_MEMBER_ID,
    AUTH_SECRET: 'demo-only-authentication-secret-32',
    APP_URL: DEMO_ORIGIN,
    REDIS_URL: 'redis://127.0.0.1:9',
    // The chat host is never contacted: connections to other computers are blocked.
    RABBITMQ_URL: 'amqps://5E121CE000000001:demo-placeholder@rabbit.test/',
    CHAT_BRIDGE_FUNCOM_ID: 'ArrakisControl#0001',
    CHAT_SERVERS: '[{"id":"hagga-basin","label":"Hagga Basin","map":"HaggaBasin.0"}]',
    CHAT_ENABLED: 'true',
    BANK_ENABLED: 'true',
    CASINO_SOLARIS_ENABLED: 'true',
    BOT_CHANGELOG_LIVE: 'false',
    KOFI_WIDGET: 'off',
    FIRST_VISIT_TOUR: 'off',
    CACHE_WARMUP: 'off',
    LOG_LEVEL: 'ERROR',
  };
}
