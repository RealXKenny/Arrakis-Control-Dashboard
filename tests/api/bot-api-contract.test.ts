import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { responseMock } from '../helpers/response';
import {
  BOT_API_FIXTURES,
  botApiContract,
  botApiContractFiles,
  botApiExample,
  withoutEnvelope,
  type BotApiExample,
} from '../helpers/bot-api-contract';
import { payFromBank } from '../../src/features/bank/server/payment-service';
import communityXpRoute from '../../src/pages/api/v1/bot/community-xp';
import { readCommunityXp } from '../../src/features/bot/server/community-xp-store';
import bankRoute from '../../src/pages/api/v1/bot/bank';
import marketReportRoute from '../../src/pages/api/v1/bot/market-report';
import { marketReport } from '../../src/features/market/server/daily-report';
import guildWarsReportRoute from '../../src/pages/api/v1/bot/guild-wars-report';
import { loadGuildWarWeek, warRivalries } from '../../src/features/guild-wars/server/war';
import duelRoute from '../../src/pages/api/v1/bot/duel';
import { duelFor } from '../../src/features/bank/server/duel-service';
import bountiesRoute from '../../src/pages/api/v1/bot/bounties';
import achievementsRoute from '../../src/pages/api/v1/bot/achievements';
import { reportDiscordAchievements } from '../../src/features/achievements/server/service';
import basesRoute from '../../src/pages/api/v1/bot/bases';
import baseBackupsRoute from '../../src/pages/api/v1/bot/base-backups';
import whereamiRoute from '../../src/pages/api/v1/bot/whereami';
import languageRoute from '../../src/pages/api/v1/bot/language';
import languagesRoute from '../../src/pages/api/v1/bot/languages';
import pollsRoute from '../../src/pages/api/v1/bot/polls';
import { saveCommunityPoll } from '../../src/features/events/server/community-polls-store';
import { getDuneClient } from '../../src/server/integrations/dune';
import { importBaseBackup, limitImports } from '../../src/features/base-backups/server/http';
import rsvpRoute from '../../src/pages/api/v1/bot/events/rsvp';
import attendanceRoute from '../../src/pages/api/v1/bot/events/attendance';
import checkInRoute from '../../src/pages/api/v1/bot/events/check-in';
import checkInsRoute from '../../src/pages/api/v1/bot/events/check-ins';
import eventResultsRoute from '../../src/pages/api/v1/bot/events/results';
import { resultsFeed } from '../../src/features/events/server/results-store';
import factionsRoute from '../../src/pages/api/v1/bot/factions';
import spiceRoute from '../../src/pages/api/v1/bot/spice';
import populationRoute from '../../src/pages/api/v1/bot/population';
import donationsRoute from '../../src/pages/api/v1/bot/donations';
import bountyClaimsRoute from '../../src/pages/api/v1/bot/bounty-claims';
import { bountyClaimFeed } from '../../src/features/bounties/server/claims';
import { donationFeed } from '../../src/features/support/server/kofi-donations';
import hallOfFameRoute from '../../src/pages/api/v1/bot/hall-of-fame';
import heartbeatRoute from '../../src/pages/api/v1/bot/heartbeat';
import ticketDeskRoute from '../../src/pages/api/v1/bot/tickets';
import ticketTranscriptsRoute from '../../src/pages/api/v1/bot/ticket-transcripts';
import { getRedisClient } from '../../src/lib/redis/client';
import controlRoute from '../../src/pages/api/v1/bot/control';
import guildRoute from '../../src/pages/api/v1/bot/guild';
import {
  finishBotActions,
  handOutBotActions,
  readBotSettings,
  readBotSwitches,
  saveBotControlReport,
  saveBotGuild,
} from '../../src/features/bot/server/control-store';
import databaseRoute from '../../src/pages/api/v1/bot/database';
import { exchangeWithBot } from '../../src/features/database/server/postgres-queue';
import moderationRoute from '../../src/pages/api/v1/bot/moderation-events';
import playerReportsRoute from '../../src/pages/api/v1/bot/player-reports';
import { recordAudit } from '../../src/lib/security/audit';
import remindersRoute from '../../src/pages/api/v1/bot/reminders';
import serverConfigRoute from '../../src/pages/api/v1/bot/server-config';
import rulesRoute from '../../src/pages/api/v1/bot/rules';
import { readRuleBook } from '../../src/features/rule-book/server/store';
import staffRolesRoute from '../../src/pages/api/v1/bot/staff-roles';
import statsRoute from '../../src/pages/api/v1/bot/stats';
import weeklyRoute from '../../src/pages/api/v1/bot/weekly-leaderboards';
import jobsRoute from '../../src/pages/api/v1/bot/jobs';
import gameAchievementsRoute from '../../src/pages/api/v1/bot/game-achievements';
import unwrappedRoute from '../../src/pages/api/v1/bot/unwrapped';
import clubsRoute from '../../src/pages/api/v1/bot/clubs';
import { runTool } from '../../src/features/clubs/server/store';
import awardsRoute from '../../src/pages/api/v1/bot/awards';
import { changeBoard, readBoard } from '../../src/features/community/server/store';
import { changeJobs, readJobs } from '../../src/features/jobs/server/store';
import upkeepAlertsRoute from '../../src/pages/api/v1/bot/upkeep-alerts';
import marketHistoryRoute from '../../src/pages/api/v1/bot/market-history';
import dmSettingsRoute from '../../src/pages/api/v1/bot/dm-settings';
import bankTradesRoute from '../../src/pages/api/v1/bot/bank-trades';
import streaksRoute from '../../src/pages/api/v1/bot/streaks';
import seasonRoute from '../../src/pages/api/v1/bot/season';
import { readSeasonPassSummary } from '../../src/features/seasons/server/pass-summary';
import guildOverviewRoute from '../../src/pages/api/v1/bot/guild-overview';
import marketWatchRoute from '../../src/pages/api/v1/bot/market-watch';
import { readPlanner, savePlanner } from '../../src/features/market/server/planner-store';
import type { Watch } from '../../src/features/market/planner';
import { guildOverviewFor } from '../../src/features/guilds/server/overview';
import { streakCharacterIds, streakPersonalView } from '../../src/features/login-streaks/server/http';
import { claimStreakRewards } from '../../src/features/login-streaks/server/rewards';
import {
  acceptTradeAs,
  answerTradeAs,
  cancelTradeAs,
  listTradesAs,
  previewTradeAs,
  proposeTradeAs,
  publicTrade,
} from '../../src/features/bank/server/trade-service';
import { readDmSettings, saveDmSettings, snoozeDmKind } from '../../src/features/inbox/server/discord-dms-store';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { AppError } from '../../src/lib/errors';
import { loadBankFor, loadBankHistoryFor, startMemberBankTransfer } from '../../src/features/bank/server/service';
import { readRestriction } from '../../src/features/staff/server/store';
import {
  cancelBountyFor,
  claimAllBountiesFor,
  loadActiveBountyList,
  loadBountyBoard,
  postBountyFor,
  searchBountyTargets,
} from '../../src/features/bounties/server/service';
import { bountyNoticeFeed } from '../../src/features/bounties/server/notices';
import { getLinkedPlayer } from '../../src/features/player/server/linked-player';
import { analyzeWater } from '../../src/features/upkeep/care';
import { readUpkeep } from '../../src/features/upkeep/server/store';
import {
  readUpkeepSnapshot,
  snapshotIsCurrent,
  upkeepAlertFeed,
  saveUpkeepSnapshot,
  setDiscordUpkeepAlerts,
} from '../../src/features/upkeep/server/watch';
import { readWaterSamples } from '../../src/features/upkeep/server/water-samples';
import { firstCommunityEvent } from '../../src/features/events/contracts';
import { listCommunityEvents } from '../../src/features/events/server/store';
import { readEventRegistration, mutateEventRegistration } from '../../src/features/events/server/registrations-store';
import { markAttendance, payoutNoticeFeed, readAttendance } from '../../src/features/events/server/attendance-store';
import { discordMemberStaffLevel } from '../../src/features/staff/server/levels';
import { readFactionSplit } from '../../src/features/factions/server/split';
import { readWorld } from '../../src/features/portal/server/world';
import { readPopulationHistory } from '../../src/features/portal/server/population';
import { readHallOfFame } from '../../src/features/hall-of-fame/server/hall-of-fame';
import { saveBotHeartbeat } from '../../src/features/server-status/server/bot-heartbeat';
import { saveDiscordActions } from '../../src/features/staff/server/member-directory';
import { lastDoorReminderFeed } from '../../src/features/advent/server/last-door';
import { reminderFeed } from '../../src/features/guilds/server/discord-reminders';
import { enrollMarketAlerts, marketAlertFeed } from '../../src/features/market/server/alert-watch';
import { lookupMarketHistory, searchMarket } from '../../src/features/market/server/history-lookup';
import {
  listAccountLocales,
  loadAccountLocale,
  readAccountLocales,
  saveAccountLocale,
} from '../../src/features/language/server/locale';
import { loadServerConfig } from '../../src/features/server-config/server/load-server-config';
import { saveBotStats } from '../../src/features/bot/server/bot-stats-store';
import { weeklyView } from '../../src/features/solaris/server/http';
import { dungeonWeeklyView } from '../../src/features/dungeons/server/http';
import { raceWeeklyView } from '../../src/features/weekly-races/server/http';
import { guildWarsView } from '../../src/features/guild-wars/server/war';
import { weeklyEconomyView } from '../../src/features/bank/server/weekly-economy';

/**
 * Producer side of the bot API contract: each route, given what its feature returns, answers exactly the shared
 * example in `tests/fixtures/bot-api/`, and accepts the bot's example requests. The bot's tests parse the same files.
 */

const TOKEN = 'independent-bot-credential-32-characters';
const NOW = Date.parse('2026-12-08T20:00:00.000Z');

vi.mock('../../src/features/jobs/server/store', () => ({ readJobs: vi.fn(), changeJobs: vi.fn() }));
vi.mock('../../src/features/clubs/server/store', () => ({
  isToolName: (value: string) => ['builds', 'clips', 'loans', 'tournaments'].includes(value),
  runTool: vi.fn(),
}));
vi.mock('../../src/features/community/server/store', () => ({ readBoard: vi.fn(), changeBoard: vi.fn() }));
vi.mock('../../src/config/env', () => ({
  getServerEnv: () => ({
    NODE_ENV: 'test',
    LOG_LEVEL: 'FATAL',
    BOT_API_TOKEN: 'independent-bot-credential-32-characters',
    APP_URL: 'https://dashboard.example.com',
    DISCORD_GUILD_ID: '200000000000000001',
    OWNER_DISCORD_USER_IDS: '100000000000000001',
    OWNER_DISCORD_ROLE_IDS: '300000000000000001',
    ADMINISTRATOR_DISCORD_ROLE_IDS: '300000000000000002,300000000000000003',
    MODERATOR_DISCORD_ROLE_IDS: '300000000000000004, 300000000000000005',
    BANK_ENABLED: true,
    DUNE_API_URL: 'https://console.example.com',
    COMMUNITY_EVENTS_CHANNEL_ID: '400000000000000001',
  }),
}));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: vi.fn() }));
// ticket-transcripts (#78): Redis is the only storage; the other routes here mock their features above it.
vi.mock('../../src/lib/redis/client', () => ({ getRedisClient: vi.fn(() => null) }));
// bases
vi.mock('../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: vi.fn() }));
vi.mock('../../src/features/player/server/handler', () => ({ loadPlayerBases: vi.fn() }));
vi.mock('../../src/features/upkeep/care', async (original) => ({
  ...(await original<typeof import('../../src/features/upkeep/care')>()),
  analyzeWater: vi.fn(),
}));
vi.mock('../../src/features/upkeep/server/store', () => ({ readUpkeep: vi.fn() }));
vi.mock('../../src/features/upkeep/server/watch', () => ({
  readUpkeepSnapshot: vi.fn(),
  saveUpkeepSnapshot: vi.fn(),
  snapshotIsCurrent: vi.fn(),
  upkeepAlertFeed: vi.fn(),
  readUpkeepAlerts: vi.fn(),
  setDiscordUpkeepAlerts: vi.fn(),
}));
vi.mock('../../src/features/upkeep/server/water-samples', () => ({
  readWaterSamples: vi.fn(),
  recordWaterSample: vi.fn(),
}));
// whereami (#113): the two Console reads go through one stand-in client.
const duneRequest = vi.hoisted(() => vi.fn());
vi.mock('../../src/server/integrations/dune', () => ({ getDuneClient: vi.fn(() => ({ request: duneRequest })) }));
// base-backups
vi.mock('../../src/features/base-backups/server/http', () => ({
  importBaseBackup: vi.fn(),
  limitImports: vi.fn(async () => undefined),
}));
// achievements
vi.mock('../../src/features/achievements/server/service', () => ({ reportDiscordAchievements: vi.fn() }));
// bank
vi.mock('../../src/features/bank/server/service', () => ({
  loadBankFor: vi.fn(),
  loadBankHistoryFor: vi.fn(),
  startMemberBankTransfer: vi.fn(),
}));
vi.mock('../../src/features/bot/server/community-xp-store', () => ({ readCommunityXp: vi.fn() }));
vi.mock('../../src/features/bank/server/payment-service', () => ({ payFromBank: vi.fn() }));
vi.mock('../../src/features/bank/server/duel-service', () => ({ duelFor: vi.fn() }));
vi.mock('../../src/features/bank/server/trade-service', () => ({
  listTradesAs: vi.fn(),
  previewTradeAs: vi.fn(),
  proposeTradeAs: vi.fn(),
  answerTradeAs: vi.fn(),
  acceptTradeAs: vi.fn(),
  cancelTradeAs: vi.fn(),
  publicTrade: vi.fn(),
}));
// bounties
vi.mock('../../src/features/bounties/server/service', () => ({
  loadActiveBountyList: vi.fn(),
  loadBountyBoard: vi.fn(),
  searchBountyTargets: vi.fn(),
  postBountyFor: vi.fn(),
  cancelBountyFor: vi.fn(),
  claimAllBountiesFor: vi.fn(),
}));
vi.mock('../../src/features/bounties/server/notices', () => ({ bountyNoticeFeed: vi.fn(async () => []) }));
vi.mock('../../src/features/staff/server/store', async (original) => ({
  ...(await original<typeof import('../../src/features/staff/server/store')>()),
  readRestriction: vi.fn(async () => null),
}));
// events/rsvp
vi.mock('../../src/features/events/server/store', () => ({ listCommunityEvents: vi.fn() }));
vi.mock('../../src/features/events/server/announce', () => ({ syncCommunityEvent: vi.fn(async () => undefined) }));
vi.mock('../../src/features/events/server/registrations-store', () => ({
  readEventRegistration: vi.fn(),
  mutateEventRegistration: vi.fn(),
}));
// events/attendance
vi.mock('../../src/features/events/server/attendance-store', () => ({
  markAttendance: vi.fn(),
  readAttendance: vi.fn(),
  payoutNoticeFeed: vi.fn(async () => []),
}));
vi.mock('../../src/features/staff/server/levels', async (original) => ({
  ...(await original<typeof import('../../src/features/staff/server/levels')>()),
  discordMemberStaffLevel: vi.fn(),
}));
// feeds
vi.mock('../../src/features/factions/server/split', () => ({ readFactionSplit: vi.fn() }));
vi.mock('../../src/features/hall-of-fame/server/hall-of-fame', () => ({ readHallOfFame: vi.fn() }));
vi.mock('../../src/features/server-status/server/bot-heartbeat', async (original) => ({
  ...(await original<typeof import('../../src/features/server-status/server/bot-heartbeat')>()),
  saveBotHeartbeat: vi.fn(),
}));
vi.mock('../../src/features/bot/server/control-store', async (original) => ({
  ...(await original<typeof import('../../src/features/bot/server/control-store')>()),
  readBotSwitches: vi.fn(),
  readBotSettings: vi.fn(),
  saveBotControlReport: vi.fn(),
  finishBotActions: vi.fn(),
  handOutBotActions: vi.fn(),
  saveBotGuild: vi.fn(),
}));
vi.mock('../../src/features/database/server/postgres-queue', async (original) => ({
  ...(await original<typeof import('../../src/features/database/server/postgres-queue')>()),
  exchangeWithBot: vi.fn(),
}));
vi.mock('../../src/features/staff/server/member-directory', () => ({
  saveDiscordActions: vi.fn(),
  rememberMember: vi.fn(async () => undefined),
}));
vi.mock('../../src/features/guilds/server/discord-reminders', () => ({
  reminderFeed: vi.fn(),
  REMINDER_WINDOW_MS: 900_000,
  ANNOUNCE_WINDOW_MS: 7_200_000,
}));
vi.mock('../../src/features/market/server/alert-watch', () => ({
  marketAlertFeed: vi.fn(),
  enrollMarketAlerts: vi.fn(async () => undefined),
  readMarketAlertDm: vi.fn(async () => true),
}));
vi.mock('../../src/features/market/server/planner-store', () => ({ readPlanner: vi.fn(), savePlanner: vi.fn() }));
vi.mock('../../src/features/advent/server/last-door', () => ({ lastDoorReminderFeed: vi.fn() }));
// market-report (#124): the maths is covered by tests/unit/market/daily-report.test.ts.
vi.mock('../../src/features/market/server/daily-report', () => ({ marketReport: vi.fn() }));
// guild-wars-report (#119): the week maths is covered by the guild wars unit tests.
// market-history
vi.mock('../../src/features/market/server/history-lookup', () => ({
  lookupMarketHistory: vi.fn(),
  searchMarket: vi.fn(),
}));
vi.mock('../../src/features/language/server/locale', () => ({
  readAccountLocales: vi.fn(),
  // language (#115): the account language store is covered by tests/unit/i18n/account-locale.test.ts.
  loadAccountLocale: vi.fn(),
  saveAccountLocale: vi.fn(),
  listAccountLocales: vi.fn(),
}));
// polls (#104): the store is covered by tests/unit/events/community-polls.test.ts.
vi.mock('../../src/features/events/server/community-polls-store', () => ({ saveCommunityPoll: vi.fn() }));
vi.mock('../../src/features/inbox/server/discord-dms-store', () => ({
  readDmSettings: vi.fn(),
  saveDmSettings: vi.fn(),
  snoozeDmKind: vi.fn(),
  // The feed filter is covered by its own unit test; here every recipient keeps every DM.
  applyDmSettings: vi.fn(async (items: unknown[]) => ({ items, held: false })),
}));
// The digest router (#114) is covered by its own tests; here it adds the example digest to the feed.
const digestExample = vi.hoisted(() => ({ items: [] as unknown[] }));
vi.mock('../../src/features/inbox/server/dm-digest', () => ({
  routeDigests: vi.fn(async (items: unknown[]) => ({ items: [...items, ...digestExample.items], held: false })),
}));
// The quiet-hours router (#131) is covered by tests/unit/inbox/dm-quiet.test.ts; here it passes the feed through.
vi.mock('../../src/features/inbox/server/dm-quiet', () => ({
  routeQuietHours: vi.fn(async (items: unknown[]) => ({ items, held: false })),
}));
vi.mock('../../src/features/server-config/server/load-server-config', () => ({ loadServerConfig: vi.fn() }));
vi.mock('../../src/features/rule-book/server/store', () => ({ readRuleBook: vi.fn() }));
vi.mock('../../src/features/bot/server/bot-stats-store', async (original) => ({
  ...(await original<typeof import('../../src/features/bot/server/bot-stats-store')>()),
  saveBotStats: vi.fn(),
}));
vi.mock('../../src/features/solaris/server/http', () => ({ weeklyView: vi.fn() }));
vi.mock('../../src/features/dungeons/server/http', () => ({ dungeonWeeklyView: vi.fn() }));
vi.mock('../../src/features/weekly-races/server/http', () => ({ raceWeeklyView: vi.fn() }));
vi.mock('../../src/features/guild-wars/server/war', () => ({
  guildWarsView: vi.fn(),
  loadGuildWarWeek: vi.fn(),
  warRivalries: vi.fn(),
}));
vi.mock('../../src/features/bank/server/weekly-economy', () => ({ weeklyEconomyView: vi.fn() }));
vi.mock('../../src/features/portal/server/world', () => ({ readWorld: vi.fn() }));
vi.mock('../../src/features/portal/server/population', () => ({ readPopulationHistory: vi.fn() }));
vi.mock('../../src/features/login-streaks/server/http', () => ({
  streakCharacterIds: vi.fn(),
  streakPersonalView: vi.fn(),
}));
vi.mock('../../src/features/login-streaks/server/rewards', () => ({ claimStreakRewards: vi.fn() }));
// season (#207, bot #134): the summary itself is covered by tests/unit/seasons/pass-summary.test.ts.
vi.mock('../../src/features/seasons/server/pass-summary', () => ({ readSeasonPassSummary: vi.fn() }));
vi.mock('../../src/features/events/server/results-store', () => ({ resultsFeed: vi.fn() }));
vi.mock('../../src/features/guilds/server/overview', () => ({ guildOverviewFor: vi.fn() }));
vi.mock('../../src/features/login-streaks/server/streaks', () => ({
  configuredStreakRewards: vi.fn(() => ['5000', '10000', '15000', '20000', '25000', '30000', '50000']),
  streakDay: vi.fn(() => '2026-12-08'),
  streakDayEndsAt: vi.fn(() => 1765270800000),
}));
vi.mock('../../src/features/bounties/server/claims', () => ({
  bountyClaimFeed: vi.fn(),
  CLAIM_FEED_WINDOW_MS: 86_400_000,
}));
vi.mock('../../src/features/support/server/kofi-donations', () => ({
  donationFeed: vi.fn(),
  FEED_WINDOW_MS: 2 * 86_400_000,
}));

type Route = (req: unknown, res: ReturnType<typeof responseMock>) => Promise<unknown> | unknown;

async function send(route: Route, file: string, example: BotApiExample) {
  const { method, path } = botApiContract(file);
  const query = example.query ? `?${new URLSearchParams(example.query)}` : '';
  const res = responseMock();
  await route(
    {
      method,
      url: `${path}${query}`,
      headers: { authorization: `Bearer ${TOKEN}` },
      ...(example.request === undefined ? {} : { body: structuredClone(example.request) }),
    },
    res,
  );
  // Through JSON, as the bot receives it: fields set to undefined disappear.
  const body = typeof res.body === 'string' ? JSON.parse(res.body) : JSON.parse(JSON.stringify(res.body));
  // Refusals carry a fresh request id from the shared API wrapper; the examples leave it out.
  if (res.statusCode >= 400) {
    expect(body.requestId).toEqual(expect.any(String));
    delete body.requestId;
  }
  return { status: res.statusCode, body };
}

async function expectExample(route: Route, file: string, name: string) {
  const example = botApiExample(file, name);
  const answer = await send(route, file, example);
  expect(answer, `${file} → ${name}`).toEqual({ status: example.status, body: example.response });
  return example;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 29, retryAfter: 60 });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('POST /api/v1/bot/market-watch', () => {
  const REVISION = '0b9e7c1a-2f3d-4e5f-8a6b-7c8d9e0f1a2b';
  const list = botApiExample('market-watch.json', 'list').response as { watches: Watch[] };
  const [spice, plastanium] = list.watches as [Watch, Watch];
  const plannerWith = (watches: Watch[]) => ({
    revision: REVISION,
    planner: { watches, basket: [], budget: null, projects: [], filters: [] },
  });
  const market = [
    {
      templateId: 'spice_melange',
      name: 'Spice Melange',
      grade: null,
      listings: '4',
      units: '90',
      lowestPrice: '950',
      image: null,
    },
    {
      templateId: 'spice_residue',
      name: 'Spice Residue',
      grade: null,
      listings: '2',
      units: '30',
      lowestPrice: '40',
      image: null,
    },
  ];
  const saved = () => vi.mocked(savePlanner).mock.calls.at(-1)!;

  beforeEach(() => {
    vi.mocked(savePlanner).mockImplementation(async (_user, _revision, planner) => ({ revision: REVISION, planner }));
  });

  it('suggests exchange items for autocomplete and lists the planner watchlist', async () => {
    vi.mocked(searchMarket).mockResolvedValue(market);
    await expectExample(marketWatchRoute, 'market-watch.json', 'search');
    expect(searchMarket).toHaveBeenCalledWith('spice');
    vi.mocked(readPlanner).mockResolvedValue(plannerWith([spice, plastanium]));
    await expectExample(marketWatchRoute, 'market-watch.json', 'list');
    expect(readPlanner).toHaveBeenCalledWith('100000000000000001');
    expect(savePlanner).not.toHaveBeenCalled();
  });

  it("adds a watch to the member's own planner and enrols them for price DMs", async () => {
    vi.mocked(searchMarket).mockResolvedValue(market);
    vi.mocked(readPlanner).mockResolvedValue(plannerWith([plastanium]));
    const example = botApiExample('market-watch.json', 'add');
    const answer = await send(marketWatchRoute, 'market-watch.json', example);
    const expected = example.response as { watch: Watch };
    expect(answer.status).toBe(200);
    expect(answer.body).toEqual({ ...expected, watch: { ...expected.watch, id: expect.any(String) } });
    const [owner, revision, planner] = saved();
    expect([owner, revision]).toEqual(['100000000000000001', REVISION]);
    expect(planner.watches).toEqual([plastanium, { ...spice, id: answer.body.watch.id }]);
    expect(enrollMarketAlerts).toHaveBeenCalledWith('100000000000000001', true);
  });

  it('changes the thresholds of an existing watch instead of adding a duplicate', async () => {
    vi.mocked(searchMarket).mockResolvedValue(market);
    vi.mocked(readPlanner).mockResolvedValue(plannerWith([{ ...spice, below: '500' }]));
    const answer = await send(marketWatchRoute, 'market-watch.json', botApiExample('market-watch.json', 'add'));
    expect(answer.body).toMatchObject({ updated: true, count: 1, watch: spice });
    expect(saved()[2].watches).toEqual([spice]);
  });

  it('retries once on a planner conflict and reports a second one', async () => {
    vi.mocked(searchMarket).mockResolvedValue(market);
    vi.mocked(readPlanner).mockResolvedValue(plannerWith([]));
    const conflict = new AppError('Your market planner changed in another tab.', 409, 'PLANNER_CONFLICT', true);
    vi.mocked(savePlanner).mockRejectedValueOnce(conflict);
    const example = botApiExample('market-watch.json', 'add');
    expect((await send(marketWatchRoute, 'market-watch.json', example)).status).toBe(200);
    expect(savePlanner).toHaveBeenCalledTimes(2);
    vi.mocked(savePlanner).mockRejectedValueOnce(conflict).mockRejectedValueOnce(conflict);
    expect((await send(marketWatchRoute, 'market-watch.json', example)).body.code).toBe('PLANNER_CONFLICT');
  });

  it('refuses unknown items, a full watchlist and missing thresholds without saving', async () => {
    vi.mocked(searchMarket).mockResolvedValue(market);
    await expectExample(marketWatchRoute, 'market-watch.json', 'add-unknown');
    vi.mocked(searchMarket).mockResolvedValue(market);
    const full = Array.from({ length: 20 }, (_, index) => ({
      ...plastanium,
      id: `6f1c2a4e-1b2c-4d3e-8f40-5a6b7c8d9e${String(index + 10).padStart(2, '0')}`,
      grade: index,
    }));
    vi.mocked(readPlanner).mockResolvedValue(plannerWith(full));
    await expectExample(marketWatchRoute, 'market-watch.json', 'add-limit');
    const example = botApiExample('market-watch.json', 'add');
    const none = { ...example, request: { ...(example.request as object), below: null } };
    expect((await send(marketWatchRoute, 'market-watch.json', none)).body.code).toBe('NO_THRESHOLD');
    const crossed = { ...example, request: { ...(example.request as object), above: '800' } };
    expect((await send(marketWatchRoute, 'market-watch.json', crossed)).body.code).toBe('INVALID_THRESHOLD');
    expect(savePlanner).not.toHaveBeenCalled();
  });

  it("removes one of the member's watches and leaves the check queue when no threshold is left", async () => {
    vi.mocked(readPlanner).mockResolvedValue(plannerWith([spice, plastanium]));
    await expectExample(marketWatchRoute, 'market-watch.json', 'remove');
    expect(saved()[2].watches).toEqual([spice]);
    expect(enrollMarketAlerts).toHaveBeenCalledWith('100000000000000001', true);
    vi.mocked(readPlanner).mockResolvedValue(plannerWith([spice]));
    await expectExample(marketWatchRoute, 'market-watch.json', 'remove-missing');
    vi.mocked(readPlanner).mockResolvedValue(plannerWith([plastanium]));
    await send(marketWatchRoute, 'market-watch.json', botApiExample('market-watch.json', 'remove'));
    expect(enrollMarketAlerts).toHaveBeenLastCalledWith('100000000000000001', false);
  });

  it('refuses other servers, restricted members, bad requests and busy members', async () => {
    const example = botApiExample('market-watch.json', 'list');
    vi.mocked(readPlanner).mockResolvedValue(plannerWith([]));
    const other = { ...example, request: { ...(example.request as object), guildId: '200000000000000002' } };
    expect((await send(marketWatchRoute, 'market-watch.json', other)).body.code).toBe('WRONG_GUILD');
    vi.mocked(readRestriction).mockResolvedValueOnce({ kind: 'ban', reason: 'x', by: '1', at: 0 } as never);
    expect((await send(marketWatchRoute, 'market-watch.json', example)).body.code).toBe('RESTRICTED');
    for (const request of [
      { ...(example.request as object), action: 'clear' },
      { ...(example.request as object), owner: '100000000000000002' },
      { ...(botApiExample('market-watch.json', 'remove').request as object), watchId: 'not-a-uuid' },
      { ...(botApiExample('market-watch.json', 'add').request as object), below: '-5' },
    ])
      expect((await send(marketWatchRoute, 'market-watch.json', { ...example, request })).status).toBe(400);
    vi.mocked(checkRateLimit).mockResolvedValueOnce({ allowed: false, remaining: 0, retryAfter: 30 });
    expect((await send(marketWatchRoute, 'market-watch.json', example)).status).toBe(429);
    vi.mocked(readPlanner).mockRejectedValue(new Error('redis down'));
    expect((await send(marketWatchRoute, 'market-watch.json', example)).status).toBe(503);
    vi.mocked(searchMarket).mockResolvedValue(null);
    const search = botApiExample('market-watch.json', 'search');
    expect((await send(marketWatchRoute, 'market-watch.json', search)).status).toBe(503);
  });
});

describe('bot API contract fixtures', () => {
  function routes(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? routes(path) : [path];
    });
  }

  it('cover every /api/v1/bot route the bot calls, with the method the route serves', () => {
    const root = join(process.cwd(), 'src/pages');
    const served = new Map(
      routes(join(root, 'api/v1/bot')).map((file) => {
        const method = /runPagesApiHandler\(req, res, '(GET|POST)'/.exec(readFileSync(file, 'utf8'))?.[1];
        return [`/${relative(root, file).replace(/\\/g, '/').replace(/\.ts$/, '')}`, method];
      }),
    );
    // The bot does not read the world feed; it has no client, so it has no example either.
    served.delete('/api/v1/bot/world');
    const documented = new Map(
      botApiContractFiles().map((file) => [botApiContract(file).path, botApiContract(file).method]),
    );
    expect(documented).toEqual(served);
    for (const file of botApiContractFiles())
      for (const [name, example] of Object.entries(botApiContract(file).examples)) {
        expect(example.status, `${file} → ${name}`).toBeGreaterThanOrEqual(200);
        expect(example.response, `${file} → ${name}`).toBeTypeOf('object');
      }
  });
});

describe('event check-in (bot #105)', () => {
  const event = {
    ...firstCommunityEvent('2026-12-01T00:00:00.000Z'),
    startsAt: '2026-12-08T19:45:00.000Z',
    status: 'open' as const,
    attendeeSolaris: 25_000,
  };
  const mark = { at: '2026-12-08T19:50:00.000Z', by: '100000000000000002', src: 'check-in' as const };
  const empty = { amount: null, marked: new Map(), paid: new Map() };

  it('lists the events whose check-in is open now, and none otherwise', async () => {
    vi.mocked(listCommunityEvents).mockResolvedValue([
      event,
      { ...event, id: 'later-event', startsAt: '2026-12-08T21:00:00.000Z' },
      { ...event, id: 'earlier-event', startsAt: '2026-12-08T19:00:00.000Z' },
      { ...event, id: 'cancelled-event', status: 'cancelled' as const },
    ]);
    await expectExample(checkInsRoute, 'event-check-ins.json', 'open');
    vi.mocked(listCommunityEvents).mockResolvedValue([{ ...event, startsAt: '2026-12-08T19:00:00.000Z' }]);
    await expectExample(checkInsRoute, 'event-check-ins.json', 'none');
  });

  it('serves published event results with their results page links (#204, bot #135)', async () => {
    vi.mocked(listCommunityEvents).mockResolvedValue([event]);
    const [item] = (botApiExample('event-results.json', 'posted').response as { results: Array<{ url: string }> })
      .results;
    const { url: _url, ...feedItem } = item;
    vi.mocked(resultsFeed).mockResolvedValue([feedItem] as never);
    await expectExample(eventResultsRoute, 'event-results.json', 'posted');
    expect(listCommunityEvents).toHaveBeenCalledWith(false);
    expect(resultsFeed).toHaveBeenCalledWith([event]);
    vi.mocked(resultsFeed).mockResolvedValue([]);
    await expectExample(eventResultsRoute, 'event-results.json', 'none');
    vi.mocked(listCommunityEvents).mockRejectedValue(new Error('down'));
    await expectExample(eventResultsRoute, 'event-results.json', 'unavailable');
  });

  it('checks a signed-up member in once, with source check-in', async () => {
    vi.mocked(listCommunityEvents).mockResolvedValue([event]);
    vi.mocked(readAttendance).mockResolvedValue(empty);
    vi.mocked(markAttendance).mockResolvedValue({ added: 1, removed: 0, locked: 0, notSignedUp: [], full: false });
    await expectExample(checkInRoute, 'event-check-in.json', 'checked-in');
    expect(markAttendance).toHaveBeenCalledWith(
      event,
      [{ userId: '100000000000000001', attended: true }],
      '100000000000000001',
      'check-in',
    );
  });

  it('answers a member already marked without marking again', async () => {
    vi.mocked(listCommunityEvents).mockResolvedValue([event]);
    vi.mocked(readAttendance).mockResolvedValue({ ...empty, marked: new Map([['100000000000000002', mark]]) });
    await expectExample(checkInRoute, 'event-check-in.json', 'already');
    expect(markAttendance).not.toHaveBeenCalled();
  });

  it('does not count a member who did not sign up', async () => {
    vi.mocked(listCommunityEvents).mockResolvedValue([event]);
    vi.mocked(readAttendance).mockResolvedValue(empty);
    vi.mocked(markAttendance).mockResolvedValue({
      added: 0,
      removed: 0,
      locked: 0,
      notSignedUp: ['100000000000000009'],
      full: false,
    });
    await expectExample(checkInRoute, 'event-check-in.json', 'not-signed-up');
  });

  it('refuses after the 30 minutes and for an unknown event', async () => {
    vi.mocked(listCommunityEvents).mockResolvedValue([{ ...event, startsAt: '2026-12-08T19:00:00.000Z' }]);
    await expectExample(checkInRoute, 'event-check-in.json', 'closed');
    await expectExample(checkInRoute, 'event-check-in.json', 'no-event');
    expect(markAttendance).not.toHaveBeenCalled();
  });
});

describe('GET /api/v1/bot/bases', () => {
  it('answers a linked member with the example reading', async () => {
    const example = botApiExample('bases.json', 'ok');
    vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: true, pawnId: 7, controllerId: 8 } as never);
    vi.mocked(snapshotIsCurrent).mockReturnValue(true);
    vi.mocked(readUpkeepSnapshot).mockResolvedValue({
      observedAt: '2026-12-08T19:58:00.000Z',
      userId: example.query?.userId,
      controller: '8',
      player: '7',
      limited: false,
      unsupported: 0,
      bases: [
        { id: '11', name: 'Sietch Home', owned: true, water: { percent: 40.4, text: '' }, generatorSeconds: 3600 },
        { id: '12', name: 'Shared Outpost', owned: false, water: { percent: null, text: '' }, generatorSeconds: null },
      ],
    } as never);
    vi.mocked(readUpkeep).mockResolvedValue({ bases: [{ baseId: '12', waterAlertPercent: 25 }] } as never);
    vi.mocked(readWaterSamples).mockImplementation(async (_owner, baseId) =>
      baseId === '11' ? [{ t: '2026-12-08T19:58:00.000Z', percent: 40 }] : null,
    );
    vi.mocked(analyzeWater).mockReturnValue({
      usagePerHour: 5,
      projectedThresholdAt: '2026-12-09T01:58:00.000Z',
    } as never);
    await expectExample(basesRoute, 'bases.json', 'ok');
    expect(getLinkedPlayer).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: example.query?.userId,
        guildId: example.query?.guildId,
        roleIds: example.query?.roles.split(','),
      }),
      expect.anything(),
    );
    expect(saveUpkeepSnapshot).not.toHaveBeenCalled();
  });

  it('answers an unlinked member and a member who asks too often', async () => {
    vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: false } as never);
    await expectExample(basesRoute, 'bases.json', 'unlinked');
    // The per-member budget, not the shared bot budget, refuses.
    vi.mocked(checkRateLimit).mockImplementation(async (key) =>
      key.startsWith('bot:v1:bases:')
        ? { allowed: false, remaining: 0, retryAfter: 30 }
        : { allowed: true, remaining: 29, retryAfter: 60 },
    );
    await expectExample(basesRoute, 'bases.json', 'limited');
  });
});

describe('GET /api/v1/bot/whereami (#113)', () => {
  /** The Console answers the directory row and the stored position for actor 7. */
  function consoleSays(row: Record<string, unknown>, position: Record<string, unknown> | null) {
    duneRequest.mockImplementation(async (_method: string, path: string) =>
      path === '/api/players'
        ? {
            rows: [
              { actor_id: 7, ...row },
              { actor_id: 70, actual_online_status: 'Online' },
            ],
          }
        : { capabilities: { position: true }, position: position && { actor_id: 7, ...position } },
    );
  }

  beforeEach(() => {
    vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: true, pawnId: 7, controllerId: 8 } as never);
  });

  it("answers the member's own online character with its named place and map link", async () => {
    consoleSays(
      { actual_online_status: 'Online', online_status: 'Online', last_seen: '2026-12-08 19:59:30.25' },
      { map: 'Survival_1', x: -120000.5, y: 60000.25, z: 2140.75 },
    );
    const example = await expectExample(whereamiRoute, 'whereami.json', 'ok');
    expect(getLinkedPlayer).toHaveBeenCalledWith(
      expect.objectContaining({ userId: example.query?.userId, guildId: example.query?.guildId }),
      expect.anything(),
    );
    expect(duneRequest).toHaveBeenCalledWith('GET', '/api/players/7/position', expect.anything());
    expect(duneRequest).toHaveBeenCalledWith(
      'GET',
      '/api/players',
      expect.objectContaining({ query: expect.objectContaining({ q: '7', status: 'all' }) }),
    );
  });

  it('answers a character that just logged out, and one on a map the dashboard does not draw', async () => {
    consoleSays(
      { actual_online_status: 'Offline', last_seen: '2026-12-08 19:50:00' },
      { map: 'DeepDesert_1', x: 0, y: 0, z: 1500 },
    );
    await expectExample(whereamiRoute, 'whereami.json', 'just-logged-out');
    consoleSays(
      { actual_online_status: 'Online', last_seen: '2026-12-08T19:59:30.25Z' },
      { map: 'Dungeon_Instance_3', x: 1, y: 2, z: 3 },
    );
    await expectExample(whereamiRoute, 'whereami.json', 'unmapped');
  });

  it('refuses an offline character without a position, and the other states', async () => {
    consoleSays(
      { actual_online_status: 'Offline', last_seen: '2026-12-08 19:00:00+00' },
      { map: 'Survival_1', x: 1, y: 1, z: 1 },
    );
    await expectExample(whereamiRoute, 'whereami.json', 'offline');
    consoleSays({ actual_online_status: 'Online' }, null);
    await expectExample(whereamiRoute, 'whereami.json', 'unavailable');
    vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: false } as never);
    await expectExample(whereamiRoute, 'whereami.json', 'unlinked');
    duneRequest.mockClear();
    await expectExample(whereamiRoute, 'whereami.json', 'disabled');
    expect(duneRequest).not.toHaveBeenCalled();
    vi.mocked(checkRateLimit).mockImplementation(async (key) =>
      key.startsWith('bot:v1:whereami:')
        ? { allowed: false, remaining: 0, retryAfter: 30 }
        : { allowed: true, remaining: 29, retryAfter: 60 },
    );
    await expectExample(whereamiRoute, 'whereami.json', 'limited');
    void getDuneClient;
  });
});

describe('GET /api/v1/bot/market-report', () => {
  it('answers the example report', async () => {
    const { response } = botApiExample('market-report.json', 'ok');
    vi.mocked(marketReport).mockResolvedValueOnce(withoutEnvelope(response, 'generatedAt', 'url') as never);
    await expectExample(marketReportRoute, 'market-report.json', 'ok');
  });
});

describe('GET /api/v1/bot/guild-wars-report', () => {
  it("answers last week's result, and nothing before the week is closed", async () => {
    // The example is answered the Monday after the week it reports.
    vi.setSystemTime(new Date('2026-12-14T13:00:00.000Z'));
    const week = (botApiExample('guild-wars-report.json', 'ok').response as { week: Record<string, never> }).week;
    vi.mocked(loadGuildWarWeek).mockResolvedValueOnce({ id: week.id, closed: { winners: week.winners } } as never);
    vi.mocked(warRivalries).mockReturnValueOnce(week.rivalries as never);
    await expectExample(guildWarsReportRoute, 'guild-wars-report.json', 'ok');
    vi.mocked(loadGuildWarWeek).mockResolvedValueOnce(null);
    await expectExample(guildWarsReportRoute, 'guild-wars-report.json', 'none');
  });
});

describe('GET /api/v1/bot/market-history', () => {
  it("answers the example history for the member's search, with or without a grade", async () => {
    for (const name of ['ok', 'grade']) {
      const { response } = botApiExample('market-history.json', name);
      vi.mocked(lookupMarketHistory).mockResolvedValueOnce(withoutEnvelope(response, 'status', 'generatedAt') as never);
      await expectExample(marketHistoryRoute, 'market-history.json', name);
    }
    expect(lookupMarketHistory).toHaveBeenNthCalledWith(1, 'spice melange', null);
    expect(lookupMarketHistory).toHaveBeenNthCalledWith(2, 'spice residue', 2);
  });

  it('answers not found, unavailable without leaking the failure, and a member who asks too often', async () => {
    vi.mocked(lookupMarketHistory).mockResolvedValueOnce({
      item: null,
      others: [],
      hours: [],
      summary: null,
      url: null,
    });
    await expectExample(marketHistoryRoute, 'market-history.json', 'not-found');
    vi.mocked(lookupMarketHistory).mockRejectedValueOnce(new Error('console at 10.0.0.5 exploded'));
    await expectExample(marketHistoryRoute, 'market-history.json', 'unavailable');
    vi.mocked(checkRateLimit).mockImplementation(async (key) =>
      key.startsWith('bot:v1:market-history:')
        ? { allowed: false, remaining: 0, retryAfter: 30 }
        : { allowed: true, remaining: 29, retryAfter: 60 },
    );
    await expectExample(marketHistoryRoute, 'market-history.json', 'limited');
  });

  it('refuses a missing user, a one-letter search and unknown parameters without reading the market', async () => {
    const example = botApiExample('market-history.json', 'ok');
    for (const query of [
      { q: 'spice' },
      { ...example.query, q: 'x' },
      { ...example.query, grade: 'abc' },
      { ...example.query, extra: '1' },
    ])
      expect(
        (await send(marketHistoryRoute, 'market-history.json', { ...example, query: query as never })).status,
      ).toBe(400);
    expect(lookupMarketHistory).not.toHaveBeenCalled();
  });
});

describe('POST /api/v1/bot/streaks', () => {
  const linked = { linked: true, ids: new Set(['123456']) };
  const streakOf = (name: string) => ({
    ok: true,
    ...(botApiExample('streaks.json', name).response as { streak: object }).streak,
  });

  it("shows the member's own streak, linked or not", async () => {
    vi.mocked(streakCharacterIds).mockResolvedValue(linked);
    vi.mocked(streakPersonalView).mockResolvedValue(streakOf('view') as never);
    await expectExample(streaksRoute, 'streaks.json', 'view');
    expect(streakCharacterIds).toHaveBeenCalledWith({
      userId: '100000000000000001',
      guildId: '200000000000000001',
      username: 'muaddib',
      roleIds: ['300000000000000001'],
    });
    vi.mocked(streakCharacterIds).mockResolvedValue({ linked: false, ids: new Set() });
    vi.mocked(streakPersonalView).mockResolvedValue(streakOf('view-unlinked') as never);
    await expectExample(streaksRoute, 'streaks.json', 'view-unlinked');
  });

  it("collects into the member's own bank and passes refusals through", async () => {
    vi.mocked(streakCharacterIds).mockResolvedValue(linked);
    vi.mocked(claimStreakRewards).mockResolvedValue({ state: 'claimed', days: 2, amount: '25000', full: false });
    vi.mocked(streakPersonalView).mockResolvedValue(streakOf('collect') as never);
    await expectExample(streaksRoute, 'streaks.json', 'collect');
    expect(claimStreakRewards).toHaveBeenCalledWith({ owner: '100000000000000001', ids: linked.ids });
    vi.mocked(claimStreakRewards).mockRejectedValue(
      new AppError('You have no streak rewards to collect.', 404, 'NOTHING_TO_COLLECT', true),
    );
    await expectExample(streaksRoute, 'streaks.json', 'nothing-to-collect');
  });

  it('refuses unlinked collection, other servers, restricted members and bad requests', async () => {
    const example = botApiExample('streaks.json', 'collect');
    vi.mocked(streakCharacterIds).mockResolvedValue({ linked: false, ids: new Set() });
    expect((await send(streaksRoute, 'streaks.json', example)).body.code).toBe('NOT_LINKED');
    expect(claimStreakRewards).not.toHaveBeenCalled();
    const other = { ...example, request: { ...(example.request as object), guildId: '200000000000000002' } };
    expect((await send(streaksRoute, 'streaks.json', other)).status).toBe(403);
    vi.mocked(readRestriction).mockResolvedValueOnce({ kind: 'ban', reason: 'x', by: '1', at: 0 } as never);
    expect((await send(streaksRoute, 'streaks.json', example)).body.code).toBe('RESTRICTED');
    const bad = { ...example, request: { ...(example.request as object), owner: 'someone-else' } };
    expect((await send(streaksRoute, 'streaks.json', bad)).status).toBe(400);
    vi.mocked(streakCharacterIds).mockResolvedValue(null);
    expect((await send(streaksRoute, 'streaks.json', example)).status).toBe(503);
  });
});

describe('POST /api/v1/bot/season (#207, bot #134)', () => {
  it("shows the member's own season pass, or none while no season is published", async () => {
    const pass = (botApiExample('season.json', 'view').response as { pass: object }).pass;
    vi.mocked(readSeasonPassSummary).mockResolvedValue(pass as never);
    await expectExample(seasonRoute, 'season.json', 'view');
    expect(readSeasonPassSummary).toHaveBeenCalledWith('100000000000000001');
    vi.mocked(readSeasonPassSummary).mockResolvedValue(null);
    await expectExample(seasonRoute, 'season.json', 'no-season');
  });

  it('refuses other servers, restricted members and bad requests, and reports outages', async () => {
    vi.mocked(readSeasonPassSummary).mockClear();
    await expectExample(seasonRoute, 'season.json', 'other-server');
    vi.mocked(readRestriction).mockResolvedValueOnce({ kind: 'ban', reason: 'x', by: '1', at: 0 } as never);
    await expectExample(seasonRoute, 'season.json', 'restricted');
    expect(readSeasonPassSummary).not.toHaveBeenCalled();
    const example = botApiExample('season.json', 'view');
    for (const request of [
      { ...(example.request as object), owner: 'someone-else' },
      { ...(example.request as object), action: 'claim' },
      { ...(example.request as object), userId: 'not-a-snowflake' },
    ])
      expect((await send(seasonRoute, 'season.json', { ...example, request })).status).toBe(400);
    vi.mocked(readSeasonPassSummary).mockRejectedValue(new Error('redis down'));
    await expectExample(seasonRoute, 'season.json', 'unavailable');
  });
});

describe('POST /api/v1/bot/guild-overview', () => {
  const overviewOf = (name: string) => {
    const {
      ok: _ok,
      apiVersion: _v,
      status: _s,
      url: _u,
      ...rest
    } = botApiExample('guild-overview.json', name).response as Record<string, unknown>;
    return rest as never;
  };

  it("answers the member's own guild overview, or none", async () => {
    vi.mocked(guildOverviewFor).mockResolvedValue(overviewOf('ok'));
    await expectExample(guildOverviewRoute, 'guild-overview.json', 'ok');
    expect(guildOverviewFor).toHaveBeenCalledWith({
      userId: '100000000000000001',
      guildId: '200000000000000001',
      username: 'muaddib',
      roleIds: ['300000000000000001'],
    });
    vi.mocked(guildOverviewFor).mockResolvedValue(overviewOf('no-guild'));
    await expectExample(guildOverviewRoute, 'guild-overview.json', 'no-guild');
  });

  it('passes refusals through and refuses other servers, restricted members, bad requests and outages', async () => {
    vi.mocked(guildOverviewFor).mockRejectedValue(
      new AppError('Link your character to see your guild.', 409, 'NOT_LINKED', true),
    );
    await expectExample(guildOverviewRoute, 'guild-overview.json', 'unlinked');
    const example = botApiExample('guild-overview.json', 'ok');
    const other = { ...example, request: { ...(example.request as object), guildId: '200000000000000002' } };
    expect((await send(guildOverviewRoute, 'guild-overview.json', other)).status).toBe(403);
    vi.mocked(readRestriction).mockResolvedValueOnce({ kind: 'ban', reason: 'x', by: '1', at: 0 } as never);
    expect((await send(guildOverviewRoute, 'guild-overview.json', example)).body.code).toBe('RESTRICTED');
    const bad = { ...example, request: { ...(example.request as object), gameGuildId: '7' } };
    expect((await send(guildOverviewRoute, 'guild-overview.json', bad)).status).toBe(400);
    vi.mocked(guildOverviewFor).mockRejectedValue(new AppError('down', 503, 'UNAVAILABLE', true));
    expect((await send(guildOverviewRoute, 'guild-overview.json', example)).status).toBe(503);
  });
});

describe('POST /api/v1/bot/bank-trades', () => {
  const PROPOSER = '100000000000000001';
  const PARTNER = '100000000000000002';
  /** A stored trade between the two example members; the route only reads the parties and the state from it. */
  const stored = (state: string) => ({
    id: 'tr_' + 'a1'.repeat(16),
    state,
    proposer: { owner: PROPOSER, name: 'Paul' },
    partner: { owner: PARTNER, name: 'Chani' },
  });
  const publicOf = (name: string) => (botApiExample('bank-trades.json', name).response as { trade: unknown }).trade;

  it('lists and previews trades for the member who asked', async () => {
    vi.mocked(listTradesAs).mockResolvedValue([stored('open')] as never);
    vi.mocked(publicTrade).mockReturnValue(publicOf('propose') as never);
    await expectExample(bankTradesRoute, 'bank-trades.json', 'list');
    expect(listTradesAs).toHaveBeenCalledWith(PROPOSER, 10);
    const preview = (botApiExample('bank-trades.json', 'preview').response as { preview: unknown }).preview;
    vi.mocked(previewTradeAs).mockResolvedValue({ trade: stored('open'), preview } as never);
    await expectExample(bankTradesRoute, 'bank-trades.json', 'preview');
    expect(previewTradeAs).toHaveBeenCalledWith({ owner: PARTNER, name: 'Chani' }, 'K7M2Q9XP');
  });

  it('proposes, answers, accepts and cancels through the trade service, naming the member to tell', async () => {
    vi.mocked(proposeTradeAs).mockResolvedValue(stored('open') as never);
    vi.mocked(publicTrade).mockReturnValueOnce(publicOf('propose') as never);
    await expectExample(bankTradesRoute, 'bank-trades.json', 'propose');
    expect(proposeTradeAs).toHaveBeenCalledWith(
      { owner: PROPOSER, name: 'Paul' },
      {
        solaris: '5000',
        items: [{ lot: 's:Water_Canister:0', quantity: 2 }],
        idempotencyKey: 'discord-1234567890',
      },
    );
    vi.mocked(answerTradeAs).mockResolvedValue(stored('answered') as never);
    vi.mocked(publicTrade).mockReturnValueOnce(publicOf('answer') as never);
    await expectExample(bankTradesRoute, 'bank-trades.json', 'answer');
    expect(answerTradeAs).toHaveBeenCalledWith(
      { owner: PARTNER, name: 'Chani' },
      { code: 'K7M2Q9XP', rev: 1, solaris: '12000', items: [] },
    );
    vi.mocked(acceptTradeAs).mockResolvedValue(stored('settling') as never);
    vi.mocked(publicTrade).mockReturnValueOnce(publicOf('accept') as never);
    await expectExample(bankTradesRoute, 'bank-trades.json', 'accept');
    expect(acceptTradeAs).toHaveBeenCalledWith(PROPOSER, { id: 'tr_' + 'a1'.repeat(16), rev: 3 });
    vi.mocked(cancelTradeAs).mockResolvedValue({ ...stored('cancelling'), partner: null } as never);
    vi.mocked(publicTrade).mockReturnValueOnce(publicOf('cancel') as never);
    await expectExample(bankTradesRoute, 'bank-trades.json', 'cancel');
  });

  it('passes trade refusals through and refuses other servers, restricted members and bad requests', async () => {
    vi.mocked(previewTradeAs).mockRejectedValue(
      new AppError('No open trade has that code. Check it with the other player.', 404, 'TRADE_NOT_FOUND', true),
    );
    await expectExample(bankTradesRoute, 'bank-trades.json', 'unknown-code');
    const example = botApiExample('bank-trades.json', 'list');
    const other = { ...example, request: { ...(example.request as object), guildId: '200000000000000002' } };
    expect((await send(bankTradesRoute, 'bank-trades.json', other)).status).toBe(403);
    vi.mocked(readRestriction).mockResolvedValueOnce({ kind: 'ban', reason: 'x', by: '1', at: 0 } as never);
    expect((await send(bankTradesRoute, 'bank-trades.json', example)).body.code).toBe('RESTRICTED');
    for (const extra of [
      { owner: 'someone-else' },
      { action: 'accept', id: 'tr_nothex', rev: 1 },
      { action: 'propose', solaris: '-5', items: [], idempotencyKey: 'discord-1234567890' },
    ]) {
      const bad = { ...example, request: { ...(example.request as object), ...extra } };
      expect((await send(bankTradesRoute, 'bank-trades.json', bad)).status).toBe(400);
    }
    vi.mocked(listTradesAs).mockRejectedValueOnce(new Error('redis down'));
    expect((await send(bankTradesRoute, 'bank-trades.json', example)).body.status).toBe('unavailable');
  });
});

describe('POST /api/v1/bot/community-xp', () => {
  it('answers the boosts and level roles staff set', async () => {
    const { response } = botApiExample('community-xp.json', 'set');
    vi.mocked(readCommunityXp).mockResolvedValue(response as never);
    await expectExample(communityXpRoute, 'community-xp.json', 'set');
  });
});

describe('POST /api/v1/bot/duel', () => {
  const record = (name: string, extra: Record<string, unknown>) => {
    const { duel } = botApiExample('duel.json', name).response as { duel: Record<string, unknown> };
    return { ...duel, ...extra } as never;
  };

  it('answers the winner and the throws of a played duel', async () => {
    vi.mocked(duelFor).mockResolvedValue(
      record('won', {
        winner: '100000000000000002',
        rolls: [
          [3, 3],
          [2, 5],
        ],
        failureCode: undefined,
      }),
    );
    await expectExample(duelRoute, 'duel.json', 'won');
  });

  it('names who could not cover the stake and keeps the drawn result to itself', async () => {
    vi.mocked(duelFor).mockResolvedValue(
      record('short', { winner: '100000000000000001', failedUser: '100000000000000002' }),
    );
    await expectExample(duelRoute, 'duel.json', 'short');
  });

  it('refuses another server and a malformed request', async () => {
    const example = botApiExample('duel.json', 'won');
    const request = example.request as object;
    const elsewhere = { ...example, request: { ...request, guildId: '200000000000000002' } };
    expect((await send(duelRoute, 'duel.json', elsewhere)).status).toBe(403);
    const bad = { ...example, request: { ...request, amount: '0' } };
    expect((await send(duelRoute, 'duel.json', bad)).status).toBe(400);
  });
});

describe('POST /api/v1/bot/bank', () => {
  const member = {
    id: '100000000000000001',
    username: 'muaddib',
    guildId: '200000000000000001',
    source: 'discord',
  };

  it('answers the example bank for the member who asked, showing only the newest transfers', async () => {
    const example = botApiExample('bank.json', 'view');
    const bank = structuredClone(example.response.bank) as { transfers: unknown[] };
    vi.mocked(loadBankFor).mockResolvedValue(bank as never);
    await expectExample(bankRoute, 'bank.json', 'view');
    expect(loadBankFor).toHaveBeenCalledWith({ ...member, roleIds: ['300000000000000009'] });
    expect(startMemberBankTransfer).not.toHaveBeenCalled();
    vi.mocked(loadBankFor).mockResolvedValue({ ...bank, transfers: Array(25).fill(bank.transfers[0]) } as never);
    const answer = await send(bankRoute, 'bank.json', example);
    expect(answer.body.bank.transfers).toHaveLength(5);
  });

  it('pages the whole transfer history ten at a time and never answers past the last page', async () => {
    const example = botApiExample('bank.json', 'history');
    const history = (example.response as { history: { transfers: unknown[] } }).history;
    vi.mocked(loadBankHistoryFor).mockResolvedValue(history.transfers as never);
    await expectExample(bankRoute, 'bank.json', 'history');

    vi.mocked(loadBankHistoryFor).mockResolvedValue(Array(23).fill(history.transfers[0]) as never);
    const request = { ...example, request: { ...(example.request as object), page: 9 } };
    const answer = await send(bankRoute, 'bank.json', request);
    expect(answer.body.history).toMatchObject({ page: 3, pages: 3, total: 23 });
    expect(answer.body.history.transfers).toHaveLength(3);

    const bad = { ...example, request: { ...(example.request as object), page: 0 } };
    expect((await send(bankRoute, 'bank.json', bad)).status).toBe(400);
  });

  it('withdraws through the bank transfer path for the member who asked', async () => {
    const { response, request } = botApiExample('bank.json', 'withdrawn');
    vi.mocked(startMemberBankTransfer).mockResolvedValue(response.transfer as never);
    await expectExample(bankRoute, 'bank.json', 'withdrawn');
    expect(startMemberBankTransfer).toHaveBeenCalledWith(
      { ...member, roleIds: [] },
      {
        kind: 'withdrawal',
        asset: 'item',
        lot: 's:Water_Canister:0',
        quantity: 2,
        idempotencyKey: (request as { idempotencyKey: string }).idempotencyKey,
      },
    );
  });

  it('pays another member, and asks for a confirmation on a large amount', async () => {
    for (const name of ['pay', 'payConfirm'] as const) {
      const { response } = botApiExample('bank.json', name);
      const { payment, confirm } = response as { payment?: unknown; confirm?: unknown };
      vi.mocked(payFromBank).mockResolvedValueOnce((payment ? { payment } : { confirm }) as never);
      await expectExample(bankRoute, 'bank.json', name);
    }
  });

  it('passes the bank refusal through when the character is online', async () => {
    vi.mocked(startMemberBankTransfer).mockRejectedValue(
      new AppError(
        'Log out of the game first. The bank only works while your character is offline.',
        409,
        'PLAYER_ONLINE',
        true,
      ),
    );
    await expectExample(bankRoute, 'bank.json', 'online');
  });

  it('refuses another server, a restricted member and a malformed request without touching the bank', async () => {
    const example = botApiExample('bank.json', 'view');
    const other = { ...example, request: { ...(example.request as object), guildId: '200000000000000002' } };
    expect((await send(bankRoute, 'bank.json', other)).status).toBe(403);
    vi.mocked(readRestriction).mockResolvedValueOnce({ kind: 'ban', reason: 'x', by: '1', at: 0 } as never);
    expect((await send(bankRoute, 'bank.json', example)).body.code).toBe('RESTRICTED');
    const owner = { ...example, request: { ...(example.request as object), owner: 'someone-else' } };
    expect((await send(bankRoute, 'bank.json', owner)).status).toBe(400);
    const solaris = {
      ...example,
      request: {
        ...(example.request as object),
        action: 'withdraw',
        asset: 'solaris',
        amount: '-5',
        idempotencyKey: 'discord-1234567890',
      },
    };
    expect((await send(bankRoute, 'bank.json', solaris)).status).toBe(400);
    expect(loadBankFor).not.toHaveBeenCalled();
    expect(startMemberBankTransfer).not.toHaveBeenCalled();
  });

  it('hides unexpected failures behind a generic answer', async () => {
    vi.mocked(loadBankFor).mockRejectedValue(new Error('redis exploded at 10.0.0.5'));
    const answer = await send(bankRoute, 'bank.json', botApiExample('bank.json', 'view'));
    expect(answer.status).toBe(503);
    expect(JSON.stringify(answer.body)).not.toContain('10.0.0.5');
  });
});

describe('POST /api/v1/bot/bounties', () => {
  const member = {
    id: '100000000000000001',
    username: 'muaddib',
    guildId: '200000000000000001',
    roleIds: ['300000000000000009'],
    source: 'discord',
  };

  it('shows the board, at most ten rows, as the website would for the member who asked', async () => {
    const { response } = botApiExample('bounties.json', 'view');
    vi.mocked(loadBountyBoard).mockResolvedValue({
      ok: true,
      bankOpen: true,
      linked: true,
      staff: false,
      board: response.board,
      recent: [],
      mine: response.mine,
      limits: response.limits,
    } as never);
    await expectExample(bountiesRoute, 'bounties.json', 'view');
    expect(loadBountyBoard).toHaveBeenCalledWith(member, false);
  });

  it("answers the member's own bounties with how each one ended", async () => {
    const { response } = botApiExample('bounties.json', 'mine');
    vi.mocked(loadBountyBoard).mockResolvedValue({ mine: response.bounties } as never);
    await expectExample(bountiesRoute, 'bounties.json', 'mine');
  });

  it('searches targets, posts, takes down and collects for the member who asked', async () => {
    vi.mocked(searchBountyTargets).mockResolvedValue(['Feyd', 'Fenring']);
    await expectExample(bountiesRoute, 'bounties.json', 'targets');
    expect(searchBountyTargets).toHaveBeenCalledWith(member, 'fe');

    const posted = botApiExample('bounties.json', 'posted');
    vi.mocked(postBountyFor).mockResolvedValue(posted.response.bounty as never);
    await expectExample(bountiesRoute, 'bounties.json', 'posted');
    expect(postBountyFor).toHaveBeenCalledWith(
      member,
      'muaddib',
      expect.objectContaining({ targetName: 'Feyd', amount: '10000' }),
    );

    vi.mocked(cancelBountyFor).mockResolvedValue(botApiExample('bounties.json', 'cancelled').response.bounty as never);
    await expectExample(bountiesRoute, 'bounties.json', 'cancelled');
    expect(cancelBountyFor).toHaveBeenCalledWith(member, 'bt_0123456789abcdef0123456789abcdef', false);

    const collected = botApiExample('bounties.json', 'collected').response;
    vi.mocked(claimAllBountiesFor).mockResolvedValue({
      claimed: collected.claimed,
      refused: collected.refused,
    } as never);
    await expectExample(bountiesRoute, 'bounties.json', 'collected');
  });

  it('lists every running bounty with its poster for the public board, naming no member', async () => {
    const rows = [{ targetName: 'Feyd', amount: '10000', posterName: 'Paul', state: 'open', expiresAt: 1 }];
    vi.mocked(loadActiveBountyList).mockResolvedValue(rows as never);
    const example = botApiExample('bounties.json', 'view');
    const { guildId } = example.request as { guildId: string };
    const answer = await send(bountiesRoute, 'bounties.json', { ...example, request: { guildId, action: 'board' } });
    expect(answer.status).toBe(200);
    expect(answer.body).toMatchObject({ status: 'ok', board: rows, total: 1 });
    expect(loadBountyBoard).not.toHaveBeenCalled();
  });

  it('passes a bounty refusal through', async () => {
    vi.mocked(postBountyFor).mockRejectedValue(
      new AppError('A bounty needs at least 1,000 Solaris.', 400, 'BOUNTY_TOO_SMALL', true),
    );
    await expectExample(bountiesRoute, 'bounties.json', 'refused');
  });

  it('refuses another server, a restricted member and a request naming another account', async () => {
    const example = botApiExample('bounties.json', 'view');
    const other = { ...example, request: { ...(example.request as object), guildId: '200000000000000002' } };
    expect((await send(bountiesRoute, 'bounties.json', other)).status).toBe(403);
    vi.mocked(readRestriction).mockResolvedValueOnce({ kind: 'ban', reason: 'x', by: '1', at: 0 } as never);
    expect((await send(bountiesRoute, 'bounties.json', example)).body.code).toBe('RESTRICTED');
    const owner = { ...example, request: { ...(example.request as object), owner: 'someone-else' } };
    expect((await send(bountiesRoute, 'bounties.json', owner)).status).toBe(400);
    expect(loadBountyBoard).not.toHaveBeenCalled();
  });
});

describe('POST /api/v1/bot/events/rsvp', () => {
  const event = {
    ...firstCommunityEvent('2026-12-01T00:00:00.000Z'),
    startsAt: '2027-01-09T18:00:00.000Z',
    status: 'open' as const,
  };

  it('signs the member up and answers the example', async () => {
    const example = botApiExample('event-rsvp.json', 'joined');
    const { userId } = example.request as { userId: string };
    vi.mocked(listCommunityEvents).mockResolvedValue([event]);
    vi.mocked(readEventRegistration).mockResolvedValue({ revision: null, entries: [] } as never);
    vi.mocked(mutateEventRegistration).mockResolvedValue({
      revision: '00000000-0000-4000-8000-000000000001',
      capacity: 100,
      waitlistCapacity: 100,
      registered: 4,
      waiting: 0,
      ownStatus: 'registered',
      ownWaitlistPosition: null,
      state: 'open',
      canRegister: false,
      canCancel: true,
    } as never);
    await expectExample(rsvpRoute, 'event-rsvp.json', 'joined');
    expect(mutateEventRegistration).toHaveBeenCalledWith(event, { action: 'register', revision: null }, userId);
  });

  it('answers the example for an event that is gone', async () => {
    vi.mocked(listCommunityEvents).mockResolvedValue([event]);
    await expectExample(rsvpRoute, 'event-rsvp.json', 'missing');
  });
});

describe('POST /api/v1/bot/events/attendance', () => {
  const event = {
    ...firstCommunityEvent('2026-12-01T00:00:00.000Z'),
    startsAt: '2026-12-08T19:30:00.000Z',
    status: 'open' as const,
    attendeeSolaris: 25_000,
  };
  const mark = { at: '2026-12-08T19:45:00.000Z', by: '100000000000000003', src: 'voice' as const };

  it('marks the signed-up members in the voice channel and answers the example', async () => {
    const example = botApiExample('event-attendance.json', 'recorded');
    const { staffUserId, present } = example.request as { staffUserId: string; present: string[] };
    vi.mocked(discordMemberStaffLevel).mockResolvedValue('moderator');
    vi.mocked(listCommunityEvents).mockResolvedValue([event]);
    vi.mocked(readAttendance)
      .mockResolvedValueOnce({ amount: null, marked: new Map([[present[0], mark]]), paid: new Map() })
      .mockResolvedValueOnce({
        amount: null,
        marked: new Map([
          [present[0], mark],
          [present[1], mark],
        ]),
        paid: new Map(),
      });
    vi.mocked(markAttendance).mockResolvedValue({
      added: 1,
      removed: 0,
      locked: 0,
      notSignedUp: [present[2]],
      full: false,
    });
    await expectExample(attendanceRoute, 'event-attendance.json', 'recorded');
    expect(discordMemberStaffLevel).toHaveBeenCalledWith(staffUserId);
    expect(markAttendance).toHaveBeenCalledWith(
      event,
      present.map((userId) => ({ userId, attended: true })),
      staffUserId,
      'voice',
    );
  });

  it('refuses a presser who is not dashboard staff, before reading any event', async () => {
    vi.mocked(discordMemberStaffLevel).mockResolvedValue('member');
    await expectExample(attendanceRoute, 'event-attendance.json', 'not-staff');
    expect(listCommunityEvents).not.toHaveBeenCalled();
    expect(markAttendance).not.toHaveBeenCalled();
  });

  it('answers the example when no event started in the last day', async () => {
    vi.mocked(discordMemberStaffLevel).mockResolvedValue('admin');
    vi.mocked(listCommunityEvents).mockResolvedValue([{ ...event, startsAt: '2026-12-01T18:00:00.000Z' }]);
    await expectExample(attendanceRoute, 'event-attendance.json', 'no-event');
    expect(markAttendance).not.toHaveBeenCalled();
  });
});

describe('POST /api/v1/bot/achievements', () => {
  it('records the reported achievements and answers what was paid', async () => {
    const example = botApiExample('achievements.json', 'paid');
    const { userId, unlocked } = example.request as { userId: string; unlocked: string[] };
    vi.mocked(reportDiscordAchievements).mockResolvedValue(
      (example.response as { rewards: Awaited<ReturnType<typeof reportDiscordAchievements>> }).rewards,
    );
    await expectExample(achievementsRoute, 'achievements.json', 'paid');
    expect(reportDiscordAchievements).toHaveBeenCalledWith(userId, unlocked);
  });

  it('refuses a restricted member, another server and a malformed report without paying', async () => {
    vi.mocked(readRestriction).mockResolvedValueOnce({ kind: 'ban', reason: 'x', by: '1', at: 0 } as never);
    await expectExample(achievementsRoute, 'achievements.json', 'restricted');
    const example = botApiExample('achievements.json', 'paid');
    const other = { ...example, request: { ...(example.request as object), guildId: '200000000000000002' } };
    expect((await send(achievementsRoute, 'achievements.json', other)).status).toBe(403);
    const bad = { ...example, request: { ...(example.request as object), unlocked: ['../etc'] } };
    expect((await send(achievementsRoute, 'achievements.json', bad)).status).toBe(400);
    expect(reportDiscordAchievements).not.toHaveBeenCalled();
  });
});

describe('POST /api/v1/bot/base-backups', () => {
  const member = {
    userId: '100000000000000001',
    guildId: '200000000000000001',
    username: 'muaddib',
    roleIds: ['300000000000000009'],
    source: 'discord',
  };

  it('imports into the member’s own linked character and reports the Console’s answer', async () => {
    for (const name of ['imported', 'failed']) {
      const { request, response } = botApiExample('base-backups.json', name);
      const sent = request as { requestId: string; file: unknown };
      vi.mocked(importBaseBackup).mockResolvedValueOnce({
        record: { ...(response.record as object), id: sent.requestId, at: '2026-12-08T20:00:00.000Z' },
        warnings: response.warnings,
        stats: response.stats,
      } as never);
      await expectExample(baseBackupsRoute, 'base-backups.json', name);
      expect(importBaseBackup).toHaveBeenLastCalledWith(member, sent.requestId, sent.file);
      expect(limitImports).toHaveBeenLastCalledWith(member.userId);
    }
  });

  it('passes the website’s refusals on, with the unknown piece types', async () => {
    vi.mocked(importBaseBackup).mockRejectedValueOnce(
      Object.assign(
        new AppError(
          botApiExample('base-backups.json', 'missing').response.error as string,
          422,
          'MISSING_TEMPLATES',
          true,
        ),
        { missing: { placeables: ['BP_Hark_Partition'], pieces: [] } },
      ),
    );
    await expectExample(baseBackupsRoute, 'base-backups.json', 'missing');
    vi.mocked(importBaseBackup).mockRejectedValueOnce(
      new AppError('Link your game character first, then try again.', 403, 'NOT_LINKED', true),
    );
    await expectExample(baseBackupsRoute, 'base-backups.json', 'unlinked');
    vi.mocked(importBaseBackup).mockRejectedValueOnce(
      new AppError('Daily limit reached: 3 base backup imports per UTC day.', 429, 'DAILY_LIMIT', true),
    );
    await expectExample(baseBackupsRoute, 'base-backups.json', 'daily-limit');
  });

  it('imports nothing for a restricted member, another server or a malformed request', async () => {
    const example = botApiExample('base-backups.json', 'imported');
    vi.mocked(readRestriction).mockResolvedValueOnce({ kind: 'ban', reason: 'x', by: '1', at: 0 } as never);
    expect((await send(baseBackupsRoute, 'base-backups.json', example)).status).toBe(403);
    const other = { ...example, request: { ...(example.request as object), guildId: '200000000000000002' } };
    expect((await send(baseBackupsRoute, 'base-backups.json', other)).status).toBe(403);
    for (const change of [{ requestId: 'not-a-uuid' }, { file: [] }, { file: 'x' }, { extra: true }]) {
      const bad = { ...example, request: { ...(example.request as object), ...change } };
      expect((await send(baseBackupsRoute, 'base-backups.json', bad)).status).toBe(400);
    }
    expect(importBaseBackup).not.toHaveBeenCalled();
  });

  it('reads the upload itself only after the token passed, and never past 64 MiB', async () => {
    const { Readable } = await import('node:stream');
    const example = botApiExample('base-backups.json', 'imported');
    vi.mocked(importBaseBackup).mockResolvedValueOnce({
      record: example.response.record,
      warnings: example.response.warnings,
      stats: example.response.stats,
    } as never);
    const stream = (body: string, headers: Record<string, string>) =>
      Object.assign(Readable.from([Buffer.from(body)]), { method: 'POST', url: '/api/v1/bot/base-backups', headers });
    const json = { 'content-type': 'application/json' };
    let res = responseMock();
    await baseBackupsRoute(
      stream(JSON.stringify(example.request), { ...json, authorization: `Bearer ${TOKEN}` }) as never,
      res,
    );
    expect(res.statusCode).toBe(200);
    res = responseMock();
    await baseBackupsRoute(stream('{}', { ...json, authorization: 'Bearer wrong' }) as never, res);
    expect(res.statusCode).toBe(401);
    res = responseMock();
    await baseBackupsRoute(
      stream('{}', { ...json, authorization: `Bearer ${TOKEN}`, 'content-length': String(65 * 1024 * 1024) }) as never,
      res,
    );
    expect(res.statusCode).toBe(413);
    res = responseMock();
    await baseBackupsRoute(stream('{', { ...json, authorization: `Bearer ${TOKEN}` }) as never, res);
    expect(res.statusCode).toBe(400);
    expect(importBaseBackup).toHaveBeenCalledTimes(1);
  });
});

describe('POST /api/v1/bot/dm-settings (#85)', () => {
  it("reads and saves only the requesting member's DM switches", async () => {
    vi.mocked(readDmSettings).mockResolvedValue({ off: ['weekly'], updatedAt: '2026-12-16T00:00:00.000Z' });
    await expectExample(dmSettingsRoute, 'dm-settings.json', 'status');
    expect(readDmSettings).toHaveBeenCalledWith('100000000000000001');
    vi.mocked(saveDmSettings).mockResolvedValue({ off: ['market', 'weekly'], updatedAt: '2026-12-16T00:00:00.000Z' });
    await expectExample(dmSettingsRoute, 'dm-settings.json', 'set');
    expect(saveDmSettings).toHaveBeenCalledWith('100000000000000001', ['market', 'weekly']);
  });

  it('snoozes one kind for a week', async () => {
    vi.mocked(snoozeDmKind).mockResolvedValue({
      off: ['weekly'],
      updatedAt: '2026-12-30T00:00:00.000Z',
      snoozed: { storm: '2027-01-06T00:00:00.000Z' },
    });
    await expectExample(dmSettingsRoute, 'dm-settings.json', 'snooze');
    expect(snoozeDmKind).toHaveBeenCalledWith('100000000000000001', 'storm', 7);
  });

  it('answers unavailable when the settings cannot be read', async () => {
    vi.mocked(readDmSettings).mockRejectedValue(new Error('redis down'));
    await expectExample(dmSettingsRoute, 'dm-settings.json', 'unavailable');
  });
});

describe('POST /api/v1/bot/upkeep-alerts', () => {
  it('turns DMs on for a linked member and off again', async () => {
    vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: true, pawnId: 7, controllerId: 8 } as never);
    vi.mocked(setDiscordUpkeepAlerts).mockResolvedValue(true);
    await expectExample(upkeepAlertsRoute, 'upkeep-alerts.json', 'on');
    expect(setDiscordUpkeepAlerts).toHaveBeenCalledWith(
      {
        userId: '100000000000000001',
        guildId: '200000000000000001',
        username: 'muaddib',
        roleIds: ['300000000000000009'],
      },
      true,
    );
    await expectExample(upkeepAlertsRoute, 'upkeep-alerts.json', 'off');
    expect(setDiscordUpkeepAlerts).toHaveBeenLastCalledWith(expect.objectContaining({ roleIds: [] }), false);
  });

  it('enrols nobody without a linked character', async () => {
    vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: false } as never);
    await expectExample(upkeepAlertsRoute, 'upkeep-alerts.json', 'unlinked');
    expect(setDiscordUpkeepAlerts).not.toHaveBeenCalled();
  });
});

describe('POST /api/v1/bot/jobs', () => {
  it('lists running jobs without account IDs and passes on a refusal', async () => {
    vi.mocked(readJobs).mockResolvedValue({
      revision: 'r',
      jobs: [
        {
          id: 'a1b2c3d4',
          kind: 'order',
          title: 'Ornithopter wing',
          details: '',
          reward: '5000 Solari',
          poster: { id: '100000000000000002', name: 'stilgar' },
          worker: null,
          status: 'open',
          updatedAt: 1,
        },
      ],
    });
    await expectExample(jobsRoute, 'jobs.json', 'list');
    vi.mocked(changeJobs).mockRejectedValue(new AppError('That job is not open.', 409, 'JOB_REFUSED', true));
    await expectExample(jobsRoute, 'jobs.json', 'refused');
  });
});

describe('POST /api/v1/bot/awards', () => {
  it('hides results while voting is open and passes on a refusal', async () => {
    vi.mocked(readBoard).mockResolvedValue({
      revision: 'r',
      announcements: [],
      spotlights: [],
      rivalries: [],
      awards: [{ id: 'a1b2c3d4', title: 'Best builder', open: true, votes: { '100000000000000002': 'Chani' } }],
    });
    await expectExample(awardsRoute, 'awards.json', 'list');
    vi.mocked(changeBoard).mockRejectedValue(
      new AppError('Voting has already closed for this award.', 409, 'BOARD_REFUSED', true),
    );
    await expectExample(awardsRoute, 'awards.json', 'refused');
  });
});

describe('POST /api/v1/bot/clubs', () => {
  it('answers with lines and passes on a refusal', async () => {
    const tool = { lines: () => ({ title: 'Top clips', lines: [] }) };
    vi.mocked(runTool).mockResolvedValue({ tool, input: {}, data: {} } as never);
    await expectExample(clubsRoute, 'clubs.json', 'list');
    vi.mocked(runTool).mockRejectedValue(new AppError('Only staff can run tournaments.', 409, 'CLUBS_REFUSED', true));
    await expectExample(clubsRoute, 'clubs.json', 'refused');
  });
});

describe('POST /api/v1/bot/game-achievements', () => {
  it('answers only for the community server', async () => {
    await expectExample(gameAchievementsRoute, 'game-achievements.json', 'other-server');
  });
});

describe('POST /api/v1/bot/unwrapped', () => {
  it('answers only for the community server', async () => {
    await expectExample(unwrappedRoute, 'unwrapped.json', 'other-server');
  });
});

describe('GET feeds', () => {
  it('factions', async () => {
    const { response } = botApiExample('factions.json', 'ok');
    vi.mocked(readFactionSplit).mockResolvedValue({
      data: withoutEnvelope(response, 'fetchedAt'),
      fetchedAt: Date.parse(response.fetchedAt as string),
      attemptedAt: NOW,
      state: 'fresh',
      refreshFailed: false,
    } as never);
    await expectExample(factionsRoute, 'factions.json', 'ok');
  });

  it('spice, active Deep Desert fields only', async () => {
    for (const name of ['ok', 'none']) {
      const { response } = botApiExample('spice.json', name);
      vi.mocked(readWorld).mockResolvedValue({
        observedAt: response.observedAt,
        map: 'DeepDesert',
        spice: response.spice,
        nextCycleAt: '2026-12-09T10:00:00.000Z',
        market: { listings: 5, items: 2, playerListings: 1 },
        council: null,
        population: null,
      } as never);
      await expectExample(spiceRoute, 'spice.json', name);
      expect(readWorld).toHaveBeenLastCalledWith('DeepDesert');
    }
  });

  it('population, players online per hour over seven days (#90)', async () => {
    const at = (iso: string, online: number) => ({ at: Date.parse(iso), online });
    vi.mocked(readPopulationHistory).mockResolvedValue({
      activity: [
        at('2026-12-01T10:00:00.000Z', 50), // older than the seven-day window
        at('2026-12-02T21:10:00.000Z', 4),
        at('2026-12-02T21:40:00.000Z', 6),
        at('2026-12-07T21:05:00.000Z', 9),
        at('2026-12-08T03:30:00.000Z', 1),
        at('2026-12-08T19:00:00.000Z', 7),
        at('2026-12-08T19:59:00.000Z', 8),
      ],
    } as never);
    await expectExample(populationRoute, 'population.json', 'ok');
    vi.mocked(readPopulationHistory).mockResolvedValue(null);
    await expectExample(populationRoute, 'population.json', 'unavailable');
  });

  it('donations, recent Ko-fi payments and month totals', async () => {
    for (const name of ['ok', 'empty']) {
      const { response } = botApiExample('donations.json', name);
      vi.mocked(donationFeed).mockResolvedValue(withoutEnvelope(response, 'generatedAt', 'windowSeconds') as never);
      await expectExample(donationsRoute, 'donations.json', name);
    }
  });

  it('bounty-claims, collected bounties for the public posts (#73)', async () => {
    for (const name of ['ok', 'empty']) {
      const { response } = botApiExample('bounty-claims.json', name);
      vi.mocked(bountyClaimFeed).mockResolvedValue(response.claims as never);
      await expectExample(bountyClaimsRoute, 'bounty-claims.json', name);
    }
  });

  it('hall-of-fame', async () => {
    const { response } = botApiExample('hall-of-fame.json', 'ok');
    vi.mocked(readHallOfFame).mockResolvedValue(withoutEnvelope(response, 'generatedAt') as never);
    await expectExample(hallOfFameRoute, 'hall-of-fame.json', 'ok');
  });

  it('reminders, with each DM recipient’s language', async () => {
    const { response } = botApiExample('reminders.json', 'ok');
    const items = structuredClone(response.items) as Array<Record<string, unknown>>;
    const without = (item: Record<string, unknown>) => withoutEnvelope(item, 'locales');
    vi.mocked(reminderFeed).mockResolvedValue(
      items
        .filter(
          (item) =>
            !['upkeep-low', 'market-price', 'event-payout', 'bounty', 'advent-last-door', 'inbox-digest'].includes(
              item.kind as string,
            ),
        )
        .map(without) as never,
    );
    vi.mocked(upkeepAlertFeed).mockResolvedValue(
      items.filter((item) => item.kind === 'upkeep-low').map(without) as never,
    );
    vi.mocked(marketAlertFeed).mockResolvedValue(
      items.filter((item) => item.kind === 'market-price').map(without) as never,
    );
    vi.mocked(payoutNoticeFeed).mockResolvedValue(
      items.filter((item) => item.kind === 'event-payout').map(without) as never,
    );
    vi.mocked(bountyNoticeFeed).mockResolvedValue(items.filter((item) => item.kind === 'bounty').map(without) as never);
    vi.mocked(lastDoorReminderFeed).mockResolvedValue(
      items.filter((item) => item.kind === 'advent-last-door').map(without) as never,
    );
    digestExample.items = items.filter((item) => item.kind === 'inbox-digest').map(without);
    vi.mocked(readAccountLocales).mockResolvedValue(
      Object.assign({}, ...items.map((item) => (item.locales ?? {}) as Record<string, string>)),
    );
    await expectExample(remindersRoute, 'reminders.json', 'ok');
  });

  it('server-config, and 503 while the Console cannot be read', async () => {
    const { response } = botApiExample('server-config.json', 'ok');
    const described = (list: unknown) =>
      (list as Array<Record<string, unknown>> | null)?.map((setting) => ({ ...setting, description: 'Help text.' })) ??
      null;
    vi.mocked(loadServerConfig).mockResolvedValue({
      server: described(response.server),
      gameplay: described(response.gameplay),
      clientGame: response.clientGame,
      clientEngine: response.clientEngine,
      fetchedAt: Date.parse(response.fetchedAt as string),
    } as never);
    await expectExample(serverConfigRoute, 'server-config.json', 'ok');
    vi.mocked(loadServerConfig).mockResolvedValue(null);
    await expectExample(serverConfigRoute, 'server-config.json', 'unavailable');
  });

  it('rules, without who saved them, and null until the first save', async () => {
    const { response } = botApiExample('rules.json', 'ok');
    const { revision, updatedAt, ...content } = response.ruleBook as Record<string, unknown>;
    vi.mocked(readRuleBook).mockResolvedValue({
      revision,
      updatedAt,
      content,
      updatedBy: { id: '100000000000000009', name: 'Admin' },
      notice: response.notice,
    } as never);
    await expectExample(rulesRoute, 'rules.json', 'ok');
    vi.mocked(readRuleBook).mockResolvedValue({
      revision: 0,
      content,
      updatedAt: null,
      updatedBy: null,
      notice: null,
    } as never);
    await expectExample(rulesRoute, 'rules.json', 'unset');
  });

  it('staff-roles, role IDs only', async () => {
    await expectExample(staffRolesRoute, 'staff-roles.json', 'ok');
  });

  it('weekly-leaderboards, top ten only and without player ids', async () => {
    const { response } = botApiExample('weekly-leaderboards.json', 'ok');
    const board = (value: unknown, extra: number) => {
      const body = structuredClone(value) as { week: { standings: Array<Record<string, unknown>> } };
      // The dashboard keeps more standings than the bot shows; the route sends the first ten.
      for (let index = 0; index < extra; index += 1)
        body.week.standings.push({ rank: 20 + index, name: `Extra ${index}`, gain: '1', runs: 1 });
      return { rows: [{ id: '900000001' }], body: { ok: true, ...body } };
    };
    vi.mocked(weeklyView).mockResolvedValue(board(response.solaris, 12) as never);
    vi.mocked(dungeonWeeklyView).mockResolvedValue(board(response.dungeons, 0) as never);
    // The PvP and playtime races keep one `score`; the feed names it kills or seconds.
    type RaceExample = {
      week: { standings: Array<Record<string, unknown>> };
      last: { id: string; winners: Array<Record<string, unknown>> } | null;
    };
    const race = (raceBoard: 'pvp' | 'playtime', value: unknown, extra: number) => {
      const field = raceBoard === 'pvp' ? 'kills' : 'seconds';
      const rename = ({ [field]: score, ...rest }: Record<string, unknown>) => ({ ...rest, score });
      const example = structuredClone(value) as RaceExample;
      const standings: Array<Record<string, unknown>> = example.week.standings.map(rename);
      for (let index = 0; index < extra; index += 1)
        standings.push({ rank: 20 + index, name: `Extra ${index}`, score: 1 });
      return {
        rows: [{ id: '900000001' }],
        body: {
          ok: true,
          board: raceBoard,
          bankOpen: true,
          ...example,
          week: { ...example.week, standings },
          last: example.last ? { ...example.last, winners: example.last.winners.map(rename) } : null,
        },
      };
    };
    vi.mocked(raceWeeklyView).mockImplementation(
      async (raceBoard) => race(raceBoard, response[raceBoard], raceBoard === 'pvp' ? 12 : 0) as never,
    );
    // The guild wars scoreboard keeps up to 25 guilds and 10 rivalries; the bot gets ten and five.
    const guildWars = (extra: number) => {
      const example = structuredClone(response.guildWars) as {
        week: { standings: Array<Record<string, unknown>>; rivalries: Array<Record<string, unknown>> };
      };
      for (let index = 0; index < extra; index += 1) {
        example.week.standings.push({
          rank: 20 + index,
          guild: `Extra ${index}`,
          kills: 1,
          deaths: 0,
          fighters: 1,
          mvp: null,
        });
        example.week.rivalries.push({ guilds: [`Extra ${index}`, `Other ${index}`], kills: [1, 0] });
      }
      return { ok: true, supported: true, ...example };
    };
    vi.mocked(guildWarsView).mockResolvedValue(guildWars(12) as never);
    vi.mocked(weeklyEconomyView).mockResolvedValue(response.economy as never);
    const answer = await send(weeklyRoute, 'weekly-leaderboards.json', botApiExample('weekly-leaderboards.json', 'ok'));
    expect(answer.body.guildWars.week.standings).toHaveLength(10);
    expect(answer.body.guildWars.week.rivalries).toHaveLength(5);
    expect(answer.body.solaris.week.standings).toHaveLength(10);
    expect(answer.body.pvp.week.standings).toHaveLength(10);
    expect(JSON.stringify(answer.body)).not.toContain('bankOpen');
    vi.mocked(weeklyView).mockResolvedValue(board(response.solaris, 0) as never);
    vi.mocked(raceWeeklyView).mockImplementation(async (raceBoard) => race(raceBoard, response[raceBoard], 0) as never);
    vi.mocked(guildWarsView).mockResolvedValue(guildWars(0) as never);
    await expectExample(weeklyRoute, 'weekly-leaderboards.json', 'ok');
    // A Console without combat records has no scoreboard to show.
    vi.mocked(guildWarsView).mockResolvedValue({ ...guildWars(0), supported: false } as never);
    expect(
      (await send(weeklyRoute, 'weekly-leaderboards.json', botApiExample('weekly-leaderboards.json', 'ok'))).body
        .guildWars,
    ).toBeNull();
    // With the bank switched off there are no bank or bounty totals.
    vi.mocked(weeklyEconomyView).mockResolvedValue(null);
    expect(
      (await send(weeklyRoute, 'weekly-leaderboards.json', botApiExample('weekly-leaderboards.json', 'ok'))).body
        .economy,
    ).toBeNull();
  });
});

describe('POST check-ins from the bot', () => {
  it('heartbeat: accepts the example and stores it unchanged', async () => {
    const example = await expectExample(heartbeatRoute, 'heartbeat.json', 'ok');
    expect(saveBotHeartbeat).toHaveBeenCalledWith(example.request);
  });

  it('control: stores the module report, records job results and answers switches, settings and jobs', async () => {
    const ok = botApiExample('control.json', 'ok');
    const answer = ok.response as { settings: { revision: number; values: Record<string, string> }; actions: unknown };
    vi.mocked(readBotSwitches).mockResolvedValue({
      revision: 4,
      paused: ['chatbot', 'leveling'],
      updatedAt: Date.parse('2026-12-08T19:58:00.000Z'),
      updatedBy: '100000000000000001',
    });
    vi.mocked(readBotSettings).mockResolvedValue({
      ...answer.settings,
      updatedAt: 1,
      updatedBy: '100000000000000001',
    });
    vi.mocked(handOutBotActions).mockResolvedValue(answer.actions as never);
    vi.mocked(saveBotControlReport).mockResolvedValue(undefined);
    await expectExample(controlRoute, 'control.json', 'ok');
    expect(saveBotControlReport).toHaveBeenCalledWith(ok.request);
    expect(finishBotActions).toHaveBeenCalledWith((ok.request as { results: unknown }).results);

    // A bot without takesActions (another shard, or an older version) is never handed jobs.
    vi.mocked(handOutBotActions).mockClear();
    vi.mocked(readBotSwitches).mockResolvedValue({ revision: 0, paused: [], updatedAt: null, updatedBy: null });
    vi.mocked(readBotSettings).mockResolvedValue({ revision: 0, values: {}, updatedAt: null, updatedBy: null });
    await expectExample(controlRoute, 'control.json', 'nothing-paused');
    expect(handOutBotActions).not.toHaveBeenCalled();

    vi.mocked(saveBotControlReport).mockRejectedValue(new Error('down'));
    await expectExample(controlRoute, 'control.json', 'unavailable');
  });

  it('database: records the bot answers and hands it the waiting owner requests', async () => {
    const ok = botApiExample('database.json', 'ok');
    const response = ok.response as { pollMs: number; requests: unknown[] };
    vi.mocked(exchangeWithBot).mockResolvedValue({ pollMs: response.pollMs, requests: response.requests as never });
    await expectExample(databaseRoute, 'database.json', 'ok');
    expect(exchangeWithBot).toHaveBeenCalledWith((ok.request as { answers: unknown[] }).answers);

    vi.mocked(exchangeWithBot).mockResolvedValue({ pollMs: 15_000, requests: [] });
    await expectExample(databaseRoute, 'database.json', 'idle');

    vi.mocked(exchangeWithBot).mockRejectedValue(new Error('down'));
    await expectExample(databaseRoute, 'database.json', 'unavailable');

    const bad = botApiExample('database.json', 'idle');
    const refused = await send(databaseRoute, 'database.json', {
      ...bad,
      request: { version: '2.0.31', answers: [{ id: 'not-a-uuid', ok: false, error: 'x' }] },
    });
    expect(refused.status).toBe(400);
  });

  it('guild: stores the server directory and refuses settings that are not channel or role ids', async () => {
    const example = await expectExample(guildRoute, 'guild.json', 'ok');
    expect(saveBotGuild).toHaveBeenCalledWith(example.request);
    vi.mocked(saveBotGuild).mockClear();
    await expectExample(guildRoute, 'guild.json', 'invalid');
    expect(saveBotGuild).not.toHaveBeenCalled();
  });

  it('stats: accepts the example and stores it unchanged', async () => {
    const example = await expectExample(statsRoute, 'stats.json', 'ok');
    expect(saveBotStats).toHaveBeenCalledWith(example.request);
  });

  it('moderation-events: accepts the example and stores every event', async () => {
    const example = botApiExample('moderation-events.json', 'ok');
    const { events } = example.request as { events: Array<{ id: string; until: string | null; at: string }> };
    vi.mocked(saveDiscordActions).mockResolvedValue(events.length);
    await expectExample(moderationRoute, 'moderation-events.json', 'ok');
    expect(vi.mocked(saveDiscordActions).mock.calls[0]?.[0].map((event) => event.id)).toEqual(
      events.map((event) => event.id),
    );
  });
  it('moderation-events: accepts warnings and their removal from bot 2.1.1 (#53)', async () => {
    const example = botApiExample('moderation-events.json', 'warning');
    const { events } = example.request as { events: Array<{ id: string; action: string }> };
    vi.mocked(saveDiscordActions).mockResolvedValue(events.length);
    await expectExample(moderationRoute, 'moderation-events.json', 'warning');
    expect(
      vi
        .mocked(saveDiscordActions)
        .mock.calls.at(-1)?.[0]
        .map((event) => event.action),
    ).toEqual(['warn', 'warning-removed']);
  });
});

describe('POST /api/v1/bot/player-reports', () => {
  it('records a reviewed report once as an audit event on the reported member', async () => {
    const example = await expectExample(playerReportsRoute, 'player-reports.json', 'ok');
    expect(vi.mocked(recordAudit)).toHaveBeenCalledOnce();
    expect(vi.mocked(recordAudit).mock.calls[0]?.[0]).toMatchObject({
      event: 'moderation.player_report',
      actor: '400000000000000001',
      data: {
        reportId: 'ticket-7',
        verdict: 'action-taken',
        target: '100000000000000001',
        reporter: '100000000000000002',
      },
    });
    expect(JSON.stringify(vi.mocked(recordAudit).mock.calls[0]?.[0])).not.toContain('reportedUserId');
    expect(example.request).toBeDefined();
  });

  it('answers a repeat without recording it again, and refuses a malformed report', async () => {
    const example = botApiExample('player-reports.json', 'repeat');
    await send(playerReportsRoute, 'player-reports.json', example);
    vi.mocked(recordAudit).mockClear();
    await expectExample(playerReportsRoute, 'player-reports.json', 'repeat');
    expect(vi.mocked(recordAudit)).not.toHaveBeenCalled();
    const bad = await send(playerReportsRoute, 'player-reports.json', {
      ...example,
      request: { ...(example.request as object), outcome: 'banned' },
    });
    expect(bad.status).toBe(400);
  });
});

describe('POST /api/v1/bot/tickets', () => {
  it('stores the ticket list and outcomes, and hands out the waiting jobs', async () => {
    const example = botApiExample('tickets.json', 'ok');
    const jobs = (example.response as { actions: unknown[] }).actions;
    const set = vi.fn();
    const redis = {
      set,
      get: vi.fn().mockResolvedValue(1),
      eval: vi.fn().mockResolvedValue(jobs.map((job) => JSON.stringify(job))),
    };
    vi.mocked(getRedisClient).mockReturnValue(redis as never);
    await expectExample(ticketDeskRoute, 'tickets.json', 'ok');
    expect(set.mock.calls.map(([key]) => key)).toEqual([
      'arrakis:{ticket-desk}:v1:outcome:0b9e7c1a-2f3d-4e5f-8a6b-7c8d9e0f1a2b',
      'arrakis:{ticket-desk}:v1:snapshot',
    ]);
    vi.mocked(getRedisClient).mockReturnValue(null);
  });
});

describe('POST /api/v1/bot/ticket-transcripts', () => {
  it('keeps a closed ticket for the retention period and answers its page link', async () => {
    const set = vi.fn(async () => 'OK');
    vi.mocked(getRedisClient).mockReturnValue({ set } as unknown as ReturnType<typeof getRedisClient>);
    const example = await expectExample(ticketTranscriptsRoute, 'ticket-transcripts.json', 'ok');
    expect(set).toHaveBeenCalledOnce();
    const [key, record, options] = set.mock.calls[0] as unknown as [string, Record<string, unknown>, { ex: number }];
    expect(key).toBe('arrakis:{ticket-transcripts}:v1:7');
    expect(options).toEqual({ ex: 365 * 86_400 });
    expect(record).toMatchObject({ ...(example.request as object), storedAt: '2026-12-08T20:00:00.000Z' });
  });

  it('answers 503 without Redis, so the bot attaches the file, and refuses a malformed transcript', async () => {
    vi.mocked(getRedisClient).mockReturnValue(null);
    await expectExample(ticketTranscriptsRoute, 'ticket-transcripts.json', 'unavailable');
    const example = botApiExample('ticket-transcripts.json', 'ok');
    const bad = await send(ticketTranscriptsRoute, 'ticket-transcripts.json', {
      ...example,
      request: { ...(example.request as object), openerId: 'chani' },
    });
    expect(bad.status).toBe(400);
  });
});

describe('/api/v1/bot/language and /api/v1/bot/languages (#115)', () => {
  it("answers a member's own language and changes it on the shared account field", async () => {
    vi.mocked(loadAccountLocale).mockResolvedValueOnce('de').mockResolvedValueOnce(null);
    await expectExample(languageRoute, 'language.json', 'status');
    await expectExample(languageRoute, 'language.json', 'automatic');
    expect(loadAccountLocale).toHaveBeenNthCalledWith(1, '100000000000000001');
    expect(saveAccountLocale).not.toHaveBeenCalled();

    vi.mocked(saveAccountLocale).mockResolvedValue(undefined);
    await expectExample(languageRoute, 'language.json', 'set');
    expect(saveAccountLocale).toHaveBeenLastCalledWith('100000000000000001', 'fr');
    expect(vi.mocked(recordAudit).mock.calls.at(-1)?.[0]).toMatchObject({
      event: 'language.account_changed',
      actor: '100000000000000001',
      data: { locale: 'fr', source: 'discord' },
    });
    await expectExample(languageRoute, 'language.json', 'clear');
    expect(saveAccountLocale).toHaveBeenLastCalledWith('100000000000000001', null);
    expect(vi.mocked(recordAudit).mock.calls.at(-1)?.[0]).toMatchObject({ data: { locale: 'automatic' } });
  });

  it('says unavailable when storage fails and limited past the per-member budget', async () => {
    vi.mocked(saveAccountLocale).mockRejectedValue(new Error('Redis is not configured.'));
    await expectExample(languageRoute, 'language.json', 'unavailable');
    expect(recordAudit).not.toHaveBeenCalled();
    // A failed read is unavailable too, never "Automatic".
    vi.mocked(loadAccountLocale).mockRejectedValueOnce(new Error('Redis is not configured.'));
    const status = await send(languageRoute, 'language.json', {
      ...botApiExample('language.json', 'status'),
    });
    expect(status.body).toEqual(botApiExample('language.json', 'unavailable').response);
    vi.mocked(checkRateLimit).mockImplementation(async (key) =>
      key === 'bot:v1:language:100000000000000001'
        ? { allowed: false, remaining: 0, retryAfter: 30 }
        : { allowed: true, remaining: 29, retryAfter: 60 },
    );
    await expectExample(languageRoute, 'language.json', 'limited');
  });

  it('refuses a locale without set, set without a locale, an unknown language and a bad id', async () => {
    const example = botApiExample('language.json', 'set');
    for (const request of [
      { userId: '100000000000000001', action: 'clear', locale: 'fr' },
      { userId: '100000000000000001', action: 'set' },
      { userId: '100000000000000001', action: 'set', locale: 'xx' },
      { userId: 'chani', action: 'status' },
      { userId: '100000000000000001', action: 'status', extra: true },
    ]) {
      const bad = await send(languageRoute, 'language.json', { ...example, request });
      expect(bad.status, JSON.stringify(request)).toBe(400);
    }
    expect(saveAccountLocale).not.toHaveBeenCalled();
  });

  it("lists every member's language for the bot's sync", async () => {
    vi.mocked(listAccountLocales).mockResolvedValueOnce({
      complete: true,
      locales: { '100000000000000001': 'de', '100000000000000003': 'pt-BR' },
    });
    await expectExample(languagesRoute, 'languages.json', 'ok');
    vi.mocked(listAccountLocales).mockRejectedValueOnce(new Error('Redis is not configured.'));
    await expectExample(languagesRoute, 'languages.json', 'unavailable');
  });
});

describe('POST /api/v1/bot/polls (#104)', () => {
  it("stores the community server's open and closed polls as sent", async () => {
    vi.mocked(saveCommunityPoll).mockResolvedValue(true);
    for (const name of ['open', 'closed']) {
      const example = await expectExample(pollsRoute, 'polls.json', name);
      expect(saveCommunityPoll).toHaveBeenLastCalledWith((example.request as { poll: unknown }).poll);
    }
  });

  it("ignores another server's poll and says when storage is down", async () => {
    await expectExample(pollsRoute, 'polls.json', 'other-server');
    expect(saveCommunityPoll).not.toHaveBeenCalled();
    vi.mocked(saveCommunityPoll).mockRejectedValueOnce(new Error('Redis is not configured.'));
    await expectExample(pollsRoute, 'polls.json', 'unavailable');
  });

  it('refuses malformed polls', async () => {
    const example = botApiExample('polls.json', 'open');
    const poll = (example.request as { poll: Record<string, unknown> }).poll;
    for (const bad of [
      { ...poll, options: [{ label: 'Only one', votes: 1 }] },
      { ...poll, options: Array.from({ length: 11 }, (_, index) => ({ label: `Option ${index}`, votes: 0 })) },
      { ...poll, status: 'closed' },
      { ...poll, closedAt: '2026-12-09T18:00:00.000Z' },
      { ...poll, url: 'https://evil.example/channels/1/2/3' },
      {
        ...poll,
        options: [
          { label: 'A', votes: -1 },
          { label: 'B', votes: 0 },
        ],
      },
      { ...poll, extra: true },
    ]) {
      const answer = await send(pollsRoute, 'polls.json', {
        ...example,
        request: { guildId: '200000000000000001', poll: bad },
      });
      expect(answer.status, JSON.stringify(bad).slice(0, 80)).toBe(400);
    }
    expect(saveCommunityPoll).not.toHaveBeenCalled();
  });
});

describe('the bot’s copy of the examples', () => {
  const other = process.env.ARRAKIS_BOT_DIR;
  it.skipIf(!other)('is byte-identical when ARRAKIS_BOT_DIR points at a bot checkout', () => {
    const theirs = join(resolve(other ?? '.'), 'tests/fixtures/bot-api');
    const names = (dir: string) => readdirSync(dir).sort();
    expect(names(theirs)).toEqual(names(BOT_API_FIXTURES));
    for (const name of names(BOT_API_FIXTURES))
      expect(readFileSync(join(theirs, name), 'utf8'), name).toBe(readFileSync(join(BOT_API_FIXTURES, name), 'utf8'));
  });
});
