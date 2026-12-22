import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createPterodactylEgg, SECRET_VARIABLES } from '../../../scripts/deployment/build-pterodactyl-egg.mjs';
import { nodeSatisfies } from '../../../scripts/deployment/updater/updater.mjs';

const egg = createPterodactylEgg();

describe('Pterodactyl dashboard egg', () => {
  it('lets the server owner view and edit every variable, credentials included', () => {
    for (const variable of egg.variables)
      expect(variable, variable.env_variable).toMatchObject({ user_viewable: true, user_editable: true });
    const key = egg.variables.find((variable) => variable.env_variable === 'DUNE_API_KEY');
    expect(key).toMatchObject({ default_value: '' });
  });

  it('builds the latest GitHub release with the standard Node.js runtime', () => {
    expect(egg.meta.version).toBe('PTDL_v2');
    expect(Object.values(egg.docker_images)).toEqual(['ghcr.io/ptero-eggs/yolks:nodejs_22']);
    expect(egg.startup).toContain('/home/container');
    expect(egg.startup).toContain('scripts/deployment/updater/supervisor.mjs');
    // The supervisor the egg starts must exist in the repository, or a fresh install cannot boot, and it must start
    // the same launcher and report the same ready line Wings waits for.
    expect(existsSync(egg.startup.match(/node (\S+\.mjs)/)![1])).toBe(true);
    const release = JSON.parse(readFileSync('package.json', 'utf8')).arrakisRelease;
    expect(release.start).toEqual(['node', 'scripts/server-launcher.mjs', 'start']);
    expect(release.readyPattern).toBe(JSON.parse(egg.config.startup).done);
    expect(JSON.parse(egg.config.startup)).toEqual({ done: 'Arrakis Control Dashboard is listening' });
    expect(egg.scripts.installation.script).toContain('repos/RealXKenny/Arrakis-Control-Dashboard/releases');
    expect(egg.scripts.installation.script).toContain('$api/latest');
    expect(egg.scripts.installation.script).toContain('npm ci --ignore-scripts');
    expect(egg.scripts.installation.script).toContain('npm run build');
    expect(egg.scripts.installation.script).toContain('npm prune --omit=dev');
    expect(JSON.stringify(egg)).not.toContain('ghcr.io/realxkenny');
  });

  it('declares a Node.js engine that the egg runtime satisfies, so the updater keeps installing releases', () => {
    const engine = JSON.parse(readFileSync('package.json', 'utf8')).engines?.node;
    // The updater refuses a release whose engine the running Node.js does not meet; a range it cannot parse is ignored.
    expect(engine).toMatch(/^>=\d+\.\d+\.\d+$/);
    const runtimeMajor = Number(/nodejs_(\d+)$/.exec(String(Object.values(egg.docker_images)[0]))![1]);
    expect(nodeSatisfies(engine, `${runtimeMajor}.0.0`)).toBe(true);
  });

  it('exposes every required production setting and leaves the Wings port alone', () => {
    const variables = new Map<string, { default_value: string; rules: string }>(
      egg.variables.map((variable) => [variable.env_variable, variable] as const),
    );
    expect(variables.size).toBe(egg.variables.length);
    expect(variables.has('SERVER_PORT')).toBe(false);
    expect(variables.get('SERVER_HOSTNAME')?.default_value).toBe('0.0.0.0');
    expect(variables.get('TRUSTED_PROXY_COUNT')?.default_value).toBe('1');
    for (const key of [
      'DUNE_API_URL',
      'DUNE_API_KEY',
      'DUNE_ADAPTER_TOKEN',
      'DISCORD_GUILD_ID',
      'VERIFIED_MEMBER_ROLE_ID',
      'APP_URL',
      'REDIS_URL',
      'AUTH_SECRET',
    ]) {
      expect(variables.get(key)?.default_value, key).toBe('');
      expect(variables.get(key)?.rules, key).toContain('required');
    }
    // Both sign-in methods require the Discord application credentials.
    for (const key of ['DISCORD_CLIENT_ID', 'DISCORD_CLIENT_SECRET'])
      expect(variables.get(key)?.rules, key).toBe('required|string');
    for (const key of ['AUTH_PROVIDER', 'CLERK_SECRET_KEY', 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY'])
      expect(variables.has(key), key).toBe(false);
  });
});

describe('release integrity', () => {
  const script = egg.scripts.installation.script;

  it('verifies the published SHA-256 before extracting or building anything', () => {
    expect(script).toContain('sha256sum --check');
    expect(script.indexOf('sha256sum --check')).toBeLessThan(script.indexOf('tar -xzf'));
    expect(script.indexOf('tar -xzf')).toBeLessThan(script.indexOf('npm ci'));
    // Releases without a checksum fail closed unless the operator explicitly opts in, and then say so loudly.
    expect(script).toContain('WARNING: ALLOW_UNVERIFIED_RELEASE is true');
    expect(script).toContain('exit 1');
  });

  it('lets an installation pin an exact release and rejects anything else', () => {
    expect(script).toContain('RELEASE_TAG');
    expect(script).toContain("tag_pattern='^v[0-9]+\\.[0-9]+\\.[0-9]+$'");
    expect(script).toContain('[[ "$tag" =~ $tag_pattern ]]');
    const tag = egg.variables.find((variable) => variable.env_variable === 'RELEASE_TAG');
    expect(tag).toMatchObject({ default_value: 'latest' });
  });

  it('ships the dedicated owner-key secret empty', () => {
    const secret = egg.variables.find((variable) => variable.env_variable === 'OWNER_KEY_SECRET');
    expect(secret).toMatchObject({ user_viewable: true, default_value: '' });
  });

  it('is published together with a checksummed source archive by the release workflow', () => {
    const workflow = readFileSync('.github/workflows/release.yml', 'utf8');
    expect(workflow).toContain('git archive');
    expect(workflow).toContain('sha256sum --check');
    expect(workflow).toMatch(/gh release create[^\n]*ARCHIVE_FILE[^\n]*ARCHIVE_FILE\.sha256/);
  });

  it('inspects the archive for links and unsafe paths before writing anything, then extracts without owners or modes', () => {
    expect(script.indexOf('sha256sum --check')).toBeLessThan(script.indexOf('tar -tvzf'));
    expect(script.indexOf('tar -tvzf')).toBeLessThan(script.indexOf('tar -xzf'));
    expect(script).toContain('refusing to extract it');
    expect(script).toContain('--no-same-owner --no-same-permissions');
  });

  it('exposes the security settings an operator needs, with safe defaults', () => {
    const byName = new Map<string, { default_value: string; rules: string }>(
      egg.variables.map((variable) => [variable.env_variable, variable] as const),
    );
    expect(byName.get('REDIS_ALLOW_INSECURE')?.default_value).toBe('false');
    expect(byName.get('REDIS_REQUIRE_TLS')?.default_value).toBe('false');
    expect(byName.get('AUDIT_LOG_STDOUT')?.default_value).toBe('true');
    expect(byName.get('AUDIT_LOG_REDIS')?.default_value).toBe('true');
    expect(byName.get('AUDIT_LOG_MAX_ENTRIES')?.default_value).toBe('10000');
    // Administrator access is opt-in: no role is set and two-step is not forced by default.
    expect(byName.get('ADMINISTRATOR_DISCORD_ROLE_IDS')?.default_value).toBe('');
    expect(byName.get('ADMIN_REQUIRE_TWO_STEP')?.default_value).toBe('false');
  });

  it('lists every credential variable and keeps all of them in the egg', () => {
    expect([...SECRET_VARIABLES].sort()).toEqual(
      [
        'AUTH_SECRET',
        'BOT_API_TOKEN',
        'DUNE_ADAPTER_TOKEN',
        'DISCORD_BOT_TOKEN',
        'DUNE_API_KEY',
        'DISCORD_CLIENT_SECRET',
        'OWNER_KEY_SECRET',
        'REDIS_URL',
        'ROADMAP_GITHUB_TOKEN',
        'METRICS_TOKEN',
        'WEB_PUSH_PRIVATE_KEY',
        'RABBITMQ_URL',
        'RABBITMQ_TLS_KEY',
        'AUTO_UPDATE_GITHUB_TOKEN',
        'UPDATE_WEBHOOK_SECRET',
        'DUNE_WEBHOOK_SECRET',
        'GAME_DATABASE_URL',
        'DUNE_ADMIN_PASSWORD',
        'KOFI_VERIFICATION_TOKEN',
        'PTERODACTYL_APPLICATION_KEY',
        'PTERODACTYL_CLIENT_KEY',
        'PTERODACTYL_ADMIN_PASSWORD',
        'PTERODACTYL_ADMIN_TOTP_SECRET',
        'OWNER_KEY_PREVIOUS_SECRET',
      ].sort(),
    );
    const byName = new Map<
      string,
      { rules: string; user_viewable: boolean; user_editable: boolean; default_value: string }
    >(egg.variables.map((variable) => [variable.env_variable, variable] as const));
    for (const name of SECRET_VARIABLES) {
      expect(byName.get(name), name).toMatchObject({ user_viewable: true, user_editable: true, default_value: '' });
    }
    // Required settings stay required, so installation and startup validation still demand them.
    for (const name of ['AUTH_SECRET', 'REDIS_URL', 'DUNE_API_KEY', 'DUNE_ADAPTER_TOKEN', 'DISCORD_CLIENT_SECRET'])
      expect(byName.get(name)?.rules, name).toContain('required');
    // Ordinary operational settings stay editable.
    for (const name of ['APP_URL', 'TRUSTED_PROXY_COUNT', 'RELEASE_TAG'])
      expect(byName.get(name), name).toMatchObject({ user_viewable: true, user_editable: true });
  });

  it('keeps anonymous Next.js telemetry off during installation and at runtime', () => {
    expect(egg.variables.find((variable) => variable.env_variable === 'NEXT_TELEMETRY_DISABLED')).toMatchObject({
      default_value: '1',
      rules: 'required|string|in:1',
    });
    expect(script.indexOf('export NEXT_TELEMETRY_DISABLED=1')).toBeGreaterThan(-1);
    expect(script.indexOf('export NEXT_TELEMETRY_DISABLED=1')).toBeLessThan(script.indexOf('npm ci'));
    const launcher = readFileSync('scripts/server-launcher.mjs', 'utf8');
    expect(launcher).toContain("NEXT_TELEMETRY_DISABLED: '1'");
  });
});

describe('egg and configuration stay in sync', () => {
  const schema = readFileSync('src/config/env.ts', 'utf8');
  const schemaKeys = [...schema.matchAll(/^ {2}([A-Z][A-Z0-9_]+):/gm)].map((match) => match[1]);
  const eggKeys = new Set<string>(egg.variables.map((variable: { env_variable: string }) => variable.env_variable));
  const example = readFileSync('.env.example', 'utf8');
  /** Set by the platform, never by an operator: Wings assigns the port and the launcher sets production mode. */
  const PLATFORM = ['NODE_ENV', 'SERVER_PORT'];
  /** Egg-only settings read by the installer and the updater, not by the application. */
  const DEPLOYMENT = [
    'RELEASE_TAG',
    'ALLOW_UNVERIFIED_RELEASE',
    'NEXT_TELEMETRY_DISABLED',
    'AUTO_UPDATE_ENABLED',
    'AUTO_UPDATE_ON_STARTUP',
    'AUTO_UPDATE_CHANNEL',
    'AUTO_UPDATE_INTERVAL_MINUTES',
    'AUTO_UPDATE_WINDOW_UTC',
    'AUTO_UPDATE_HEALTH_SECONDS',
    'AUTO_UPDATE_GITHUB_TOKEN',
    'AUTO_UPDATE_SIGNAL_SECONDS',
    'AUTO_UPDATE_ATTESTATION',
    'PTERODACTYL_URL',
    'PTERODACTYL_APPLICATION_KEY',
    'PTERODACTYL_CLIENT_KEY',
    'PTERODACTYL_SYNC',
    'PTERODACTYL_EGG_SYNC',
    'PTERODACTYL_ADMIN_USER',
    'PTERODACTYL_ADMIN_PASSWORD',
    'PTERODACTYL_ADMIN_TOTP_SECRET',
    'AUTO_UPDATE_SIGNAL_URL',
    'AUTO_UPDATE_WEBHOOK_PORT',
    'OWNER_KEY_PREVIOUS_SECRET',
    'ARRAKIS_ENV_MIGRATE',
  ];

  it('offers every application setting in the egg', () => {
    expect(schemaKeys.length).toBeGreaterThan(40);
    expect(schemaKeys.filter((key) => !PLATFORM.includes(key) && !eggKeys.has(key))).toEqual([]);
  });

  it('has no egg variable that nothing reads', () => {
    expect([...eggKeys].filter((key) => !schemaKeys.includes(key) && !DEPLOYMENT.includes(key))).toEqual([]);
  });

  it('documents every setting in .env.example', () => {
    const documented = new Set([...example.matchAll(/^#?\s*([A-Z][A-Z0-9_]+)=/gm)].map((match) => match[1]));
    const missing = [...schemaKeys, ...DEPLOYMENT].filter(
      (key) => key !== 'NODE_ENV' && key !== 'NEXT_TELEMETRY_DISABLED' && !documented.has(key),
    );
    expect(missing).toEqual([]);
  });

  it('ships no real credentials', () => {
    for (const variable of egg.variables)
      if (SECRET_VARIABLES.includes(variable.env_variable))
        expect(variable.default_value, variable.env_variable).toBe('');
  });
});

describe('egg variables pass the panel rules', () => {
  // Names the panel reserves (in any letter case) or that Wings sets itself and skips in an egg.
  const RESERVED = [
    'SERVER_MEMORY',
    'SERVER_IP',
    'SERVER_PORT',
    'ENV',
    'HOME',
    'USER',
    'STARTUP',
    'SERVER_UUID',
    'UUID',
    'TZ',
  ];
  const KNOWN_RULES = new Set([
    'required',
    'nullable',
    'string',
    'integer',
    'numeric',
    'url',
    'in',
    'min',
    'max',
    'between',
    'size',
    'regex',
  ]);
  /** Settings the dashboard cannot start without: they stay required, so the panel asks for them. */
  const REQUIRED_EMPTY = new Set([
    'DUNE_API_URL',
    'DUNE_API_KEY',
    'DUNE_ADAPTER_TOKEN',
    'DISCORD_CLIENT_ID',
    'DISCORD_CLIENT_SECRET',
    'DISCORD_GUILD_ID',
    'APP_URL',
    'AUTH_SECRET',
    'VERIFIED_MEMBER_ROLE_ID',
    'REDIS_URL',
  ]);
  type Variable = { env_variable: string; name: string; default_value: string; rules: string };
  const variables = egg.variables as Variable[];

  it('uses valid, unreserved, upper-case environment names', () => {
    for (const { env_variable: name } of variables) {
      expect(name, name).toMatch(/^[A-Z][A-Z0-9_]*$/);
      expect(RESERVED, name).not.toContain(name.toUpperCase());
    }
  });

  it('only uses known rules, so no regular expression is cut at a | and every rule parses', () => {
    for (const { env_variable: name, rules } of variables) {
      for (const rule of rules.split('|')) expect(KNOWN_RULES.has(rule.split(':')[0]), `${name}: ${rule}`).toBe(true);
      expect(rules.length, name).toBeLessThanOrEqual(191);
    }
  });

  it('gives every variable a default that passes its own rules', () => {
    for (const { env_variable: name, default_value: raw, rules } of variables) {
      const value = raw.trim();
      const parts = rules.split('|');
      const names = parts.map((rule) => rule.split(':')[0]);
      if (!value) {
        // The panel turns an empty value into null: it needs nullable, unless the setting is deliberately required.
        if (REQUIRED_EMPTY.has(name)) expect(names, name).toContain('required');
        else expect(names, name).toContain('nullable');
        continue;
      }
      const numeric = names.includes('integer') || names.includes('numeric');
      for (const rule of parts) {
        const separator = rule.indexOf(':');
        const ruleName = separator === -1 ? rule : rule.slice(0, separator);
        const argument = separator === -1 ? '' : rule.slice(separator + 1);
        if (rule === 'integer') expect(value, name).toMatch(/^-?\d+$/);
        if (ruleName === 'in') expect(argument.split(','), name).toContain(value);
        if (ruleName === 'regex') {
          const pattern = argument.slice(1, argument.lastIndexOf('/'));
          expect(new RegExp(pattern).test(value), name).toBe(true);
        }
        if (['min', 'max', 'between'].includes(ruleName)) {
          const measured = numeric ? Number(value) : value.length;
          const [low, high] = argument.split(',').map(Number);
          if (ruleName === 'min') expect(measured, name).toBeGreaterThanOrEqual(low);
          if (ruleName === 'max') expect(measured, name).toBeLessThanOrEqual(low);
          if (ruleName === 'between') expect(measured >= low && measured <= high, name).toBe(true);
        }
      }
    }
  });

  it('accepts update windows from 00:00 to 23:59 and rejects hours past 23', () => {
    const rules = variables.find((variable) => variable.env_variable === 'AUTO_UPDATE_WINDOW_UTC')!.rules;
    const argument = rules.slice(rules.indexOf('regex:') + 'regex:'.length);
    const pattern = new RegExp(argument.slice(1, argument.lastIndexOf('/')));
    for (const window of ['00:00-23:59', '03:00-05:00', '19:30-20:15', '22:00-02:00'])
      expect(pattern.test(window), window).toBe(true);
    for (const window of ['24:00-01:00', '03:00-29:00', '3:00-05:00', '03:60-05:00', '03:00-05:00 '])
      expect(pattern.test(window), window).toBe(false);
  });
});
