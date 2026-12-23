import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { provenanceVerifierSource } from './updater/updater.mjs';

// The installer checks build provenance with the same code as the updater (#35), shipped base64-encoded so no shell
// or template escaping can change it.
const release = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')).arrakisRelease;
const provenanceVerifier = Buffer.from(
  provenanceVerifierSource({ repository: release.repository, ...release.provenance }),
).toString('base64');

// Backslashes and dollar signs below are written for bash. In this JavaScript template a backslash must be doubled
// and "${" must be escaped, so every shell expansion is spelled without braces except the two defaulted variables.
const installationScript = `#!/bin/bash
set -euo pipefail

# Reinstalling over an existing installation must never overwrite, reset or re-permission the operator's files
# (.env, certificates, custom folders). Updates of an existing install are done by the automatic updater at startup,
# which checks every file for local changes first. To start over, empty the server's files deliberately first.
updater_dir='scripts/deployment/updater'
bootstrap=false
if [ -e /mnt/server/package.json ]; then
  if [ -e "/mnt/server/$updater_dir/supervisor.mjs" ]; then
    echo "An existing installation was found in /home/container. Nothing was changed: the automatic updater installs new releases at startup without touching custom files."
    exit 0
  fi
  # An install from before automatic updates (2.0.0) has no updater to move it forward. Add only the updater files and
  # its settings; every existing file stays as it is, and the updater upgrades the rest at the next start.
  bootstrap=true
  echo "An installation from before automatic updates was found. Adding the automatic updater only; no existing file is changed."
fi

apt-get update
apt-get install --yes --no-install-recommends ca-certificates curl jq tar coreutils findutils
rm -rf /var/lib/apt/lists/*

work_dir=$(mktemp -d)
trap 'rm -rf "$work_dir"' EXIT
release_file="$work_dir/release.json"
archive_file="$work_dir/source.tar.gz"
api='https://api.github.com/repos/RealXKenny/Arrakis-Control-Dashboard/releases'

# RELEASE_TAG pins an exact version (for example v2.1.0). Empty or "latest" installs the newest release.
tag="\${RELEASE_TAG:-latest}"
# Matched as one whole string: a multi-line value cannot slip a valid first line past a line-based grep.
tag_pattern='^v[0-9]+\\.[0-9]+\\.[0-9]+$'
if [ "$tag" = "latest" ] || [ -z "$tag" ]; then
  release_url="$api/latest"
elif [[ "$tag" =~ $tag_pattern ]]; then
  release_url="$api/tags/$tag"
else
  echo "RELEASE_TAG must be latest or a version such as v2.1.0." >&2
  exit 1
fi

curl --fail --silent --show-error --location --retry 3 --header 'Accept: application/vnd.github+json' --header 'X-GitHub-Api-Version: 2022-11-28' "$release_url" --output "$release_file"

# Releases publish a source archive and its SHA-256 as assets. The archive is verified before anything in it runs.
asset_url=$(jq --raw-output '[.assets[]? | select(.name | test("^arrakis-control-dashboard-[0-9]+\\\\.[0-9]+\\\\.[0-9]+\\\\.tar\\\\.gz$"))][0].browser_download_url // empty' "$release_file")
sum_url=$(jq --raw-output '[.assets[]? | select(.name | test("^arrakis-control-dashboard-[0-9]+\\\\.[0-9]+\\\\.[0-9]+\\\\.tar\\\\.gz\\\\.sha256$"))][0].browser_download_url // empty' "$release_file")

if [ -n "$asset_url" ] && [ -n "$sum_url" ]; then
  curl --fail --silent --show-error --location --retry 3 "$asset_url" --output "$archive_file"
  curl --fail --silent --show-error --location --retry 3 "$sum_url" --output "$work_dir/source.sha256"
  expected=$(awk '{print $1}' "$work_dir/source.sha256" | head -n 1)
  printf '%s' "$expected" | grep -Eq '^[0-9a-f]{64}$'
  echo "$expected  $archive_file" | sha256sum --check --status
  echo "Source archive checksum verified."
  release_version=$(basename "$asset_url" | sed -E 's/^arrakis-control-dashboard-([0-9]+\\.[0-9]+\\.[0-9]+)\\.tar\\.gz$/\\1/')
  if [ "\${AUTO_UPDATE_ATTESTATION:-check}" != "off" ]; then
    # Signed build provenance: the archive must come from this repository's release workflow on main.
    printf '%s' '${provenanceVerifier}' | base64 --decode > "$work_dir/verify-provenance.mjs"
    node "$work_dir/verify-provenance.mjs" "$expected" "$release_version"
  fi
elif [ -z "$asset_url" ] && [ -z "$sum_url" ] && [ "\${ALLOW_UNVERIFIED_RELEASE:-false}" = "true" ]; then
  # Releases created before checksums were published install only when the operator explicitly accepts that.
  echo "WARNING: ALLOW_UNVERIFIED_RELEASE is true; installing the unverified GitHub source tarball." >&2
  download_url=$(jq --exit-status --raw-output '.tarball_url // empty' "$release_file")
  test -n "$download_url"
  curl --fail --silent --show-error --location --retry 3 "$download_url" --output "$archive_file"
else
  # Fail closed: a release without a complete archive and checksum pair is not installed.
  echo "This release has no complete published checksum, so it cannot be verified. Install a newer release, or set ALLOW_UNVERIFIED_RELEASE=true to accept an unverified older one." >&2
  exit 1
fi

# Inspect the archive before anything is written: plain files and directories only (the project tracks no links),
# and no absolute or parent-directory paths. Here-strings avoid pipelines, so pipefail cannot hide a match.
member_types=$(tar -tvzf "$archive_file" | cut -c1)
member_names=$(tar -tzf "$archive_file")
if grep -Eq '^[^-d]' <<< "$member_types"; then
  echo "The release archive contains links or special files, which a release never needs; refusing to extract it." >&2
  exit 1
fi
if grep -Eq '(^/|(^|/)\\.\\.(/|$))' <<< "$member_names"; then
  echo "The release archive contains absolute or parent-directory paths; refusing to extract it." >&2
  exit 1
fi

if [ "$bootstrap" = true ]; then
  release_dir="$work_dir/release"
  mkdir -p "$release_dir"
  tar -xzf "$archive_file" --strip-components=1 --no-same-owner --no-same-permissions -C "$release_dir"
  if ! jq --exit-status '.arrakisRelease | objects' "$release_dir/package.json" > "$work_dir/release-config.json" || [ ! -f "$release_dir/$updater_dir/supervisor.mjs" ]; then
    echo "This release does not include the automatic updater, so it cannot be added. Nothing was changed." >&2
    exit 1
  fi
  # Nothing is written through a symbolic link: each target must resolve to itself inside the install directory.
  for dir in "$updater_dir" .arrakis; do
    if [ "$(readlink -m "/mnt/server/$dir")" != "$(readlink -m /mnt/server)/$dir" ]; then
      echo "/home/container/$dir leads through a symbolic link; refusing to add the updater. Nothing was changed." >&2
      exit 1
    fi
  done
  mkdir -p "/mnt/server/$updater_dir" /mnt/server/.arrakis
  chown 1000:1000 "/mnt/server/$updater_dir" /mnt/server/.arrakis
  added='{}'
  for source in "$release_dir/$updater_dir"/*; do
    [ -f "$source" ] || continue
    name="$updater_dir/$(basename "$source")"
    # Never replace a file that is already there.
    if [ -e "/mnt/server/$name" ] || [ -L "/mnt/server/$name" ]; then continue; fi
    cp "$source" "/mnt/server/$name"
    chown 1000:1000 "/mnt/server/$name"
    added=$(jq --arg name "$name" --arg hash "$(sha256sum "/mnt/server/$name" | awk '{print $1}')" '. + {($name): $hash}' <<< "$added")
  done
  if [ ! -e /mnt/server/.arrakis/bootstrap.json ] && [ ! -L /mnt/server/.arrakis/bootstrap.json ]; then
    jq --null-input --slurpfile release "$work_dir/release-config.json" --argjson files "$added" '{release: $release[0], files: $files}' > /mnt/server/.arrakis/bootstrap.json
    chown 1000:1000 /mnt/server/.arrakis/bootstrap.json
  fi
  echo "Automatic updater added. Set the startup command to: cd /home/container && exec node $updater_dir/supervisor.mjs (Admin > Servers > Startup), then start the server. It installs the newest release at startup and keeps .env, certificates and your own files."
  exit 0
fi

mkdir -p /mnt/server
tar -xzf "$archive_file" --strip-components=1 --no-same-owner --no-same-permissions -C /mnt/server
# Refuse an archive whose symbolic links lead outside the install directory.
bad_link=$(find /mnt/server -type l -exec sh -c 'for link; do target=$(readlink -f "$link"); case "$target" in /mnt/server|/mnt/server/*) ;; *) echo "$link" ;; esac; done' sh {} + | head -n 1)
if [ -n "$bad_link" ]; then
  echo "The release archive contains a symbolic link that points outside the install directory." >&2
  exit 1
fi
cd /mnt/server
# Anonymous framework telemetry stays off during the build.
export NEXT_TELEMETRY_DISABLED=1
# Dependency install scripts never run as root during installation; the build needs none.
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm prune --omit=dev --no-audit --no-fund
chown -R 1000:1000 /mnt/server
`;

/**
 * Variables that hold credentials. They ship with no value. Like every other variable they are viewable and editable
 * in the server's Startup tab, so anyone with Startup access to the server can read them.
 */
export const SECRET_VARIABLES = Object.freeze([
  'AUTH_SECRET',
  'REDIS_URL',
  'DUNE_API_KEY',
  'DUNE_ADAPTER_TOKEN',
  'DISCORD_CLIENT_SECRET',
  'BOT_API_TOKEN',
  'OWNER_KEY_SECRET',
  'DISCORD_BOT_TOKEN',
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
]);

/** Automatic-update settings shared in meaning with the bot egg. RELEASE_TAG (above) doubles as the version pin. */
const UPDATE_VARIABLES = [
  variable(
    'Automatic Updates',
    'Check GitHub for verified releases and install them safely. Custom files are never overwritten.',
    'AUTO_UPDATE_ENABLED',
    'true',
    { rules: 'required|string|in:true,false' },
  ),
  variable('Update On Startup', 'Check for an update each time the server starts.', 'AUTO_UPDATE_ON_STARTUP', 'true', {
    rules: 'required|string|in:true,false',
  }),
  variable(
    'Update Channel',
    'stable installs normal releases only; prerelease also installs release candidates.',
    'AUTO_UPDATE_CHANNEL',
    'stable',
    { rules: 'required|string|in:stable,prerelease' },
  ),
  variable(
    'Update Check Interval (min)',
    'Minutes between checks of GitHub for a new release (2-10080). Without a GitHub token the supervisor waits at least 5.',
    'AUTO_UPDATE_INTERVAL_MINUTES',
    '2',
    { rules: 'required|integer|min:2|max:10080' },
  ),
  variable(
    'Update Window (UTC)',
    'Optional HH:MM-HH:MM UTC window for background installs, for example 03:00-05:00. Empty allows any time.',
    'AUTO_UPDATE_WINDOW_UTC',
    '',
    { rules: 'nullable|string|regex:/^(?!2[4-9])[0-2][0-9]:[0-5][0-9]-(?!2[4-9])[0-2][0-9]:[0-5][0-9]$/' },
  ),
  variable(
    'Update Health Period (s)',
    'Seconds a new version must stay up after reporting ready before it is kept (30-900).',
    'AUTO_UPDATE_HEALTH_SECONDS',
    '120',
    { rules: 'required|integer|min:30|max:900' },
  ),
  variable(
    'Update GitHub Token',
    'Optional read-only token for release checks and downloads (needed for 2-minute checks; no scopes or write access).',
    'AUTO_UPDATE_GITHUB_TOKEN',
    '',
    { rules: 'nullable|string|max:255' },
  ),
  variable(
    'Release Webhook Secret',
    'Secret of the GitHub release webhook (32+ characters). With it, new bot and dashboard releases install within seconds of being published.',
    'UPDATE_WEBHOOK_SECRET',
    '',
    { rules: 'nullable|string|min:32|max:256' },
  ),
  variable(
    'Dune Docker Webhook Secret',
    'Signing secret of the RedBlink Console Generic JSON webhook (16+ characters). With it, game and Dune Docker updates the Console finds are installed right away.',
    'DUNE_WEBHOOK_SECRET',
    '',
    { rules: 'nullable|string|min:16|max:256' },
  ),
  variable(
    'Ko-fi Verification Token',
    'Verification token from Ko-fi (More > API > Webhooks). With it, Ko-fi payments sent to /api/v2/support/kofi are thanked in Discord by the bot.',
    'KOFI_VERIFICATION_TOKEN',
    '',
    { rules: 'nullable|string|min:16|max:256' },
  ),
  variable(
    'Dune Docker Admin Password',
    'RedBlink Console admin password, used only to start those updates (Console API keys cannot). Needs an https:// Console URL or a private address.',
    'DUNE_ADMIN_PASSWORD',
    '',
    { rules: 'nullable|string|max:512' },
  ),
  variable(
    'Dune Docker Auto Update',
    'Which Dune Docker updates the webhook installs: game,console, game, console or off.',
    'DUNE_AUTO_UPDATE',
    'game,console',
    { rules: 'required|string|max:20' },
  ),
  variable(
    'Release Signal Interval (s)',
    'Seconds between checks of the release signal (5-3600). The dashboard listens on its own endpoint.',
    'AUTO_UPDATE_SIGNAL_SECONDS',
    '10',
    { rules: 'required|integer|min:5|max:3600' },
  ),
  variable(
    'Pterodactyl Panel URL',
    "Optional panel address, such as https://panel.example.com. With an application key, every update brings this server's egg, startup command and Docker image in line with the release.",
    'PTERODACTYL_URL',
    '',
    { rules: 'nullable|string|max:255|regex:/^https?:\\/\\//' },
  ),
  variable(
    'Pterodactyl Application Key',
    'Optional application API key (ptla_…) with Servers read and write, plus Nests and Eggs read (Pterodactyl) or Eggs read and write (Pelican). Used only by the update supervisor; the dashboard never sees it.',
    'PTERODACTYL_APPLICATION_KEY',
    '',
    { rules: 'nullable|string|max:128' },
  ),
  variable(
    'Pterodactyl Client Key',
    'Optional client API key (ptlc_…) of an account that can restart this server. Lets the supervisor restart once after the panel settings changed.',
    'PTERODACTYL_CLIENT_KEY',
    '',
    { rules: 'nullable|string|max:128' },
  ),
  variable(
    'Panel Sync',
    'true keeps the panel in line with each release (needs PTERODACTYL_URL and an application key); false turns the panel integration off.',
    'PTERODACTYL_SYNC',
    'true',
    { rules: 'required|string|in:true,false' },
  ),
  variable(
    'Egg Sync',
    "true updates this server's egg (variables, defaults, install script, images) to each release; false only syncs the startup command and Docker image.",
    'PTERODACTYL_EGG_SYNC',
    'true',
    { rules: 'required|string|in:true,false' },
  ),
  variable(
    'Panel Admin User',
    "Optional panel administrator user name or email. Pterodactyl's API cannot edit eggs, so with this and the password each update imports the new egg through the admin area. Needs reCAPTCHA off.",
    'PTERODACTYL_ADMIN_USER',
    '',
    { rules: 'nullable|string|max:191' },
  ),
  variable(
    'Panel Admin Password',
    'Password of PTERODACTYL_ADMIN_USER. Used only by the update supervisor to update the egg; the dashboard never sees it.',
    'PTERODACTYL_ADMIN_PASSWORD',
    '',
    { rules: 'nullable|string|max:255' },
  ),
  variable(
    'Panel Admin 2FA Secret',
    'Optional authenticator secret (base32) of PTERODACTYL_ADMIN_USER when that account uses two-factor authentication.',
    'PTERODACTYL_ADMIN_TOTP_SECRET',
    '',
    { rules: 'nullable|string|max:128' },
  ),
  variable(
    'Release Signal URL',
    "Optional release signal to follow instead of the dashboard's own /api/v2/updates/signal. Usually empty.",
    'AUTO_UPDATE_SIGNAL_URL',
    '',
    { rules: 'nullable|string|max:512|regex:/^https:\\/\\//' },
  ),
  variable(
    'Release Webhook Port',
    'Optional extra allocation port where the supervisor takes GitHub release webhooks directly. Usually empty: the dashboard takes them at /api/v2/updates/github.',
    'AUTO_UPDATE_WEBHOOK_PORT',
    '',
    { rules: 'nullable|integer|min:1|max:65535' },
  ),
  variable(
    'Verify Build Provenance',
    'check (recommended) requires each new release to carry a signed build provenance attestation from this repository; off skips it.',
    'AUTO_UPDATE_ATTESTATION',
    'check',
    { rules: 'required|string|in:check,off' },
  ),
];

function variable(name, description, envVariable, defaultValue = '', overrides = {}) {
  return {
    name,
    description,
    env_variable: envVariable,
    default_value: defaultValue,
    user_viewable: true,
    user_editable: true,
    rules: 'required|string',
    field_type: 'text',
    ...overrides,
  };
}

function buildEgg() {
  return {
    _comment:
      'Import this PTDL_v2 egg into a Pterodactyl nest. Installation downloads a GitHub release and verifies its checksum.',
    meta: { version: 'PTDL_v2', update_url: null },
    name: 'Arrakis Control Dashboard',
    author: 'realxkenny@users.noreply.github.com',
    description:
      'Dune: Awakening dashboard built from a GitHub release. Configure Dune Console, Discord OAuth, the public URL, and Redis before starting.',
    features: null,
    docker_images: { 'Node.js 22': 'ghcr.io/ptero-eggs/yolks:nodejs_22' },
    file_denylist: [],
    startup: 'cd /home/container && exec node scripts/deployment/updater/supervisor.mjs',
    config: {
      files: '{}',
      startup: '{"done":"Arrakis Control Dashboard is listening"}',
      logs: '{}',
      stop: '^C',
    },
    scripts: {
      installation: {
        script: installationScript,
        container: 'node:22-bookworm',
        entrypoint: 'bash',
      },
    },
    variables: [
      variable(
        'Release Tag',
        'Version to install and stay on, such as v2.1.0. Leave as latest to follow the update channel.',
        'RELEASE_TAG',
        'latest',
        { rules: 'required|string|max:16' },
      ),
      variable(
        'Allow Unverified Release',
        'Leave false. Set true only to install an older release that has no published checksum.',
        'ALLOW_UNVERIFIED_RELEASE',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'Owner Key Secret',
        'Optional dedicated 32+ character secret for marketplace owner identifiers; derived from AUTH_SECRET when empty.',
        'OWNER_KEY_SECRET',
        '',
        { user_viewable: false, user_editable: true, rules: 'nullable|string|min:32|max:256' },
      ),
      variable(
        'Previous Owner Key Secret',
        'Only for npm run marketplace:rekey after rotating OWNER_KEY_SECRET: the OLD value, so migrated listings keep their owners. Leave empty otherwise.',
        'OWNER_KEY_PREVIOUS_SECRET',
        '',
        { rules: 'nullable|string|min:32|max:256' },
      ),
      variable(
        'Update .env On Start',
        '1 (default) brings an existing .env up to date with each release (renamed and removed settings, with a backup) before start; 0 leaves .env alone.',
        'ARRAKIS_ENV_MIGRATE',
        '1',
        { rules: 'required|string|in:0,1' },
      ),
      variable(
        'API Worker Concurrency',
        'Active API requests per worker before overload returns 503.',
        'API_MAX_CONCURRENCY',
        '100',
        {
          rules: 'required|integer|min:1|max:10000',
        },
      ),
      variable(
        'Global Read Budget',
        'Requests per read route per minute shared through Redis.',
        'API_GLOBAL_READ_LIMIT',
        '2400',
        {
          rules: 'required|integer|min:1|max:100000000',
        },
      ),
      variable(
        'Trusted Proxy Count',
        'Exact reverse-proxy count; use 0 when exposed directly.',
        'TRUSTED_PROXY_COUNT',
        '1',
        {
          rules: 'required|integer|min:0|max:5',
        },
      ),
      variable(
        'Sign-in Country Header',
        'Optional header in which the reverse proxy reports the visitor country (for example cf-ipcountry), shown in new sign-in alerts.',
        'SIGN_IN_COUNTRY_HEADER',
        '',
        {
          rules: 'nullable|string|regex:/^[A-Za-z][A-Za-z0-9-]{0,63}$/',
        },
      ),
      variable(
        'Dashboard Bot API Token',
        'Optional independent secret for the read-only bot API.',
        'BOT_API_TOKEN',
        '',
        {
          rules: 'nullable|string|min:32|max:256',
        },
      ),
      variable('Log Level', 'Console verbosity; INFO is recommended.', 'LOG_LEVEL', 'INFO', {
        rules: 'required|string|in:DEBUG,INFO,WARN,ERROR,FATAL',
      }),
      variable(
        'Log Colours',
        'Console colours: auto (terminal or Pterodactyl), always or never.',
        'LOG_COLOR',
        'auto',
        {
          rules: 'required|string|in:auto,always,never',
        },
      ),
      variable(
        'Server Bind Address',
        'Bind to all interfaces so Wings can reach the dashboard.',
        'SERVER_HOSTNAME',
        '0.0.0.0',
        { rules: 'required|string|max:253' },
      ),
      variable('Dune API URL', 'Dune Console URL reachable from this container.', 'DUNE_API_URL', '', {
        rules: 'required|url',
      }),
      variable('Dune API Key', 'Console API key for reads and season delivery.', 'DUNE_API_KEY'),
      variable('Dune Adapter Token', 'Token for the Console Discord adapter.', 'DUNE_ADAPTER_TOKEN'),
      variable('Discord Client ID', 'Discord OAuth application client ID.', 'DISCORD_CLIENT_ID'),
      variable('Discord Client Secret', 'Discord OAuth application client secret.', 'DISCORD_CLIENT_SECRET'),
      variable('Discord Guild ID', 'Discord server whose members may access the dashboard.', 'DISCORD_GUILD_ID'),
      variable(
        'Public App URL',
        'Canonical public HTTPS origin; the Discord callback is /api/auth/callback/discord.',
        'APP_URL',
        '',
        {
          rules: 'required|url',
        },
      ),
      variable(
        'Auth Secret',
        'At least 32 random characters for Auth.js state and sealed refresh tokens.',
        'AUTH_SECRET',
        '',
        {
          rules: 'required|string|min:32|max:256',
        },
      ),
      variable('Verified Member Role ID', 'Discord role required for dashboard access.', 'VERIFIED_MEMBER_ROLE_ID'),
      variable(
        'Discord Invite URL',
        'Invite shown on the landing and sign-in pages (discord.gg or discord.com/invite). Set off to hide it.',
        'DISCORD_INVITE_URL',
        'https://discord.gg/crimsonskies',
        {
          rules: 'required|string|max:120',
        },
      ),
      variable(
        'Moderator Role IDs',
        'Optional comma-separated Discord roles for moderation.',
        'MODERATOR_DISCORD_ROLE_IDS',
        '',
        {
          rules: 'nullable|string|max:520',
        },
      ),
      variable(
        'Backup Viewer Role IDs',
        'Optional separate comma-separated Discord roles for backup status.',
        'BACKUP_VIEWER_DISCORD_ROLE_IDS',
        '',
        {
          rules: 'nullable|string|max:520',
        },
      ),
      variable(
        'Administrator Role IDs',
        'Optional comma-separated Discord roles for the /admin tools. Administrators are also moderators.',
        'ADMINISTRATOR_DISCORD_ROLE_IDS',
        '',
        {
          rules: 'nullable|string|max:520',
        },
      ),
      variable(
        'Owner User IDs',
        'Optional comma-separated Discord user IDs of the dashboard owners (the /owner backend). Owners are also administrators and moderators.',
        'OWNER_DISCORD_USER_IDS',
        '',
        {
          rules: 'nullable|string|max:260',
        },
      ),
      variable(
        'Owner Role IDs',
        'Optional comma-separated Discord roles whose members are dashboard owners.',
        'OWNER_DISCORD_ROLE_IDS',
        '',
        {
          rules: 'nullable|string|max:520',
        },
      ),
      variable(
        'Require Admin Two-Step',
        'Set to true to make an authenticator app mandatory for administrator actions.',
        'ADMIN_REQUIRE_TWO_STEP',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'Metrics Token',
        'Optional 32+ character bearer token that turns on /api/metrics (Prometheus). Empty keeps it off.',
        'METRICS_TOKEN',
        '',
        { user_viewable: false, user_editable: true, rules: 'nullable|string|min:32|max:256' },
      ),
      variable('Redis URL', 'Redis TCP URL with credentials; use rediss:// for TLS.', 'REDIS_URL'),
      variable(
        'Marketplace Listing Days',
        'Days a base listing stays up before its owner must renew it. 0 keeps listings forever.',
        'MARKETPLACE_LISTING_DAYS',
        '0',
        { rules: 'required|integer|between:0,3650' },
      ),
      variable(
        'Redis Backup Directory',
        'Optional folder for scheduled Redis backups, e.g. backups/redis. Empty turns them off.',
        'REDIS_BACKUP_DIR',
        '',
        { rules: 'nullable|string|max:512' },
      ),
      variable(
        'Redis Backup Interval Hours',
        'Hours between scheduled Redis backups.',
        'REDIS_BACKUP_INTERVAL_HOURS',
        '24',
        { rules: 'required|integer|between:1,168' },
      ),
      variable('Redis Backup Retention', 'How many Redis backups to keep.', 'REDIS_BACKUP_RETENTION', '14', {
        rules: 'required|integer|between:1,365',
      }),
      variable(
        'Event Reminder Minutes',
        'Minutes before a community event when the bot DMs registered members, e.g. 60,10. 0 turns it off.',
        'EVENT_REMINDER_MINUTES',
        '60,10',
        { rules: 'required|string|max:20' },
      ),
      variable(
        'Event Reminder Channel ID',
        'Optional Discord channel where the bot also pings members who signed up for a community event before it starts.',
        'EVENT_REMINDER_CHANNEL_ID',
        '',
        { rules: 'nullable|string|regex:/^[0-9]{15,25}$/' },
      ),
      variable(
        'Webhook Alert Channel ID',
        'Optional staff Discord channel for one alert per webhook abuse incident (Ko-fi, GitHub release, Dune Docker).',
        'WEBHOOK_ALERT_CHANNEL_ID',
        '',
        { rules: 'nullable|string|regex:/^[0-9]{15,25}$/' },
      ),
      variable(
        'Web Push Public Key',
        'Optional device notifications: public key from npm run push:keys. Empty turns them off.',
        'WEB_PUSH_PUBLIC_KEY',
        '',
        { rules: 'nullable|string|size:87' },
      ),
      variable(
        'Web Push Private Key',
        'Private key printed with the public key by npm run push:keys.',
        'WEB_PUSH_PRIVATE_KEY',
        '',
        { user_viewable: false, user_editable: true, rules: 'nullable|string|size:43' },
      ),
      variable(
        'Web Push Subject',
        'Contact push services may use, mailto:you@example.com or an https:// URL.',
        'WEB_PUSH_SUBJECT',
        '',
        { rules: 'nullable|string|max:256' },
      ),
      variable(
        'Require Redis TLS',
        'Set to true to refuse to start unless Redis uses rediss://.',
        'REDIS_REQUIRE_TLS',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'Disable Next.js Telemetry',
        'Keeps anonymous Next.js usage telemetry off. Fixed at 1.',
        'NEXT_TELEMETRY_DISABLED',
        '1',
        { user_viewable: false, user_editable: false, rules: 'required|string|in:1' },
      ),
      variable(
        'Allow Insecure Redis',
        'Leave false. Only true accepts plain-text, passwordless Redis on a public-looking host.',
        'REDIS_ALLOW_INSECURE',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'Redis Cluster Nodes',
        'Optional comma-separated host:port bootstrap list for Redis Cluster.',
        'REDIS_CLUSTER_NODES',
        '',
        {
          rules: 'nullable|string',
        },
      ),
      variable(
        'Audit Log To Console',
        'Write security audit events as AUDIT JSON lines on stdout for log shipping.',
        'AUDIT_LOG_STDOUT',
        'true',
        { rules: 'required|string|in:true,false' },
      ),
      variable('Audit Log To Redis', 'Keep the bounded in-app audit trail in Redis.', 'AUDIT_LOG_REDIS', 'true', {
        rules: 'required|string|in:true,false',
      }),
      variable(
        'Audit Log Maximum Entries',
        'Most audit events kept in Redis (100-1000000); the oldest are dropped first.',
        'AUDIT_LOG_MAX_ENTRIES',
        '10000',
        { rules: 'required|integer|min:100|max:1000000' },
      ),
      variable(
        'Ticket Transcript Retention Days',
        'Days a closed Discord ticket transcript stays on the dashboard for its opener and staff (1-3650).',
        'TICKET_TRANSCRIPT_RETENTION_DAYS',
        '365',
        { rules: 'required|integer|min:1|max:3650' },
      ),
      variable(
        'Audit Log Retention Days',
        'Days of security audit events kept in Redis (1-3650).',
        'AUDIT_LOG_RETENTION_DAYS',
        '90',
        { rules: 'required|integer|min:1|max:3650' },
      ),
      variable(
        'Discord Bot Token',
        'Optional shared main bot token for Components V2 announcements. Treat as a secret: anyone with Startup access to this server can read it.',
        'DISCORD_BOT_TOKEN',
        '',
        {
          rules: 'nullable|string|max:256',
        },
      ),
      variable(
        'Community Events Channel ID',
        'Discord text channel for automatically published community events.',
        'COMMUNITY_EVENTS_CHANNEL_ID',
        '',
        { rules: 'nullable|string|regex:/^[0-9]{15,25}$/' },
      ),
      variable(
        'Event Reviewer Role IDs',
        'Optional comma-separated Discord roles that review and judge event submissions.',
        'EVENT_REVIEWER_DISCORD_ROLE_IDS',
        '',
        { rules: 'nullable|string|max:520' },
      ),
      // Dune Console reads, shared caching and community pages.
      variable(
        'Game Database URL',
        'Optional read-only PostgreSQL login on the game server, for PvP hot spots and the exploration leaderboard. Reach it over a private network or tunnel. Empty turns both off.',
        'GAME_DATABASE_URL',
        '',
        { rules: 'nullable|string|max:1024' },
      ),
      variable(
        'Dune API Timeout (ms)',
        'Optional read timeout for Console requests (1000-120000). Empty uses 20000; status probes cap at 10000.',
        'DUNE_API_TIMEOUT_MS',
        '',
        { rules: 'nullable|integer|min:1000|max:120000' },
      ),
      variable(
        'Dungeon Leaderboard Refresh (s)',
        'Seconds a shared dungeon leaderboard reading stays fresh before one background refresh (60-3600).',
        'DUNGEON_LEADERBOARD_REFRESH_SECONDS',
        '300',
        { rules: 'required|integer|min:60|max:3600' },
      ),
      variable(
        'Solaris Live Check Seconds',
        'How often the Solaris of players who are in the game is checked again for the Solaris leaderboard and its weekly race (minimum 30). 0 turns it off.',
        'SOLARIS_LIVE_SECONDS',
        '30',
        { rules: 'required|integer|min:0|max:600' },
      ),
      variable(
        'Guild Index Miss Seconds',
        'When a member is missing from the shared guild roster index and it is older than this many seconds, it is re-read at once so new recruits see their guild. 0 re-reads on every miss.',
        'GUILD_INDEX_MISS_SECONDS',
        '60',
        { rules: 'required|integer|min:0|max:600' },
      ),
      variable(
        'Base Backup Auto Learn Minutes',
        'Minutes between automatic learning runs of the base backup converter: a few bases are exported from the Console each run so new piece types and game updates are learned without an administrator. 0 turns the schedule off.',
        'BASE_BACKUP_AUTO_LEARN_MINUTES',
        '30',
        { rules: 'required|integer|min:0|max:1440' },
      ),
      variable(
        'Weekly Solaris Prizes',
        'Solaris paid to the weekly leaderboard winners, one amount per place, e.g. 500000,250000,100000. Empty turns prizes off.',
        'SOLARIS_WEEKLY_PRIZES',
        '',
        { rules: 'nullable|string|max:120' },
      ),
      variable(
        'Weekly Dungeon Prizes',
        'Solaris paid to the weekly dungeon runs leaderboard winners, one amount per place, e.g. 500000,250000,100000. Empty turns prizes off.',
        'DUNGEON_WEEKLY_PRIZES',
        '',
        { rules: 'nullable|string|max:120' },
      ),
      variable(
        'Weekly PvP Prizes',
        'Solaris credited to the player bank of the weekly PvP race winners (most player kills this week), one amount per place, e.g. 500000,250000,100000. Needs the player bank. Empty turns prizes off.',
        'PVP_WEEKLY_PRIZES',
        '',
        { rules: 'nullable|string|max:120' },
      ),
      variable(
        'Weekly Playtime Prizes',
        'Solaris credited to the player bank of the weekly playtime race winners (most time played this week), one amount per place, e.g. 500000,250000,100000. Needs the player bank. Empty turns prizes off.',
        'PLAYTIME_WEEKLY_PRIZES',
        '',
        { rules: 'nullable|string|max:120' },
      ),
      variable(
        'Achievement Rewards',
        'Solaris credited to the player bank for achievement tiers 1 to 4, e.g. 10000,50000,250000,1000000 (first PvP kill or 10 hours played is tier 1; Discord Bronze/Silver/Gold are tiers 1 to 3). Needs the player bank. 0 turns one tier off; empty turns every reward off.',
        'ACHIEVEMENT_TIER_REWARDS',
        '10000,50000,250000,1000000',
        { rules: 'nullable|string|max:60' },
      ),
      variable(
        'Login Streak Rewards',
        'Solaris credited to the player bank for each day of a daily login streak, day 1 first; days past the list earn the last amount. Needs the player bank. Empty turns rewards off.',
        'LOGIN_STREAK_REWARDS',
        '5000,10000,15000,20000,25000,30000,50000',
        { rules: 'nullable|string|max:400' },
      ),
      variable(
        'Roadmap Repositories',
        'Comma-separated public owner/repository list whose approved roadmap issues are shown (up to 5).',
        'ROADMAP_REPOSITORIES',
        'RealXKenny/Arrakis-Control-Dashboard,RealXKenny/Arrakis-Control-Bot',
        { rules: 'required|string|max:600' },
      ),
      variable(
        'Roadmap Label',
        'Only issues carrying this label appear on the public roadmap.',
        'ROADMAP_LABEL',
        'roadmap',
        { rules: 'required|string|max:50' },
      ),
      variable(
        'Roadmap Refresh (s)',
        'Seconds the shared roadmap reading stays fresh (300-86400).',
        'ROADMAP_REFRESH_SECONDS',
        '1200',
        { rules: 'required|integer|min:300|max:86400' },
      ),
      variable(
        'Roadmap GitHub Token',
        'Optional read-only token (public repository access only) that raises the GitHub rate limit for the roadmap and live bot release notes.',
        'ROADMAP_GITHUB_TOKEN',
        '',
        { rules: 'nullable|string|max:255' },
      ),
      variable(
        'Live Bot Release Notes',
        'true serves bot release notes merged to the dashboard repository main on GitHub before the next dashboard release ships them; false serves only the bundled notes.',
        'BOT_CHANGELOG_LIVE',
        'true',
        { rules: 'required|string|in:true,false' },
      ),
      // Optional features, all off by default.
      variable(
        'Solaris Exchange Enabled',
        'Real Solaris deposits, withdrawals and play. Read docs/features/solaris-exchange.md before enabling.',
        'CASINO_SOLARIS_ENABLED',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable('Casino Max Wager', 'Largest single wager in whole Solaris.', 'CASINO_MAX_WAGER', '10000', {
        rules: 'required|integer|min:1|max:1000000000000',
      }),
      variable('Casino Max Payout', 'Largest payout of one round in whole Solaris.', 'CASINO_MAX_PAYOUT', '1000000', {
        rules: 'required|integer|min:1|max:1000000000000',
      }),
      variable(
        'Casino Jackpot Share',
        "Weekly community jackpot: basis points of each round's opening wager added to the pot (100 = 1%). 0 is off.",
        'CASINO_JACKPOT_SHARE_BPS',
        '0',
        { rules: 'required|integer|min:0|max:1000' },
      ),
      variable(
        'Player Bank Enabled',
        'Members store Solaris and items in a dashboard vault. Read docs/features/bank.md before enabling.',
        'BANK_ENABLED',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'Poker Activity Enabled',
        "Play-money Hold'em Discord Activity. Needs the Discord application credentials and the bot token.",
        'POKER_ACTIVITY_ENABLED',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'Season Reputation Objectives',
        'Offer earn-faction-reputation season objectives when the Console confirms factions for the linked character.',
        'SEASON_REPUTATION_OBJECTIVES',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'Advent Calendar',
        'Christmas advent calendar: one free in-game item per door, December 1 to 25, opening at 12 AM Eastern Time.',
        'ADVENT_CALENDAR',
        'true',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'Holiday Theme',
        'Holiday look on the top bar. auto shows Christmas lights from December 1 and the New Year look from December 31 to January 2 (Eastern); on, off, christmas or new-year force it.',
        'HOLIDAY_THEME',
        'auto',
        { rules: 'required|string|in:auto,on,off,christmas,new-year' },
      ),
      variable(
        'Anniversary Date',
        'Your community start date (YYYY-MM-DD). The portal marks each anniversary for two weeks. Leave empty for no anniversary.',
        'ANNIVERSARY_DATE',
        '',
        { rules: 'nullable|string|max:10' },
      ),
      variable(
        'Twitch Channels',
        'Comma-separated Twitch channel names for the Streaming now page. Leave empty to leave it off.',
        'TWITCH_CHANNELS',
        '',
        { rules: 'nullable|string|max:2600' },
      ),
      variable('Twitch Client ID', 'Client ID of your Twitch app.', 'TWITCH_CLIENT_ID', '', {
        rules: 'nullable|string|max:100',
      }),
      variable('Twitch Client Secret', 'Client secret of your Twitch app.', 'TWITCH_CLIENT_SECRET', '', {
        rules: 'nullable|string|max:100',
      }),
      variable(
        'First-visit Tour',
        'Open the dashboard tour once for every member who has not seen it, including members who signed up before it existed. off only stops it opening by itself; the account menu still starts it.',
        'FIRST_VISIT_TOUR',
        'on',
        { rules: 'required|string|in:on,off' },
      ),
      variable(
        'Cache Warm-up',
        'Fill the most used shared readings (Portal world, Service status, leaderboards, roadmap) in the background right after start, so the first visits after an update are fast. off leaves them to the first visitors.',
        'CACHE_WARMUP',
        'on',
        { rules: 'required|string|in:on,off' },
      ),
      variable(
        'Ko-fi Button',
        "Ko-fi's floating Support me button on every page: your Ko-fi page name, or off to remove it.",
        'KOFI_WIDGET',
        'realxkenny',
        { rules: 'required|string|max:64' },
      ),
      variable(
        'Live Map Stream',
        'Follow your own character on the live map from the Console realtime stream. Needs Realtime Data and Players read.',
        'CONSOLE_REALTIME_STREAM',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'Live Chat Enabled',
        'Live game chat through RabbitMQ. When true, the RabbitMQ URL, bridge ID and chat servers are required.',
        'CHAT_ENABLED',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable('RabbitMQ URL', 'amqps:// URL with credentials for live chat.', 'RABBITMQ_URL', '', {
        rules: 'nullable|string|max:2048',
      }),
      variable('Chat Bridge Funcom ID', 'Funcom ID the chat bridge publishes as.', 'CHAT_BRIDGE_FUNCOM_ID', '', {
        rules: 'nullable|string|max:200',
      }),
      variable(
        'Chat Discord Bot Funcom ID',
        'Funcom ID of the Discord bot relay, so its messages show as Discord relays.',
        'CHAT_DISCORD_BOT_FUNCOM_ID',
        '',
        { rules: 'nullable|string|max:200' },
      ),
      variable(
        'Chat Bridge Display Name',
        'Optional in-game display name for the bridge.',
        'CHAT_BRIDGE_DISPLAY_NAME',
        '',
        {
          rules: 'nullable|string|max:80',
        },
      ),
      variable(
        'Chat Servers',
        'JSON list of chat servers, for example [{"id":"hagga-basin","label":"Hagga Basin","map":"HaggaBasin.0"}].',
        'CHAT_SERVERS',
        '',
        { rules: 'nullable|string|max:32768' },
      ),
      variable(
        'Chat Proximity Enabled',
        'Show proximity (nearby) chat under a listen-only Proximity destination. Needs broker permissions for chat.intercept.',
        'CHAT_PROXIMITY_ENABLED',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'Chat Guild Enabled',
        "Show each linked member their own guild's chat (guild and party are one channel in game) and let them write in it. Needs read on chat.intercept and write on chat.guild.*.",
        'CHAT_GUILD_ENABLED',
        'false',
        { rules: 'required|string|in:true,false' },
      ),
      variable(
        'RabbitMQ TLS Enabled',
        'Optional; empty follows the URL scheme (amqps:// uses TLS).',
        'RABBITMQ_TLS_ENABLED',
        '',
        { rules: 'nullable|string|in:true,false' },
      ),
      variable('RabbitMQ TLS Server Name', 'Optional TLS server name override.', 'RABBITMQ_TLS_SERVERNAME', '', {
        rules: 'nullable|string|max:253',
      }),
      variable('RabbitMQ CA (PEM)', 'Optional inline CA certificate PEM.', 'RABBITMQ_TLS_CA', '', {
        rules: 'nullable|string|max:262144',
      }),
      variable(
        'RabbitMQ Client Certificate (PEM)',
        'Optional inline client certificate PEM.',
        'RABBITMQ_TLS_CERT',
        '',
        {
          rules: 'nullable|string|max:262144',
        },
      ),
      variable('RabbitMQ Client Key (PEM)', 'Optional inline client private key PEM.', 'RABBITMQ_TLS_KEY', '', {
        rules: 'nullable|string|max:65536',
      }),
      variable(
        'RabbitMQ CA Path',
        'Optional CA file path, relative to /home/container or absolute. Updates never move or change this file.',
        'RABBITMQ_TLS_CA_PATH',
        '',
        { rules: 'nullable|string|max:4096' },
      ),
      variable(
        'RabbitMQ Client Certificate Path',
        'Optional client certificate file path.',
        'RABBITMQ_TLS_CERT_PATH',
        '',
        {
          rules: 'nullable|string|max:4096',
        },
      ),
      variable('RabbitMQ Client Key Path', 'Optional client private key file path.', 'RABBITMQ_TLS_KEY_PATH', '', {
        rules: 'nullable|string|max:4096',
      }),
      variable(
        'RabbitMQ CA File (legacy)',
        'Legacy CA path fallback; prefer RABBITMQ_TLS_CA_PATH.',
        'RABBITMQ_CA_FILE',
        '',
        {
          rules: 'nullable|string|max:4096',
        },
      ),
      variable(
        'RabbitMQ Verify TLS',
        'Certificate verification cannot be disabled. Fixed at true.',
        'RABBITMQ_TLS_REJECT_UNAUTHORIZED',
        'true',
        { user_editable: false, rules: 'required|string|in:true' },
      ),
      variable(
        'Chat Bridge Queue (legacy)',
        'Legacy setting; receive queues are broker-generated.',
        'CHAT_BRIDGE_QUEUE',
        'arrakis.dashboard.chat.v1',
        {
          rules: 'required|string|max:128',
        },
      ),
      variable(
        'Chat Bridge Prefetch',
        'Unacknowledged chat messages per bridge (1-100).',
        'CHAT_BRIDGE_PREFETCH',
        '20',
        {
          rules: 'required|integer|min:1|max:100',
        },
      ),
      variable(
        'Chat Bridge Health Host',
        'Loopback address of the bridge health endpoint.',
        'CHAT_BRIDGE_HEALTH_HOST',
        '127.0.0.1',
        {
          rules: 'required|string|max:253',
        },
      ),
      variable('Chat Bridge Health Port', 'Port of the bridge health endpoint.', 'CHAT_BRIDGE_HEALTH_PORT', '2010', {
        rules: 'required|integer|min:1|max:65535',
      }),
      variable(
        'Chat History Messages',
        'Most chat messages kept in Redis (50-100000).',
        'CHAT_HISTORY_MAX_MESSAGES',
        '10000',
        {
          rules: 'required|integer|min:50|max:100000',
        },
      ),
      variable('Chat History Days', 'Days chat history is kept (1-90).', 'CHAT_HISTORY_RETENTION_DAYS', '7', {
        rules: 'required|integer|min:1|max:90',
      }),
      variable('Chat Message Max Characters', 'Longest chat message (100-1800).', 'CHAT_MESSAGE_MAX_CHARS', '1000', {
        rules: 'required|integer|min:100|max:1800',
      }),
      variable('Chat Send Limit', 'Messages one member may send per window.', 'CHAT_SEND_RATE_LIMIT', '10', {
        rules: 'required|integer|min:1|max:1000',
      }),
      variable('Chat Server Send Limit', 'Messages per chat server per window.', 'CHAT_SERVER_SEND_RATE_LIMIT', '60', {
        rules: 'required|integer|min:1|max:10000',
      }),
      variable(
        'Chat Send Window (s)',
        'Length of the chat rate-limit window in seconds.',
        'CHAT_SEND_RATE_WINDOW_SECONDS',
        '10',
        {
          rules: 'required|integer|min:1|max:300',
        },
      ),
      // Automatic updates (see docs/deployment/automatic-updates.md).
      ...UPDATE_VARIABLES,
    ],
  };
}

async function writeEgg(path) {
  if (!path) throw new Error('Usage: node scripts/deployment/build-pterodactyl-egg.mjs <output.json>');
  await writeFile(path, `${JSON.stringify(createPterodactylEgg(), null, 2)}\n`, 'utf8');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeEgg(process.argv[2]).catch((error) => {
    console.error(error instanceof Error ? error.message : 'Unable to generate the Pterodactyl egg.');
    process.exitCode = 1;
  });
}

export function createPterodactylEgg() {
  const egg = buildEgg();
  // Every setting is viewable and editable in the server's Startup tab, credentials included, so the server owner can
  // manage the whole configuration from the panel. Anyone with Startup access to the server can read them.
  egg.variables = egg.variables.map((entry) => ({ ...entry, user_viewable: true, user_editable: true }));
  return egg;
}
