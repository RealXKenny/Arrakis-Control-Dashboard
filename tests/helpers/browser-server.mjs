import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { createHash } from 'node:crypto';
import { casinoReply } from './casino-redis.mjs';
import { adventReply } from './advent-redis.mjs';
import { discordDmsReply } from './discord-dms-redis.mjs';
import { bankReply } from './bank-redis.mjs';
import { eventsReply } from './events-redis.mjs';
import { assistanceReply } from './assistance-redis.mjs';
import { moderationReply } from './moderation-redis.mjs';
import { noticeboardReply } from './guild-noticeboard-redis.mjs';
import { operationsReply } from './guild-operations-redis.mjs';
import { logisticsReply } from './guild-logistics-redis.mjs';
import { resourcesReply } from './guild-resources-redis.mjs';
import { baseDirectoryReply } from './guild-base-directory-redis.mjs';
import { onboardingReply } from './guild-onboarding-redis.mjs';
import { projectsReply } from './guild-projects-redis.mjs';
import { itemPinsReply } from './item-pins-redis.mjs';
import { mapPinsReply } from './map-pins-redis.mjs';
import { equipmentReply } from './equipment-redis.mjs';
import { expeditionsReply } from './expeditions-redis.mjs';
import { baseUpkeepReply } from './base-upkeep-redis.mjs';
import { marketPlannerReply } from './market-planner-redis.mjs';
import { pollsReply } from './guild-polls-redis.mjs';
import { createSeasonFixture } from './seasons-redis.mjs';
import { createPortalLayoutFixture } from './portal-layout-redis.mjs';
import { createNotificationPreferencesFixture } from './notification-preferences-redis.mjs';
import { createPersonalTasksFixture } from './personal-tasks-redis.mjs';
import { createProgressionFixture } from './progression-redis.mjs';
import { createActivityViewsFixture } from './activity-views-redis.mjs';
import { createPrivacyFixture } from './privacy-redis.mjs';
import { createRedisFixture } from './redis-resp.mjs';
import { startFakeConsole } from './fake-console.mjs';
import { startBrowserTls } from './browser-tls.mjs';

const useTls = process.argv.includes('--tls');
// --front-tls (BROWSER_TLS=1, see browser-origin.ts) puts an HTTPS front on 3444 in front of this server's port.
const frontTls = process.argv.includes('--front-tls');
const port = useTls ? 3102 : 3100;

// Isolated browser fixture only; never used by the production runtime.
const sessionKey = (id) => `arrakis:session:${createHash('sha256').update(id).digest('hex')}`;
// Per-test members: browser-user-1 … browser-user-5000, each with its own Discord ID (see fake-console-client.ts).
const poolSlots = new Map();
for (let slot = 1; slot <= 5000; slot++) poolSlots.set(sessionKey(`browser-user-${slot}`), slot);
const poolDiscordId = (slot) => `90000000000${String(slot).padStart(7, '0')}`;
// One published recruitment listing. Its stored name is deliberately wrong: the dashboard must show the Console's name.
const listing = {
  guildName: 'Impostor Guild Name',
  requirements: 'Be active in the Deep Desert.',
  contact: 'Discord: crimson#0001',
  published: true,
  applicationQuestions: [
    { id: '7b1f5a56-8c9d-4a4e-9b0d-1f3a2c4d5e6f', label: 'Why do you want to join?', required: true },
  ],
};
const seasonReply = createSeasonFixture();
const portalLayoutReply = createPortalLayoutFixture();
const notificationReply = createNotificationPreferencesFixture();
const personalTasksReply = createPersonalTasksFixture();
const progressionReply = createProgressionFixture();
const activityViewsReply = createActivityViewsFixture();
const privacyReply = createPrivacyFixture();
const healthObservations = [
  { at: Date.now() - 120000, state: 'outage', services: [{ name: 'Survival_1', status: 'STOPPED' }] },
  { at: Date.now() - 60000, state: 'healthy', services: [{ name: 'Survival_1', status: 'READY' }] },
];
// Account display settings (#174, #175): one hash, field = Discord user ID.
const displaySettings = new Map();
// Shared Unwrapped links (`arrakis:{wrapped}:…`): plain documents with SET, GET and DEL.
const sharedYears = new Map();
// Demo Mode (`npm run demo`) adds made-up records of its own; browser tests never set it.
const demo = process.env.DEMO_MODE === 'true' ? await import('../../scripts/demo/sample-store.mjs') : null;
const storage = createRedisFixture(([operation, key, ...args]) => {
  const sample = demo?.demoReply(operation, String(key), args);
  if (sample) return sample.value;
  if (String(key).startsWith('arrakis:{wrapped}:')) {
    const command = operation.toUpperCase();
    if (command === 'SET') return (sharedYears.set(key, String(args[0])), 'OK');
    if (command === 'DEL') return Number(sharedYears.delete(key));
    if (command === 'GET') return sharedYears.get(key) ?? null;
  }
  if (key === 'arrakis:display:v1') {
    if (operation.toUpperCase() === 'HSET') {
      displaySettings.set(String(args[0]), String(args[1]));
      return 1;
    }
    if (operation.toUpperCase() === 'HGET') return displaySettings.get(String(args[0])) ?? null;
  }
  if (operation.toUpperCase() === 'ZREVRANGEBYSCORE' && key.startsWith('arrakis:monitoring:health:'))
    return healthObservations.toReversed().map((value) => JSON.stringify(value));
  if (operation.toUpperCase() === 'ZREVRANGEBYSCORE' && key.startsWith('arrakis:population:')) {
    const now = Date.now() - 60000;
    return [JSON.stringify({ at: now, online: 0 }), JSON.stringify({ at: now - 2 * 3600000, online: 4 })];
  }
  const seasons = seasonReply(operation, key, args);
  if (seasons !== undefined) return seasons.value;
  const bank = bankReply(operation, key, args);
  if (bank !== undefined) return bank.value;
  const activities = activityViewsReply(operation, key, args);
  if (activities !== undefined) return activities.value;
  // Redis EVAL includes the key count; this feature uses three same-slot keys for atomic link rotation.
  const privacy = privacyReply(operation, key, args.slice(1));
  if (privacy !== undefined) return privacy.value;
  const progression = progressionReply(operation, key, args);
  if (progression !== undefined) return progression.value;
  const tasks = personalTasksReply(operation, key, args);
  if (tasks !== undefined) return tasks.value;
  const notification = notificationReply(operation, key, args);
  if (notification !== undefined) return notification.value;
  const portalLayout = portalLayoutReply(operation, key, args);
  if (portalLayout !== undefined) return portalLayout.value;
  const mapPins = mapPinsReply(operation, key, args);
  if (mapPins !== undefined) return mapPins.value;
  const itemPins = itemPinsReply(operation, key, args);
  if (itemPins !== undefined) return itemPins.value;
  const equipment = equipmentReply(operation, key, args);
  if (equipment !== undefined) return equipment.value;
  const expeditions = expeditionsReply(operation, key, args);
  if (expeditions !== undefined) return expeditions.value;
  const upkeep = baseUpkeepReply(operation, key, args);
  if (upkeep !== undefined) return upkeep.value;
  const marketPlanner = marketPlannerReply(operation, key, args);
  if (marketPlanner !== undefined) return marketPlanner.value;
  const polls = pollsReply(operation, key, args);
  if (polls !== undefined) return polls.value;
  const onboarding = onboardingReply(operation, key, args);
  if (onboarding !== undefined) return onboarding.value;
  const directory = baseDirectoryReply(operation, key, args);
  if (directory !== undefined) return directory.value;
  const projects = projectsReply(operation, key, args);
  if (projects !== undefined) return projects.value;
  const resources = resourcesReply(operation, key, args);
  if (resources !== undefined) return resources.value;
  const operations = operationsReply(operation, key, args);
  if (operations !== undefined) return operations.value;
  const logistics = logisticsReply(operation, key, args);
  if (logistics !== undefined) return logistics.value;
  const noticeboard = noticeboardReply(operation, key, args);
  if (noticeboard !== undefined) return noticeboard.value;
  const events = eventsReply(operation, key, args);
  if (events !== undefined) return events.value;
  const assistance = assistanceReply(operation, key, args);
  if (assistance !== undefined) return assistance.value;
  const moderation = moderationReply(operation, key, args);
  if (moderation !== undefined) return moderation.value;
  const advent = adventReply(operation, key, args);
  if (advent !== undefined) return advent.value;
  const discordDms = discordDmsReply(operation, key, args);
  if (discordDms !== undefined) return discordDms.value;
  const casino = casinoReply(operation, key, args);
  if (casino !== undefined) return casino.value;
  // Site settings (#168): large bank trades from 5,000 Solaris need a second confirmation. Smaller trades in the bank
  // tests stay below it, so only the large-trade test sees the extra step.
  if (operation.toUpperCase() === 'GET' && key === 'arrakis:{staff}:v1:settings')
    return JSON.stringify({ largeTradeSolaris: '5000' });
  if (operation.toUpperCase() === 'GET' && key === 'arrakis:guild-boards:view') return JSON.stringify(guildBoards());
  if (operation.toUpperCase() === 'GET' && key === 'arrakis:race-history:v1:pvp') return JSON.stringify(pvpHistory());
  if (operation.toUpperCase() === 'ZRANGE' && key === 'arrakis:{guilds}:requirements-index') return ['guild:2'];
  if (operation.toUpperCase() === 'GET' && key === 'arrakis:{guilds}:requirements:2') return JSON.stringify(listing);
  if (operation.toUpperCase() === 'EVAL') {
    if (args.includes('arrakis:{avatars}:v1:images'))
      return key.includes("redis.call('HGET'")
        ? 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII='
        : 1;
    return [1, 60000];
  }
  if (operation.toUpperCase() === 'GET') {
    const second = key === sessionKey('browser-second-session');
    const member = key === sessionKey('browser-member-session');
    const slot = poolSlots.get(key);
    return second || member || slot
      ? JSON.stringify({
          user: {
            id: second ? '456084885220884480' : slot ? poolDiscordId(slot) : '123456789000000000',
            username: second ? 'Second test member' : slot ? `Pool member ${slot}` : 'Test member',
            ...(member ? { avatar: '0123456789abcdef0123456789abcdef' } : {}),
            ...(member ? { guild_nickname: 'Server Alias' } : {}),
          },
          guildId: 'browser-test-guild',
          roleIds: ['browser-test-role'],
          authenticatedAt: Date.now(),
          expiresAt: Date.now() + 3600000,
          verifiedAt: Date.now(),
        })
      : null;
  }
  return 'OK';
});
/** The PvP race's past-weeks archive (#117): two closed weeks, two and three weeks back. */
function pvpHistory() {
  const now = Date.now();
  const day = new Date(now).getUTCDay();
  const today = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate());
  const monday = today - ((day + 6) % 7) * 86_400_000;
  const week = (back, top, prizes) => {
    const startsAt = monday - back * 7 * 86_400_000;
    const weekId = new Date(startsAt).toISOString().slice(0, 10);
    return [weekId, { weekId, startsAt, endsAt: startsAt + 7 * 86_400_000, entrants: top.length, top, prizes }];
  };
  return {
    v: 1,
    weeks: Object.fromEntries([
      week(
        2,
        [
          { rank: 1, name: 'Feyd Rautha', score: '14' },
          { rank: 2, name: 'Glossu Rabban', score: '9' },
        ],
        [
          { place: 1, name: 'Feyd Rautha', amount: '50000', payment: 'paid' },
          { place: 2, name: 'Glossu Rabban', amount: '20000', payment: 'waiting' },
        ],
      ),
      week(3, [{ rank: 1, name: 'Duncan Idaho', score: '6' }], []),
    ]),
  };
}

/** The guild leaderboards record (#149) as the `guild-leaderboards` worker stores it, for the current week. */
function guildBoards() {
  const now = Date.now();
  const day = new Date(now).getUTCDay();
  const monday = new Date(now - ((day + 6) % 7) * 86_400_000).toISOString().slice(0, 10);
  const row = (rank, guildId, guild, score, solaris, playtime, kills, dungeons, members) => ({
    rank,
    guildId,
    guild,
    score,
    solaris,
    playtime,
    kills,
    dungeons,
    members,
  });
  return {
    updatedAt: now - 120_000,
    rosterReady: true,
    weekly: {
      weekId: monday,
      rows: [
        row(1, '2', 'Crimson Skies', 87.5, '1250000', 36_000, 12, 3, 4),
        row(2, '7', 'Sand Riders', 40, '400000', 7_200, 2, 4, 2),
      ],
      guilds: 2,
    },
    all: {
      weekId: null,
      rows: [
        row(1, '7', 'Sand Riders', 92, '98000000', 720_000, 300, 40, 9),
        row(2, '2', 'Crimson Skies', 70.4, '61000000', 500_000, 280, 31, 6),
      ],
      guilds: 2,
    },
  };
}

storage.server.listen(0, '127.0.0.1');
await once(storage.server, 'listening');
// The server renders from this fake Console and adapter; tests shape it through /__fixture/* (fake-console-client.ts).
const fakeConsole = startFakeConsole(useTls ? 3103 : 3101);
await fakeConsole.listen();
const require = createRequire(import.meta.url);
const child = spawn(
  process.execPath,
  [require.resolve('next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', String(port)],
  {
    windowsHide: true,
    stdio: 'inherit',
    env: {
      ...process.env,
      DISCORD_BOT_TOKEN: '',
      COMMUNITY_EVENTS_CHANNEL_ID: '',
      REDIS_URL: `redis://127.0.0.1:${storage.server.address().port}/0`,
      DUNE_API_URL: fakeConsole.url,
      REDIS_CLUSTER_NODES: '',
      RABBITMQ_CA_FILE: '',
      RABBITMQ_TLS_CA: '',
      RABBITMQ_TLS_CERT: '',
      RABBITMQ_TLS_KEY: '',
      RABBITMQ_TLS_CA_PATH: '',
      RABBITMQ_TLS_CERT_PATH: '',
      RABBITMQ_TLS_KEY_PATH: '',
      RABBITMQ_TLS_ENABLED: 'true',
      RABBITMQ_TLS_REJECT_UNAUTHORIZED: 'true',
      RABBITMQ_TLS_SERVERNAME: '',
    },
  },
);
const tls = useTls ? startBrowserTls(port) : frontTls ? startBrowserTls(port, 3444) : null;
const stop = () => child.kill();
process.once('SIGTERM', stop);
process.once('SIGINT', stop);
child.once('error', async () => {
  tls?.close();
  process.exitCode = 1;
  await storage.close();
  await fakeConsole.close();
});
child.once('exit', async (code) => {
  tls?.close();
  process.exitCode = code ?? 1;
  await storage.close();
  await fakeConsole.close();
});
